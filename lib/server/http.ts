export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
  }
}

const noStore = { "Cache-Control": "private, no-store" }

export function privateJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: noStore })
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) return privateJson({ error: error.message }, error.status)
  console.error("Backend request failed", { type: error instanceof Error ? error.name : "Unknown" })
  return privateJson({ error: "The backend could not complete this request. Try again shortly." }, 500)
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return
  const url = new URL(request.url)
  // Next can normalize a loopback request URL to localhost. The Host header
  // preserves the address the browser used without trusting forwarded headers.
  const host = request.headers.get("host")
  if (origin !== url.origin && (!host || origin !== url.protocol + "//" + host)) {
    throw new ApiError("Request origin is not allowed.", 403)
  }
}

export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new ApiError("Expected a JSON request.", 415)
  }
  const text = await request.text()
  if (text.length > 16_000) throw new ApiError("Request is too large.", 413)
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError("Invalid JSON request.", 400)
  }
}
