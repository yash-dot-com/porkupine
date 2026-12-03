import { randomUUID } from "node:crypto"
import { setTimeout } from "node:timers/promises"

const api = "https://api.mindcase.co/v1"

export class MindcaseError extends Error {
  constructor(message, status = 503) {
    super(message)
    this.status = status
  }
}

async function request(path, options, key, signal) {
  let response
  try {
    response = await fetch(api + path, {
      ...options,
      signal,
      cache: "no-store",
      headers: { Authorization: "Bearer " + key, ...options.headers },
    })
  } catch {
    throw new MindcaseError("Mindcase could not be reached.", 502)
  }

  if (!response.ok) {
    const requestId = response.headers.get("x-request-id")
    console.error("Mindcase request failed", { status: response.status, requestId })
    throw new MindcaseError("Mindcase returned HTTP " + response.status + (requestId ? " (request " + requestId + ")" : ""), 502)
  }

  return response.json().catch(() => { throw new MindcaseError("Mindcase returned invalid JSON.", 502) })
}

/**
 * @param {"india-funding/rounds" | "india-funding/companies" | "india-funding/founders"} endpoint
 * @param {Record<string, unknown>} params
 * @returns {Promise<unknown[]>}
 */
export async function runMindcase(endpoint, params) {
  const key = process.env.MINDCASE_API_KEY
  if (!key) throw new MindcaseError("Set MINDCASE_API_KEY in your local environment or .env.local.")

  const signal = AbortSignal.timeout(50_000)
  let result = await request("/data/" + endpoint + "/run?wait=true&wait_timeout=25", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": randomUUID() },
    body: JSON.stringify({ params }),
  }, key, signal)

  try {
    for (let attempt = 0; ["queued", "running"].includes(result?.status) && attempt < 10; attempt++) {
      if (typeof result.job_id !== "string") throw new MindcaseError("Mindcase returned a job without an ID.", 502)
      await setTimeout(2000, undefined, { signal })
      result = await request("/jobs/" + encodeURIComponent(result.job_id) + "/results", {}, key, signal)
    }
  } catch (error) {
    if (error instanceof MindcaseError) throw error
    throw new MindcaseError("Mindcase did not complete in time.", 502)
  }

  if (result?.status !== "completed" || !Array.isArray(result.data) || result.truncated) {
    throw new MindcaseError(endpoint + " returned an incomplete result" + (result?.job_id ? " (job " + result.job_id + ")" : "") + ".", 502)
  }
  return result.data
}
