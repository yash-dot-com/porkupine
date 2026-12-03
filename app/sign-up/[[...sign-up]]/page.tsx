import type { Metadata } from "next"
import { SignUp } from "@clerk/nextjs"
import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { authConfigured, authReturnPath } from "@/lib/server/auth-config"

export const metadata: Metadata = { title: "Create account" }

export default async function SignUpPage({ searchParams }: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  const returnTo = authReturnPath(next)
  return (
    <div className="workspace-page workspace-fill">
      <div className="sign-in-page workspace-center">
        {authConfigured()
          ? <SignUp path="/sign-up" signInUrl={`/sign-in?next=${encodeURIComponent(returnTo)}`}
              forceRedirectUrl={returnTo} signInForceRedirectUrl={returnTo} />
          : <Alert title="Sign-up unavailable" tone="info" role="status">You can still browse Funding feed and Jobs.</Alert>}
      </div>
    </div>
  )
}
