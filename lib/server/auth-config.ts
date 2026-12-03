export function authConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY && process.env.CLERK_APP_ORIGIN)
}

export function authReturnPath(next: unknown) {
  return next === "/" || next === "/discover" || next === "/tracker" ? next : "/profile"
}
