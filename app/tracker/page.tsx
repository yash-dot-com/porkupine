import type { Metadata } from "next"
import { JobTracker } from "./job-tracker"

export const metadata: Metadata = { title: "Job tracker" }

export default function TrackerPage() {
  return <div className="workspace-page workspace-fill"><JobTracker /></div>
}
