import { withAuth } from "@workos-inc/authkit-nextjs"

import { authConfigured } from "./auth-config"
import { database } from "./db"
import { ApiError } from "./http"

export async function registerAccount(user: { id: string; email: string; emailVerified: boolean }) {
  if (!user.emailVerified) throw new ApiError("Verify your email to access your account.", 403)
  const sql = database()
  await sql`
    INSERT INTO brickbybrick.accounts AS account (user_id, workos_user_id, email)
    VALUES (${user.id}, ${user.id}, ${user.email})
    ON CONFLICT (workos_user_id) DO UPDATE SET email = EXCLUDED.email
    WHERE account.email IS DISTINCT FROM EXCLUDED.email
  `
}

export async function requireUser() {
  if (!authConfigured()) throw new ApiError("Sign-in is unavailable. Try again later.", 503)
  const { user, impersonator } = await withAuth()
  if (!user) throw new ApiError("Sign in to access your account.", 401)
  if (impersonator || !user.emailVerified) throw new ApiError("Sign in to your verified account to continue.", 403)

  const sql = database()
  const [account] = await sql`SELECT user_id AS id FROM brickbybrick.accounts WHERE workos_user_id = ${user.id}`
  if (!account) throw new ApiError("We couldn’t finish setting up your account. Sign in again to retry.", 401)
  return { id: account.id as string }
}
