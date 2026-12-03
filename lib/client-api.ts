export class ClientApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
  }
}

export async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...options, cache: "no-store" })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new ClientApiError(body?.error || "The server couldn’t complete the request. Try again.", response.status)
  }
  return response.json() as Promise<T>
}
