import type { Metadata } from "next"
import { SignIn } from "@clerk/nextjs"
import { ScreenHeader } from "@/components/screen-header"
import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { authConfigured, authReturnPath } from "@/lib/server/auth-config"

export const metadata: Metadata = { title: "Sign in" }
export const dynamic = "force-dynamic"

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  const returnTo = authReturnPath(next)
  return (
    <div className="sign-in-page">
      <ScreenHeader title="Sign in">Access your profile, résumé, and startup matches.</ScreenHeader>
      {authConfigured()
        ? <SignIn path="/sign-in" signUpUrl={`/sign-up?next=${encodeURIComponent(returnTo)}`}
            forceRedirectUrl={returnTo} signUpForceRedirectUrl={returnTo} />
        : <Alert title="Sign-in unavailable" tone="info" role="status">Sign-in is unavailable. You can still browse Funding feed and Jobs.</Alert>}
    </div>
  )
}
