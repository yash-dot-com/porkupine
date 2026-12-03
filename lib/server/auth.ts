import { auth, currentUser } from "@clerk/nextjs/server"

import { authConfigured } from "./auth-config"
import { database } from "./db"
import { ApiError } from "./http"

export async function requireUser() {
  if (!authConfigured()) throw new ApiError("Sign-in is unavailable. Try again later.", 503)
  const { userId, actor } = await auth()
  if (!userId) throw new ApiError("Sign in to access your account.", 401)
  if (actor) throw new ApiError("Sign in to your own account to continue.", 403)

  const sql = database()
  const [account] = await sql`SELECT user_id AS id FROM brickbybrick.accounts WHERE clerk_user_id = ${userId}`
  if (account) return { id: account.id as string }

  const user = await currentUser()
  const email = user?.primaryEmailAddress
  if (user?.id !== userId || email?.verification?.status !== "verified") {
    throw new ApiError("Verify your email to access your account.", 403)
  }

  const [created] = await sql`
    INSERT INTO brickbybrick.accounts (user_id, clerk_user_id, email)
    VALUES (gen_random_uuid()::text, ${userId}, ${email.emailAddress})
    ON CONFLICT (clerk_user_id) DO UPDATE SET email = EXCLUDED.email
    RETURNING user_id AS id
  `
  return { id: created.id as string }
}
