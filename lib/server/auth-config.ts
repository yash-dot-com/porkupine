export function authRedirectUri() {
  const uri = URL.parse(process.env.NEXT_PUBLIC_WORKOS_REDIRECT_URI ?? "")
  if (!uri || uri.pathname !== "/callback" || uri.username || uri.password || uri.search || uri.hash) return null
  if (uri.protocol === "https:" || (uri.protocol === "http:" && uri.hostname === "localhost")) return uri
  return null
}

export function authConfigured() {
  return Boolean(process.env.WORKOS_CLIENT_ID && (process.env.WORKOS_COOKIE_PASSWORD?.length ?? 0) >= 32 && authRedirectUri())
}
