"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { JobList } from "@/components/yc-job-list"
import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { Skeleton } from "@teamofsilicons/silicon-ui/skeleton"
import { ClientApiError, requestJson } from "@/lib/client-api"
import type { JobFilters, JobMatchPayload } from "@/lib/yc-jobs"

export function JobMatches() {
  const [result, setResult] = useState<JobMatchPayload>()
  const [signedOut, setSignedOut] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    requestJson<JobMatchPayload>("/api/job-matches", { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setResult(data) })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error instanceof ClientApiError && error.status === 401) setSignedOut(true)
        else setError(error instanceof Error ? error.message : "Couldn’t load job matches.")
      })
    return () => controller.abort()
  }, [loadAttempt])

  async function score(filters: JobFilters) {
    setPending(true)
    setError("")
    try {
      setResult(await requestJson<JobMatchPayload>("/api/job-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filters),
      }))
    } catch (error) {
      if (error instanceof ClientApiError && error.status === 401) setSignedOut(true)
      else setError(error instanceof Error ? error.message : "Couldn’t score job matches.")
    } finally {
      setPending(false)
    }
  }

  if (signedOut) return <Link href="/sign-in" className="text-link text-sm">Sign in to match your roles</Link>
  if (!result) {
    return error ? (
      <Alert tone="danger" title="Couldn’t load job matches">
        <div className="control-row">
          {error}
          <Button variant="link" type="button" onClick={() => { setError(""); setLoadAttempt((attempt) => attempt + 1) }}>Try again</Button>
        </div>
      </Alert>
    ) : <Skeleton label="Loading job matches" lines={3} />
  }
  if (!result.roles.length) return <Link href="/profile" className="text-link text-sm">Add target roles to your profile</Link>

  return <JobList jobs={result.jobs} unavailable={result.unavailable} roles={result.roles}
    scoring={{ scores: result.scores, pending, error, onScore: score }} />
}
