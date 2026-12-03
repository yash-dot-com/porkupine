import type { Metadata } from "next"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { YcJobList } from "@/components/yc-job-list"
import { readStartupJobs } from "@/lib/server/startup-jobs"
import { jobSources } from "@/lib/yc-jobs"

export const metadata: Metadata = { title: "Startup jobs" }
export const revalidate = 0

export default async function YcJobsPage() {
  const { jobs, unavailable } = await readStartupJobs()

  return (
    <div className="workspace-page">
      <h1 className="sr-only">Startup jobs</h1>
      {jobs.length ? (
        <YcJobList jobs={jobs} unavailable={unavailable} />
      ) : (
        <Alert title="Job feed status" tone={unavailable.length ? "warning" : "info"} role="status">
            {unavailable.length ? `Job feeds are temporarily unavailable for ${unavailable.map((source) => jobSources[source]).join(", ")}. Refresh this page to try again.`
              : "No job posts to show right now. Check back after the feeds update."}
        </Alert>
      )}
    </div>
  )
}
