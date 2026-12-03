import type { Metadata } from "next"

import { JobMatches } from "@/components/job-matches"
import { StartupMatches } from "@/components/startup-matches"
import { MatchesTabs } from "./matches-tabs"

export const metadata: Metadata = { title: "My matches" }

export default function MatchesPage() {
  return (
    <div className="workspace-page workspace-fill">
      <h1 className="sr-only">My matches</h1>
      <MatchesTabs startups={<StartupMatches />} jobs={<JobMatches />} />
    </div>
  )
}
