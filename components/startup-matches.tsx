"use client"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Badge } from "@/components/data-app-badge"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { Skeleton } from "@teamofsilicons/silicon-ui/skeleton"
import { Target } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

import { OutreachDraft } from "@/components/outreach-draft"
import { SortableTable, type TableColumn } from "@/components/sortable-table"
import { StartupName } from "@/components/startup-name"
import { ClientApiError, requestJson } from "@/lib/client-api"
import type { MatchPayload, StartupMatch } from "@/lib/matches"

export function StartupMatches() {
  const [result, setResult] = useState<MatchPayload>()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [signedOut, setSignedOut] = useState(false)
  const [error, setError] = useState("")
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    requestJson<MatchPayload>("/api/matches", { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setResult(data) })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error instanceof ClientApiError && error.status === 401) setSignedOut(true)
        else setError(error instanceof Error ? error.message : "Couldn’t load matches.")
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => { controller.abort() }
  }, [loadAttempt])

  async function refresh() {
    setRefreshing(true)
    setError("")
    try {
      setResult(await requestJson<MatchPayload>("/api/matches", { method: "POST" }))
    } catch (error) {
      if (error instanceof ClientApiError && error.status === 401) setSignedOut(true)
      else setError(error instanceof Error ? error.message : "Couldn’t refresh matches.")
    } finally {
      setRefreshing(false)
    }
  }

  const profile = result?.profile
  const columns = useMemo<TableColumn<StartupMatch>[]>(() => [
    { key: "company", label: "Startup", width: "25%", sortValue: ({ round }) => round.company, render: ({ round }) => (
      <div className="job-cell">
        <StartupName round={round} />
        {round.city && <p className="text-sm text-muted-foreground">{round.city}</p>}
      </div>
    ) },
    { key: "niche", label: "Niche and fit", width: "43%", sortValue: ({ round }) => round.niche, render: ({ round, score }) => (
      <div className="job-cell">
        <div className="control-row"><span>{round.niche}</span><Badge tone="info" size="sm">{score.toFixed(1)} / 3 fit</Badge></div>
        {round.focus && <p className="text-sm text-muted-foreground">{round.focus}</p>}
      </div>
    ) },
    { key: "contact", label: "Who to reach out to", width: "32%", sortValue: ({ round }) => round.contact?.name, render: ({ round }) => {
      const contact = round.contact
      return contact && profile ? (
        <div className="job-cell">
          <p className="font-medium">{contact.name}</p>
          <p className="text-sm text-muted-foreground">{contact.role}</p>
          <div className="control-row">
            <a className="text-link" href={contact.url} target="_blank" rel="noreferrer">
              {contact.label}<span className="sr-only"> for {round.company} (opens in a new tab)</span>
            </a>
            <OutreachDraft round={{ ...round, contact }} profile={profile} />
          </div>
        </div>
      ) : <span className="text-muted-foreground">No public contact found.</span>
    } },
  ], [profile])

  if (loading) return <Skeleton label="Loading your matches" lines={3} />
  if (!result && !signedOut) return (
    <Alert tone="danger" title="Couldn’t load startup matches">
      <div className="control-row">
        {error}
        <Button variant="link" type="button" onClick={() => { setLoading(true); setError(""); setLoadAttempt((attempt) => attempt + 1) }}>Try again</Button>
      </div>
    </Alert>
  )

  if (signedOut || !result?.profile) {
    return <EmptyState className="workspace-center" icon={<Target aria-hidden="true" />}
      title={signedOut ? "Sign in to see your matches" : "Create your profile to find matches"}
      description="Your career experience helps rank recently funded companies."
      action={<ButtonLink as={Link} href={signedOut ? "/sign-in" : "/profile"}>{signedOut ? "Sign in" : "Create profile"}</ButtonLink>} />
  }

  const { matches, status } = result
  const waiting = status === "waiting-for-funding"
  if (matches?.length) return (
    <div className="results-panel">
      <SortableTable rows={matches} columns={columns} rowId={(row) => row.round.id} label="Matched startups" />
    </div>
  )

  return (
    <div className="section-stack workspace-center">
      <EmptyState icon={<Target aria-hidden="true" />}
        title={waiting ? "Waiting for live funding data" : matches === null ? "Ready to find matches" : "No relevant startups found"}
        description={waiting ? "Run matching after the first funding import." : matches === null
          ? "Match your profile against the latest imported companies."
          : "Try adding more detail about your experience or checking again after the funding feed updates."}
        action={matches === null && !waiting && (
          <Button type="button" onClick={refresh} disabled={refreshing} loading={refreshing}>Find matches</Button>
        )} />
      {error && <Alert tone="danger" title="Couldn’t find matches">{error} Use Find matches to try again.</Alert>}
    </div>
  )
}
