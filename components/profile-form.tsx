"use client"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"
import { Card } from "@teamofsilicons/silicon-ui/card"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { Input } from "@teamofsilicons/silicon-ui/input"
import { Skeleton } from "@teamofsilicons/silicon-ui/skeleton"
import { Textarea } from "@teamofsilicons/silicon-ui/textarea"
import { upload } from "@vercel/blob/client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useRef, useState, type FormEvent } from "react"

import { ResumeFileSelector } from "@/components/resume-file-selector"
import { useProfile } from "@/hooks/use-profile"
import { authClient } from "@/lib/auth-client"
import { requestJson } from "@/lib/client-api"
import {
  maxExpertiseLength, maxResumeSize, maxRolesLength, maxSkillsLength, maxTargetRoles, targetRoles, validateResume,
  type Profile, type ResumeSuggestions, type SavedProfile,
} from "@/lib/profile"

type FormError = { field: "name" | "role" | "skills" | "resume" | "storage"; message: string }

export function ProfileForm() {
  const { profile, setProfile, local, loading, signedOut, loadError } = useProfile({ importLocal: true })
  if (loading) return <Skeleton label="Loading profile" lines={4} />
  if (loadError) return (
    <Alert tone="danger" title="Couldn’t load your profile">
      <div className="control-row">
        {loadError}
        <Button type="button" variant="link" onClick={() => window.location.reload()}>Try again</Button>
      </div>
    </Alert>
  )
  if (signedOut) return (
    <EmptyState title="Sign in to save your profile" description="Sign in to save your career preferences and résumé."
      action={<ButtonLink as={Link} href="/sign-in">Sign in</ButtonLink>} />
  )
  return <ProfileEditor profile={profile} setProfile={setProfile} local={local} />
}

function ProfileEditor({ profile, setProfile, local }: {
  profile: SavedProfile | null
  setProfile: (profile: SavedProfile) => void
  local: Profile | null
}) {
  const router = useRouter()
  const initial = profile ?? local
  const legacyResume = profile ? null : local?.resume
  const legacyFile = useMemo(() => legacyResume
    ? new File([legacyResume.file], legacyResume.name, { type: "application/pdf" })
    : undefined, [legacyResume])
  const [roles, setRoles] = useState(() => targetRoles(initial?.role ?? "").join("\n"))
  const [skills, setSkills] = useState(initial?.skills ?? "")
  const [expertise, setExpertise] = useState(initial?.expertise ?? "")
  const [file, setFile] = useState<File>()
  const [removeResume, setRemoveResume] = useState(false)
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importNote, setImportNote] = useState("")
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<FormError>()
  const pending = useRef<{ file: File; pathname: string; startedAt: number } | null>(null)
  const resume = file ?? (removeResume ? undefined : legacyFile)
  const busy = saving || importing

  async function uploadResume(source: File) {
    if (pending.current?.file === source && Date.now() - pending.current.startedAt < 8 * 60_000) {
      return pending.current.pathname
    }
    const message = await validateResume(source)
    if (message) throw new Error(message)
    const startedAt = Date.now()
    const uploaded = await upload(`resumes/${crypto.randomUUID()}.pdf`, source, {
      access: "private",
      contentType: "application/pdf",
      handleUploadUrl: "/api/profile/resume",
    })
    pending.current = { file: source, pathname: uploaded.pathname, startedAt }
    return uploaded.pathname
  }

  async function importResume() {
    setImporting(true)
    setImportNote("")
    setError(undefined)
    setSaved(false)
    try {
      const pathname = resume ? await uploadResume(resume) : undefined
      const suggestions = await requestJson<ResumeSuggestions>("/api/profile/resume/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pathname }),
      })
      if (!suggestions.hasText) {
        setImportNote("We couldn’t find readable text in this PDF. Choose a text-based copy or enter your details below.")
        return
      }

      const suggestedRoles = roles.trim() ? roles : suggestions.roles.join("\n")
      const suggestedExpertise = expertise.trim() ? expertise : suggestions.expertise
      let suggestedSkills = skills.trim()
      const knownSkills = new Set(suggestedSkills.toLowerCase().split(/[,;\r\n]+/).map((skill) => skill.trim()))
      for (const skill of suggestions.skills.split(", ").filter(Boolean)) {
        if (knownSkills.has(skill.toLowerCase())) continue
        const next = [suggestedSkills, skill].filter(Boolean).join(", ")
        if (next.length > maxSkillsLength) break
        suggestedSkills = next
        knownSkills.add(skill.toLowerCase())
      }
      setRoles(suggestedRoles)
      setSkills(suggestedSkills)
      setExpertise(suggestedExpertise)
      setImportNote(suggestedRoles !== roles || suggestedSkills !== skills || suggestedExpertise !== expertise
        ? "Review the suggested roles, skills, and experience below before saving."
        : "No new details were added. You can still edit your profile below.")
    } catch (error) {
      setError({ field: "resume", message: error instanceof Error ? error.message : "Couldn’t read this résumé." })
    } finally {
      setImporting(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError(undefined)
    setSaved(false)

    const form = new FormData(event.currentTarget)
    const name = String(form.get("name") ?? "").trim()
    const parsedRoles = targetRoles(roles)
    const role = parsedRoles.join(", ")

    if (!name) {
      setError({ field: "name", message: "Enter your name." })
      return
    }
    if (parsedRoles.length > maxTargetRoles || parsedRoles.some((item) => item.length > 120) || role.length > maxRolesLength) {
      setError({ field: "role", message: "Add up to five roles with at most 120 characters per role." })
      return
    }
    if (!removeResume && !role && !skills.trim() && !expertise.trim() && !resume && !profile?.resume?.hasText) {
      setError({ field: "skills", message: "Add a role, a skill, or some experience to find matches." })
      return
    }

    setSaving(true)
    try {
      let pathname
      if (resume) {
        try {
          pathname = await uploadResume(resume)
        } catch (error) {
          setError({ field: "resume", message: error instanceof Error ? error.message : "Couldn’t upload this résumé." })
          return
        }
      }

      const { profile: updated } = await requestJson<{ profile: SavedProfile }>("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: profile?.revision ?? 0, name, role, skills: skills.trim(), expertise: expertise.trim(),
          resume: pathname && resume
            ? { action: "replace", pathname, name: resume.name }
            : { action: removeResume ? "remove" : "keep" },
        }),
      })
      setProfile(updated)
      pending.current = null
      setFile(undefined)
      setRemoveResume(false)
      setImportNote("")
      setSaved(true)
    } catch (error) {
      setError({ field: "storage", message: error instanceof Error ? error.message : "Couldn’t save your profile." })
    } finally {
      setSaving(false)
    }
  }

  async function signOut() {
    setError(undefined)
    try {
      const { error } = await authClient.signOut()
      if (error) throw error
      router.replace("/sign-in")
      router.refresh()
    } catch {
      setError({ field: "storage", message: "Couldn’t sign out. Try again." })
    }
  }

  return (
    <Card title={profile ? "Career preferences" : "Set up your matches"}>
      <form className="form-stack" onSubmit={submit} onChange={(event) => {
        if (event.target instanceof HTMLInputElement && event.target.type === "file") return
        setSaved(false)
        setError(undefined)
      }}>
        <fieldset disabled={busy} className="section-stack">
          {local && !profile && <p className="text-muted-foreground">Review the profile from this browser and save it to your account.</p>}
          <div className="section-stack">
            <p className="text-muted-foreground">
              We extract selectable PDF text on our server to suggest profile details. When you score matches, OpenAI uses your career details and extracted text.
            </p>
            <ResumeFileSelector key={profile?.revision ?? 0} label="Add résumé" description="PDF up to 8 MB · Optional"
              maxSize={maxResumeSize} disabled={busy}
              onFileChange={(next) => {
                if (next) setRemoveResume(false)
                setFile(next)
                setSaved(false)
                setError(undefined)
                setImportNote("")
                pending.current = null
              }} />
            {error?.field === "resume" && <Alert tone="danger" title="Couldn’t read this résumé">{error.message}</Alert>}
            <div className="control-row">
              <Button type="button" variant="secondary" disabled={busy || (!resume && (!profile?.resume || removeResume))}
                loading={importing} onClick={importResume}>Fill from résumé</Button>
              {importNote && <p className="text-sm text-muted-foreground" role="status">{importNote}</p>}
            </div>
            {!file && (profile?.resume || legacyResume) && (
              <div className="control-row text-sm">
                {removeResume ? (
                  <>
                    <span className="text-muted-foreground">Résumé will be removed when you save.</span>
                    <Button type="button" variant="link" disabled={busy} onClick={() => setRemoveResume(false)}>Undo</Button>
                  </>
                ) : (
                  <>
                    {profile?.resume ? (
                      <a className="text-link wrap-anywhere" href="/api/profile/resume" download>Download {profile.resume.name}</a>
                    ) : <span className="wrap-anywhere">{legacyResume?.name} will be imported.</span>}
                    <Button type="button" variant="link" disabled={busy} onClick={() => { setRemoveResume(true); setSaved(false); setImportNote("") }}>Remove résumé</Button>
                  </>
                )}
              </div>
            )}
          </div>
          <Input label="Full name" name="name" autoComplete="name" required maxLength={120}
            defaultValue={initial?.name} error={error?.field === "name" ? error.message : undefined} />
          <Textarea label="Roles you’re looking for" name="role" placeholder={"Machine learning engineer\nData engineer"}
            description="Add up to five roles, one per line. We look for startups that fit any of them."
            rows={2} maxLength={maxRolesLength} value={roles} onChange={(event) => setRoles(event.target.value)}
            error={error?.field === "role" ? error.message : undefined} />
          <Textarea label="Skills" name="skills" placeholder="e.g. Python, model deployment, PostgreSQL"
            rows={2} maxLength={maxSkillsLength} value={skills} onChange={(event) => setSkills(event.target.value)}
            error={error?.field === "skills" ? error.message : undefined} />
          <Textarea label="About your experience" name="expertise" placeholder="e.g. I deployed forecasting models and built the data pipelines they use."
            maxLength={maxExpertiseLength} value={expertise} onChange={(event) => setExpertise(event.target.value)} rows={4} />
          <div className="control-row">
            <Button type="submit" disabled={busy} loading={saving}>Save profile</Button>
            {saved && <p className="text-sm text-muted-foreground" role="status">Profile saved.</p>}
            {saved && <ButtonLink as={Link} href="/matches" variant="secondary">View matches</ButtonLink>}
            <Button type="button" variant="ghost" disabled={busy} onClick={signOut}>Sign out</Button>
          </div>
          {error?.field === "storage" && <Alert tone="danger" title="Profile needs attention">{error.message} Your edits are still here.</Alert>}
        </fieldset>
      </form>
    </Card>
  )
}
