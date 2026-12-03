import { jobSourceOptions, type JobPosting, type JobSource, type SourcedJob, type StartupJob } from "../yc-jobs"
import { readPortfolioJobs } from "./a16z-jobs"
import { readYcJobs } from "./yc-jobs"
import type { SourceAdapter } from "./source-adapter"

const jobAdapters: Record<JobSource, SourceAdapter<StartupJob & JobPosting>> = {
  yc: readYcJobs,
  a16z: () => readPortfolioJobs("a16z"),
  frontier: () => readPortfolioJobs("frontier"),
}

export type SourcedJobPosting = SourcedJob & JobPosting

export function publicJob({ id, title, matchTitle, url, postedAt, location, indiaEligibility, sources }: SourcedJobPosting): SourcedJob {
  return { id, title, matchTitle, url, postedAt, location, indiaEligibility, sources }
}

export async function readStartupJobPostings() {
  const results = await Promise.allSettled(jobSourceOptions.map(async ({ value }) => jobAdapters[value]()))
  const byUrl = new Map<string, SourcedJobPosting>()
  const unavailable: JobSource[] = []
  results.forEach((result, index) => {
    const source = jobSourceOptions[index].value
    if (result.status === "rejected") {
      unavailable.push(source)
      return
    }
    for (const job of result.value) {
      const existing = byUrl.get(job.url)
      if (!existing) {
        byUrl.set(job.url, { ...job, sources: [source] })
      } else {
        if (!existing.sources.includes(source)) existing.sources.push(source)
        existing.indiaEligibility ??= job.indiaEligibility
        existing.location ??= job.location
        existing.postedAt ??= job.postedAt
        if (!existing.description) existing.description = job.description
      }
    }
  })
  const jobs = [...byUrl.values()].sort((a, b) => (b.postedAt ?? 0) - (a.postedAt ?? 0))
  return { jobs, unavailable }
}

export async function readStartupJobs() {
  const { jobs, unavailable } = await readStartupJobPostings()
  return { jobs: jobs.map(publicJob), unavailable }
}
