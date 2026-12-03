import { jobSourceOptions, type DirectoryJob, type JobDirectoryFields, type JobPosting, type JobSource, type SourcedJob, type StartupJob } from "../yc-jobs"
import { readPortfolioJobs } from "./a16z-jobs"
import { readYcJobs } from "./yc-jobs"
import type { SourceAdapter } from "./source-adapter"

const jobAdapters: Record<JobSource, SourceAdapter<StartupJob & JobPosting & JobDirectoryFields>> = {
  yc: readYcJobs,
  a16z: () => readPortfolioJobs("a16z"),
  frontier: () => readPortfolioJobs("frontier"),
}

export type SourcedJobPosting = DirectoryJob & JobPosting

export function publicJob({ id, title, matchTitle, url, postedAt, location, indiaEligibility, sources }: SourcedJob & JobPosting): SourcedJob {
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
        existing.company ??= job.company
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
  return {
    jobs: jobs.map((job): DirectoryJob => ({ ...publicJob(job), role: job.role, company: job.company })),
    unavailable,
  }
}
