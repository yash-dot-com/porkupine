import { ApiError } from "./http"

export function firecrawlParseConfigured() {
  return Boolean(process.env.FIRECRAWL_API_KEY?.trim())
}

export async function parseWithFirecrawl(file: Blob) {
  const apiKey = process.env.FIRECRAWL_API_KEY?.trim()
  if (!apiKey) {
    throw new ApiError("Add FIRECRAWL_API_KEY to the server environment and restart the app to compare both parsers.", 503)
  }
  const form = new FormData()
  form.set("file", file, "resume.pdf")
  form.set("options", JSON.stringify({
    formats: [{ type: "markdown" }],
    removeBase64Images: true,
    timeout: 20_000,
    zeroDataRetention: true,
  }))

  try {
    const response = await fetch("https://api.firecrawl.dev/v2/parse", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(25_000),
    })
    if (!response.ok) {
      await response.body?.cancel()
      console.warn("Firecrawl résumé parsing failed", { status: response.status })
      if (response.status === 402 || response.status === 429) {
        throw new ApiError("Firecrawl reached a credit or request limit. Check your Firecrawl usage and try again.", 503)
      }
      if (response.status === 401 || response.status === 403) {
        throw new ApiError("Firecrawl declined the request. Check the server key and whether the account supports zero data retention.", 503)
      }
      throw new ApiError("Firecrawl couldn’t process this PDF. Try exporting a new copy or check the Firecrawl activity log.", 502)
    }
    const result = await response.json() as { success?: boolean; data?: { markdown?: unknown } } | null
    if (result?.success && typeof result.data?.markdown === "string") return result.data.markdown.trim()
    console.warn("Firecrawl résumé parsing returned an unexpected response")
  } catch (error) {
    if (error instanceof ApiError) throw error
    console.warn("Firecrawl résumé parsing unavailable", { type: error instanceof Error ? error.name : "Unknown" })
  }
  throw new ApiError("Firecrawl didn’t return a result. Try comparing again.", 502)
}
