import { handleAuth } from "@workos-inc/authkit-nextjs"
import { NextResponse, type NextRequest } from "next/server"

import { registerAccount } from "@/lib/server/auth"
import { authConfigured, authRedirectUri } from "@/lib/server/auth-config"
import { privateJson } from "@/lib/server/http"

export function GET(request: NextRequest) {
  const callback = authRedirectUri()
  if (!callback || !authConfigured()) return privateJson({ error: "Sign-in is unavailable. Try again later." }, 503)

  return handleAuth({
    baseURL: callback.origin,
    returnPathname: "/profile",
    onSuccess: async ({ user, impersonator }) => {
      if (impersonator) throw new Error("Impersonated sessions cannot access Brick by Brick.")
      await registerAccount(user)
    },
    onError: () => NextResponse.redirect(new URL("/sign-in?error=callback", callback)),
  })(request)
}
