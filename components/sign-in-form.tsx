"use client"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { Card } from "@teamofsilicons/silicon-ui/card"
import { Input } from "@teamofsilicons/silicon-ui/input"
import { PasswordField } from "@teamofsilicons/silicon-ui/password-field"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { authClient } from "@/lib/auth-client"

export function SignInForm({ returnTo = "/profile" }: { returnTo?: "/" | "/discover" | "/profile" | "/tracker" }) {
  const router = useRouter()
  const [create, setCreate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email") ?? "").trim()
    const password = String(form.get("password") ?? "")
    setBusy(true)
    setMessage("")
    setError("")
    try {
      const result = create
        ? await authClient.signUp.email({ name: String(form.get("name") ?? "").trim(), email, password, callbackURL: returnTo })
        : await authClient.signIn.email({ email, password, callbackURL: returnTo })
      if (result.error) {
        setError(result.error.message || "Sign-in failed.")
      } else if (create && !result.data?.token) {
        setMessage("Check your email to verify your account, then sign in.")
      } else {
        router.replace(returnTo)
        router.refresh()
      }
    } catch {
      setError("The sign-in service is temporarily unavailable.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title={create ? "Create an account" : "Welcome back"}>
      <form onSubmit={submit} className="form-stack">
        {create && <Input label="Full name" name="name" autoComplete="name" maxLength={120} required />}
        <Input label="Email" name="email" type="email" autoComplete="email" required />
        <PasswordField label="Password" name="password" minLength={create ? 8 : undefined}
          autoComplete={create ? "new-password" : "current-password"} required />
        {error && <Alert tone="danger" title={create ? "Couldn’t create the account" : "Couldn’t sign in"}>
          {error} Check your details or try again in a moment.
        </Alert>}
        {message && <Alert tone="success" title="Check your email" role="status">{message}</Alert>}
        <div className="control-row">
          <Button type="submit" disabled={busy} loading={busy}>{create ? "Create account" : "Sign in"}</Button>
          <Button type="button" variant="secondary" className="sign-in-alternative" disabled={busy} onClick={() => { setCreate(!create); setError(""); setMessage("") }}>
            {create ? "Back to sign in" : "Create an account"}
          </Button>
        </div>
      </form>
    </Card>
  )
}
