import type { Metadata } from "next"
import { ScreenHeader } from "@/components/screen-header"
import { SignInForm } from "@/components/sign-in-form"
import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { authConfigured } from "@/lib/server/auth-config"

export const metadata: Metadata = { title: "Sign in" }
export const dynamic = "force-dynamic"

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>
}) {
  const { next, error } = await searchParams
  const returnTo = next === "/" || next === "/discover" || next === "/tracker" ? next : "/profile"
  return (
    <div className="sign-in-page">
      <ScreenHeader title="Sign in">Access your profile, résumé, and startup matches.</ScreenHeader>
      {authConfigured()
        ? <SignInForm returnTo={returnTo} failed={error === "callback" || error === "unavailable"} />
        : <Alert title="Sign-in unavailable" tone="info" role="status">Sign-in is unavailable. You can still browse Funding feed and Jobs.</Alert>}
    </div>
  )
}
