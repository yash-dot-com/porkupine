import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { Card } from "@teamofsilicons/silicon-ui/card"
import { beginSignIn } from "@/app/sign-in/actions"

export function SignInForm({ returnTo = "/profile", failed }: {
  returnTo?: "/" | "/discover" | "/profile" | "/tracker"
  failed: boolean
}) {
  return (
    <Card title="Your account">
      <form action={beginSignIn.bind(null, returnTo)} className="form-stack">
        {failed && <Alert tone="warning" title="Couldn’t finish signing in">
          Try signing in again. If you were creating an account, check your email for a verification code.
        </Alert>}
        <div className="control-row">
          <Button type="submit" name="mode" value="sign-in">Continue to sign in</Button>
          <Button type="submit" name="mode" value="sign-up" variant="secondary" className="sign-in-alternative">Create account</Button>
        </div>
      </form>
    </Card>
  )
}
