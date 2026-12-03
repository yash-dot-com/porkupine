"use client"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { Input } from "@teamofsilicons/silicon-ui/input"
import { Select } from "@teamofsilicons/silicon-ui/select"
import { Textarea } from "@teamofsilicons/silicon-ui/textarea"
import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"

import { Badge } from "@/components/data-app-badge"
import { DirectoryTableScroll } from "@/components/directory-table-scroll"
import { SortableTable, type TableColumn } from "@/components/sortable-table"
import { TableTextPreview } from "@/components/table-text-preview"
import { stages, type Application, type ApplicationDraft, type Stage } from "@/lib/applications"
import { ClientApiError, requestJson } from "@/lib/client-api"
import { formatDate } from "@/lib/funding"

const endpoint = "/api/applications"
const stageOptions = stages.map((stage) => ({ value: stage, label: stage }))
const stageTones = {
  Saved: "neutral",
  Applied: "info",
  Interviewing: "violet",
  Offer: "success",
  Rejected: "danger",
  Withdrawn: "warning",
} as const satisfies Record<Stage, string>

function focusCompany(input: HTMLInputElement | null) {
  input?.focus()
}

const emptyCell = (
  <span className="relative text-muted-foreground">
    <span aria-hidden="true">—</span>
    <span className="sr-only">Not added</span>
  </span>
)

const applicationColumns: TableColumn<Application>[] = [
  { key: "role", label: "Job title", width: "var(--directory-first-column-width)", sortValue: (row) => row.role, render: (row) => (
    <strong className="font-medium">{row.url ? <a href={row.url} className="text-link">{row.role}</a> : row.role}</strong>
  ) },
  { key: "company", label: "Company", width: "12rem", sortValue: (row) => row.company, render: (row) => row.company },
  { key: "stage", label: "Stage", width: "9rem", sortValue: (row) => stages.indexOf(row.stage),
    render: (row) => <Badge status tone={stageTones[row.stage]}>{row.stage}</Badge> },
  { key: "updated", label: "Last updated", width: "10rem", sortValue: (row) => Date.parse(row.updated_at),
    render: (row) => <time dateTime={row.updated_at}>{formatDate(row.updated_at)}</time> },
  { key: "url", label: "Job link", width: "9rem", render: (row) => row.url ? (
    <a href={row.url} className="text-link inline-flex items-center gap-1.5" aria-label={`Open posting for ${row.role} at ${row.company}`}>
      Open posting <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  ) : emptyCell },
  { key: "notes", label: "Notes", width: "30rem", render: (row) => row.notes
    ? <TableTextPreview text={row.notes} title={`${row.role} at ${row.company} · Notes`}
        buttonLabel={`Read notes for ${row.role} at ${row.company}`} />
    : emptyCell },
]

export function JobTracker() {
  const [rows, setRows] = useState<Application[] | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [signedOut, setSignedOut] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [draft, setDraft] = useState<ApplicationDraft | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    requestJson<{ applications: Application[] }>(endpoint, { signal: controller.signal })
      .then(({ applications }) => {
        if (!controller.signal.aborted) { setRows(applications); setSignedOut(false); setLoadError(false) }
      }).catch((error) => {
        if (controller.signal.aborted) return
        if (error instanceof ClientApiError && error.status === 401) setSignedOut(true)
        else setLoadError(true)
      })
    return () => controller.abort()
  }, [attempt])

  function openEditor(application?: Application) {
    setNotice("")
    setSaveError("")
    setDraft(application ?? { id: crypto.randomUUID(), revision: 0, company: "", role: "", url: "", stage: "Saved", notes: "" })
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!draft || saving) return
    setSaving(true)
    setSaveError("")
    try {
      const { application } = await requestJson<{ application: Application }>(endpoint, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft),
      })
      setRows((previous) => [application, ...(previous ?? []).filter((row) => row.id !== application.id)])
      setDraft(null)
      setNotice(`Saved ${application.role} at ${application.company}.`)
    } catch (error) {
      if (error instanceof ClientApiError && error.status === 409) {
        setAttempt((n) => n + 1)
        setSaveError("Your draft is still here. Cancel to open the latest saved version from the table.")
      } else if (error instanceof ClientApiError && error.status === 401) {
        setSaveError("Your session expired. Sign in in another tab, then save your draft again.")
      } else {
        setSaveError(error instanceof ClientApiError ? error.message : "We couldn’t confirm the save. Your draft is here. Try saving again.")
      }
    } finally {
      setSaving(false)
    }
  }

  if (signedOut) return <EmptyState className="workspace-center" title="Sign in to your job tracker" description="Save the roles you’re pursuing and track each application from first interest to a decision."
    action={<ButtonLink as={Link} href="/sign-in?next=/tracker">Sign in</ButtonLink>} />

  const empty = rows?.length === 0

  return (
    <section className={empty ? "results-panel workspace-fill" : "results-panel"} aria-labelledby="tracker-heading">
      <header className="results-toolbar">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 id="tracker-heading" className="text-xl font-semibold">Job tracker</h1>
          {rows && !empty && !draft && <Button onClick={() => openEditor()}>Add application</Button>}
        </div>
        {notice && <p role="status">{notice}</p>}
      </header>
      {loadError && <div className="results-toolbar"><Alert title="Couldn’t load your applications" tone="warning">
        Check your connection and try again.
      </Alert><Button variant="secondary" onClick={() => { setLoadError(false); setAttempt((n) => n + 1) }}>Retry</Button></div>}
      {!rows && !loadError && <p className="results-toolbar" role="status">Loading applications…</p>}
      {draft && <form className="results-toolbar tracker-editor" onSubmit={save}>
        <h2 className="font-semibold">{draft.revision ? "Edit application" : "New application"}</h2>
        <fieldset className="tracker-editor-fields" disabled={saving}>
          <Input ref={focusCompany} label="Company" maxLength={160} required value={draft.company} onChange={(e) => setDraft({ ...draft, company: e.target.value })} />
          <Input label="Role" maxLength={200} required value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} />
          <Select label="Stage" options={stageOptions} value={draft.stage} disabled={saving} onValueChange={(value) => setDraft({ ...draft, stage: value as Stage })} />
          <Input label="Job link (optional)" type="url" maxLength={2048} value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
          <Textarea label="Notes (optional)" maxLength={2500} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
        </fieldset>
        {saveError && <Alert title="Couldn’t confirm your changes" tone="warning">{saveError}</Alert>}
        <div className="control-row">
          <Button type="submit" loading={saving} disabled={saving}>Save application</Button>
          <Button type="button" variant="ghost" disabled={saving} onClick={() => setDraft(null)}>Cancel</Button>
        </div>
      </form>}
      {empty && !draft && <EmptyState className="tracker-empty" title="No applications yet"
        description="Add a role to keep its posting, current stage, and interview notes together."
        action={<Button onClick={() => openEditor()}>Add application</Button>} />}
      {rows && rows.length > 0 && (
        <div>
          <DirectoryTableScroll label="Saved applications" hint="Scroll sideways for notes and editing controls.">
            <SortableTable label="Your applications" rows={rows} rowId={(row) => row.id} columns={[
              ...applicationColumns,
              { key: "actions", label: "Actions", width: "8rem", render: (row) => (
                <Button variant="secondary" size="sm" disabled={Boolean(draft)} aria-label={`Edit ${row.role} at ${row.company}`}
                  onClick={() => openEditor(row)}>Edit</Button>
              ) },
            ]} />
          </DirectoryTableScroll>
        </div>
      )}
    </section>
  )
}
