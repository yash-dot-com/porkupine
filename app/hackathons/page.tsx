import type { Metadata } from "next"

import { HackathonTable } from "./hackathon-table"

export const metadata: Metadata = { title: "Hiring hackathons" }

export default function HackathonsPage() {
  return (
    <div className="workspace-page">
      <HackathonTable />
    </div>
  )
}
