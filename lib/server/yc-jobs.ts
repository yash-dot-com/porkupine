import { unstable_cache } from "next/cache"

import type { JobPosting, YcJob } from "../yc-jobs"
import { indiaEligibility, postingText } from "./yc-job-location"
import { readEmployerPostings } from "./yc-job-sources"

const hnApi = "https://hacker-news.firebaseio.com/v0"
const maxJobs = 40

async function fetchHackerNews(path: string): Promise<unknown> {
  const response = await fetch(hnApi + path, { signal: AbortSignal.timeout(6_000) })
  if (!response.ok) throw new Error("Hacker News jobs request failed.")
  return response.json()
}

async function readJob(id: number): Promise<(YcJob & JobPosting)[]> {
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
  if (employer.length) {
    const company = item.title.match(/^(.+?)\s+\(YC\s+[\w]+\)/i)?.[1]
    return employer.map((job) => ({
      id: `${id}:${job.url}`,
      title: company ? `${job.title} · ${company}` : job.title,
      matchTitle: job.title,
      url: job.url,
      postedAt,
      location: job.locations.join(" · ") || undefined,
      indiaEligibility: indiaEligibility(job.title, job.locations, job.workplace, job.description),
      description: job.description.slice(0, 3_000),
    }))
  }

  const title = item.title.trim()
  const description = postingText(item.text)
  return [{
    id: String(id),
    title,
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

export const readYcJobs = unstable_cache(fetchJobs, ["hn-yc-jobs-v2"], { revalidate: 1800 })
