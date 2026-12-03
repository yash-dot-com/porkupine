import { unstable_cache } from "next/cache"

import type { JobPosting, StartupJob } from "../yc-jobs"
import { indiaEligibility, postingText } from "./yc-job-location"
import { groupEmployerJobLinks, readListedEmployerPostings, type EmployerLink } from "./yc-job-sources"

const boards = {
  a16z: ["https://jobs.a16z.com/jobs", "https://jobs.a16z.com/jobs?locations=country%3Ain"],
  frontier: ["https://a16zfrontier.com/jobs/"],
}
type Board = keyof typeof boards
const concurrency = 10

function jobLink(value: unknown, company: string): EmployerLink[] {
  if (typeof value !== "string") return []
  const url = URL.parse(value.replace(/&amp;/gi, "&").replace(/&#x26;/gi, "&"))
  return url ? [{ url, company }] : []
}

function a16zLinks(html: string) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
  if (!main || !main.includes('"@type":"ItemList"')) throw new Error("a16z returned an invalid jobs page.")

  return [...main.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)].flatMap(([, article]) => {
    const company = article.match(/<a\b[^>]*\shref=["']\/(?:company|jobs)\/[\w.%+-]+["'][^>]*>([\s\S]*?)<\/a>/i)?.[1]
    return [...article.matchAll(/<a\b[^>]*\shref=(["'])(.*?)\1/gi)]
      .flatMap(([, , href]) => jobLink(href, postingText(company).trim()))
  })
}

function frontierLinks(html: string) {
  const data = html.match(/\bconst portfolioJobs\s*=\s*(\[[\s\S]*?\]);\s*(?:const internalJobs\b|window\.__PORTFOLIO_JOBS_DATA__\b)/)?.[1]
  if (!data) throw new Error("a16z Frontier returned an invalid jobs page.")
  const groups: unknown = JSON.parse(data)
  if (!Array.isArray(groups)) throw new Error("a16z Frontier returned invalid company data.")

  return groups.flatMap((group) => {
    if (!group || !Array.isArray(group.jobs)) return []
    const company = typeof group.company === "string" ? group.company.trim() : ""
    return group.jobs.flatMap((job: { url?: unknown } | null) => jobLink(job?.url, company))
  })
}

async function readBoardLinks(url: string, source: Board) {
  const response = await fetch(url, { signal: AbortSignal.timeout(7_000) })
  if (!response.ok) throw new Error("Portfolio jobs board unavailable.")

  const html = await response.text()
  return source === "frontier" ? frontierLinks(html) : a16zLinks(html)
}

async function fetchPortfolioJobs(source: Board): Promise<(StartupJob & JobPosting)[]> {
  const pages = await Promise.allSettled(boards[source].map((url) => readBoardLinks(url, source)))
  if (pages.every((page) => page.status === "rejected")) throw new Error("Portfolio jobs board unavailable.")
  const links = pages.flatMap((page) => page.status === "fulfilled" ? page.value : [])
  const feeds = groupEmployerJobLinks(links)
  const postings = []
  for (let start = 0; start < feeds.length; start += concurrency) {
    const batch = feeds.slice(start, start + concurrency)
    postings.push(...await Promise.allSettled(batch.map(([endpoint, feed]) => readListedEmployerPostings(endpoint, feed))))
  }
  if (postings.length && postings.every((result) => result.status === "rejected")) {
    throw new Error("Portfolio employer feeds are unavailable.")
  }

  return postings.flatMap((result) => result.status === "fulfilled" ? result.value : []).map((job) => ({
    id: job.url,
    title: job.company ? `${job.title} · ${job.company}` : job.title,
    matchTitle: job.title,
    url: job.url,
    postedAt: job.postedAt,
    location: job.locations.join(" · ") || undefined,
    indiaEligibility: indiaEligibility(job.title, job.locations, job.workplace, job.description),
    description: job.description.slice(0, 3_000),
  }))
}

export const readPortfolioJobs = unstable_cache(fetchPortfolioJobs, ["a16z-portfolio-jobs-v3"], { revalidate: 1800 })
