"use server"

import { getSignInUrl, getSignUpUrl, signOut } from "@workos-inc/authkit-nextjs"
import { redirect } from "next/navigation"

import { authConfigured, authRedirectUri } from "@/lib/server/auth-config"

export async function beginSignIn(next: unknown, form: FormData) {
  const returnPathname = next === "/" || next === "/discover" || next === "/tracker" ? next : "/profile"
  const callback = authRedirectUri()
  if (!callback || !authConfigured()) redirect("/sign-in?error=unavailable")

  let url: string
  try {
    const getUrl = form.get("mode") === "sign-up" ? getSignUpUrl : getSignInUrl
    url = await getUrl({ returnTo: returnPathname, redirectUri: callback.href })
  } catch {
    redirect(`/sign-in?error=unavailable&next=${encodeURIComponent(returnPathname)}`)
  }
  redirect(url)
}

export async function endSession() {
  const callback = authRedirectUri()
  if (!callback || !authConfigured()) redirect("/sign-in")
  await signOut({ returnTo: new URL("/sign-in", callback).href })
}
