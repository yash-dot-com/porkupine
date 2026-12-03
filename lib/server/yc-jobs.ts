import { unstable_cache } from "next/cache"

import type { JobDirectoryFields, JobPosting, YcJob } from "../yc-jobs"
import { indiaEligibility, postingText } from "./yc-job-location"
import { employerJobFields, readEmployerPostings } from "./yc-job-sources"

const hnApi = "https://hacker-news.firebaseio.com/v0"
const maxJobs = 40

async function fetchHackerNews(path: string): Promise<unknown> {
  const response = await fetch(hnApi + path, { signal: AbortSignal.timeout(6_000) })
  if (!response.ok) throw new Error("Hacker News jobs request failed.")
  return response.json()
}

function headlineFields(title: string, ycHeadline: RegExpExecArray | null): JobDirectoryFields {
  const hiringHeadline = /^(.+?)\s+(?:is|are) hiring\b\s*(.*)$/i.exec(title)
  const detail = (ycHeadline?.[2] ?? hiringHeadline?.[2] ?? "").trim()
  const role = detail.replace(/^(?:is|are) hiring\b\s*/i, "").replace(/^[–—:-]\s*/, "")
    .replace(/^(?:for\s+)?(?:an?\s+)?/i, "").trim()
  return {
    role: role && !/^(?:in|at|across)\b/i.test(role) ? role : title,
    company: (ycHeadline?.[1] ?? hiringHeadline?.[1])?.trim() || null,
  }
}

async function readJob(id: number): Promise<(YcJob & JobPosting & JobDirectoryFields)[]> {
  const item = await fetchHackerNews(`/item/${id}.json`) as Record<string, unknown> | null
  if (!item || item.type !== "job" || item.deleted || item.dead ||
    typeof item.title !== "string" || !item.title.trim() ||
    typeof item.time !== "number" || !Number.isSafeInteger(item.time) || item.time <= 0 || item.time > 8.64e12) {
    return []
  }

  const url = typeof item.url === "string" ? URL.parse(item.url) : null
  const validUrl = url && (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url : null
  const postedAt = item.time * 1000
  const employer = validUrl ? await readEmployerPostings(validUrl).catch(() => []) : []
  const title = item.title.trim()
  const ycHeadline = /^(.+?)\s+\(YC\s+[\w]+\)(.*)$/i.exec(item.title)
  const headline = headlineFields(title, ycHeadline)
  if (employer.length) {
    return employer.map((job) => ({
      id: `${id}:${job.url}`,
      ...employerJobFields(job, ycHeadline?.[1]),
      company: headline.company,
      postedAt,
    }))
  }

  const description = postingText(item.text)
  return [{
    id: String(id),
    title,
    ...headline,
    matchTitle: title.replace(/^.*?\b(?:is|are) hiring(?: for)?\b\s*/i, "").split(/\s+(?:to|at)\s+/i)[0],
    url: validUrl?.href ?? `https://news.ycombinator.com/item?id=${id}`,
    postedAt,
    indiaEligibility: indiaEligibility(title, [], "", description),
    description: description.slice(0, 3_000),
  }]
}

async function fetchJobs() {
  const feed = await fetchHackerNews("/jobstories.json")
  if (!Array.isArray(feed)) throw new Error("Hacker News returned an invalid jobs feed.")
  const ids = [...new Set(feed.filter((id): id is number => Number.isSafeInteger(id) && id > 0))].slice(0, maxJobs)
  if (feed.length && !ids.length) throw new Error("Hacker News returned invalid job IDs.")

  const results = await Promise.allSettled(ids.map(readJob))
  if (results.length && results.every((result) => result.status === "rejected")) {
    throw new Error("Hacker News job details are unavailable.")
  }
  const jobs = results.flatMap((result) => result.status === "fulfilled" ? result.value : [])
    .sort((a, b) => b.postedAt - a.postedAt)
  const seen = new Set<string>()
  return jobs.filter((job) => {
    if (seen.has(job.url)) return false
    seen.add(job.url)
    return true
  })
}

export const readYcJobs = unstable_cache(fetchJobs, ["hn-yc-jobs-v4"], { revalidate: 1800 })
