import { createNeonAuth } from "@neondatabase/auth/next/server"
import { ApiError } from "./http"

let auth: ReturnType<typeof createNeonAuth> | undefined

export function authConfigured() {
  return Boolean(process.env.NEON_AUTH_BASE_URL && (process.env.NEON_AUTH_COOKIE_SECRET?.length ?? 0) >= 32)
}

export function getAuth() {
  if (!authConfigured()) throw new ApiError("Account sign-in is not configured.", 503)
  auth ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
  })
  return auth
}

export async function getUser() {
  const { data, error } = await getAuth().getSession()
  if (error) throw new ApiError("The sign-in service could not check your session.", 502)
  return data?.user ?? null
}

export async function requireUser() {
  const user = await getUser()
  if (!user) throw new ApiError("Sign in to access your profile.", 401)
  return user
}
