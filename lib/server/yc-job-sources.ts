import { indiaEligibility, postingText } from "./yc-job-location"

type Fields = Record<string, unknown>
type Posting = {
  title: string
  url: string
  locations: string[]
  workplace: string
  description: string
  postedAt: number | null
}
export function employerJobFields(job: Posting, company?: string) {
  return {
    title: company ? `${job.title} · ${company}` : job.title,
    matchTitle: job.title,
    role: job.title,
    company: company?.trim() || null,
    url: job.url,
    location: job.locations.join(" · ") || undefined,
    indiaEligibility: indiaEligibility(job.title, job.locations, job.workplace, job.description),
    description: job.description.slice(0, 3_000),
  }
}

export type EmployerLink = { url: URL; company: string }
type Provider = "ashby" | "greenhouse" | "lever"
type EmployerFeed = {
  endpoint: string
  provider: Provider
  id: string
}
type GroupedFeed = { provider: Provider; companies: Map<string, string> }

const segment = /^[\w-]+$/
const ashbyBoard = /^[\w-]+(?:\.[\w-]+)*$/
const greenhouseHosts = new Map([
  ["boards.greenhouse.io", "boards-api.greenhouse.io"],
  ["job-boards.greenhouse.io", "boards-api.greenhouse.io"],
  ["job-boards.eu.greenhouse.io", "boards-api.greenhouse.io"],
])
const leverHosts = new Map([
  ["jobs.lever.co", "api.lever.co"],
  ["jobs.eu.lever.co", "api.eu.lever.co"],
])

function fields(value: unknown): Fields {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Fields : {}
}

function strings(...values: unknown[]) {
  return [...new Set(values.flat().flatMap((value) =>
    typeof value === "string" && value.trim() ? [value.trim().slice(0, 180)] : [],
  ))]
}

async function readJson(url: string, timeout = 5_000): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout), redirect: "error" })
  if (!response.ok) throw new Error("Employer job board unavailable.")
  return response.json()
}

function posting(title: unknown, url: unknown, locations: string[], workplace: unknown, description: unknown, date: unknown): Posting[] {
  const link = typeof url === "string" ? URL.parse(url) : null
  if (typeof title !== "string" || !title.trim() || !link || link.protocol !== "https:" || link.username || link.password) return []
  const timestamp = typeof date === "number" || typeof date === "string" ? new Date(date).getTime() : NaN
  return [{
    title: title.trim(), url: link.href, locations, workplace: typeof workplace === "string" ? workplace : "",
    description: postingText(description), postedAt: Number.isFinite(timestamp) && timestamp > 0 ? timestamp : null,
  }]
}

function ashbyPosting(job: Fields) {
  if (job.isListed !== true) return []
  const address = fields(fields(job.address).postalAddress)
  const secondary = Array.isArray(job.secondaryLocations) ? job.secondaryLocations.map(fields) : []
  const locations = strings(job.location, address.addressCountry, secondary.map((place) => place.location),
    secondary.map((place) => fields(fields(place.address).postalAddress).addressCountry))
  return posting(job.title, job.jobUrl, locations, job.workplaceType ?? (job.isRemote === true ? "Remote" : ""),
    job.descriptionPlain, job.publishedAt)
}

function greenhousePosting(job: Fields) {
  return posting(job.title, job.absolute_url, strings(fields(job.location).name), "", job.content, job.first_published)
}

function leverPosting(job: Fields) {
  const category = fields(job.categories)
  return posting(job.text, job.hostedUrl, strings(category.location, category.allLocations), job.workplaceType,
    postingText(job.descriptionPlain) + "\n" + postingText(job.additionalPlain), job.createdAt)
}

function employerFeed(url: URL): EmployerFeed | null {
  if (url.protocol !== "https:" || url.port || url.username || url.password) return null
  const [board, path, subpath, ...extra] = url.pathname.split("/").filter(Boolean)
  if (!board || extra.length) return null

  if (url.hostname === "jobs.ashbyhq.com" && ashbyBoard.test(board) && path && segment.test(path) &&
    (!subpath || subpath === "application" || subpath === "apply")) {
    return { endpoint: `https://api.ashbyhq.com/posting-api/job-board/${board}`, provider: "ashby", id: path }
  }
  if (!segment.test(board)) return null
  const greenhouse = greenhouseHosts.get(url.hostname)
  if (greenhouse && path === "jobs" && subpath && /^\d+$/.test(subpath)) {
    return { endpoint: `https://${greenhouse}/v1/boards/${board}/jobs?content=true`, provider: "greenhouse", id: subpath }
  }
  const lever = leverHosts.get(url.hostname)
  if (lever && path && segment.test(path) && (!subpath || subpath === "apply")) {
    return { endpoint: `https://${lever}/v0/postings/${board}?mode=json`, provider: "lever", id: path }
  }
  return null
}

export function groupEmployerJobLinks(links: EmployerLink[]) {
  const feeds = new Map<string, GroupedFeed>()
  for (const link of links) {
    const feed = employerFeed(link.url)
    if (!feed) continue
    const existing = feeds.get(feed.endpoint)
    if (existing) existing.companies.set(feed.id, link.company)
    else feeds.set(feed.endpoint, { provider: feed.provider, companies: new Map([[feed.id, link.company]]) })
  }
  return [...feeds.entries()]
}

export async function readListedEmployerPostings(endpoint: string, feed: GroupedFeed) {
  const payload = await readJson(endpoint, 7_000)
  const jobs = feed.provider === "lever" ? payload : fields(payload).jobs
  if (!Array.isArray(jobs)) throw new Error("Employer returned an invalid job feed.")

  return jobs.flatMap((value) => {
    const job = fields(value)
    const company = feed.companies.get(String(job.id))
    if (company === undefined) return []
    const matches = feed.provider === "ashby" ? ashbyPosting(job)
      : feed.provider === "greenhouse" ? greenhousePosting(job) : leverPosting(job)
    return matches.map((match) => ({ ...match, company }))
  })
}

export async function readEmployerPostings(url: URL): Promise<Posting[]> {
  const [board, path, jobId] = url.pathname.split("/").filter(Boolean)
  if (url.protocol !== "https:" || url.port || !board) return []

  const greenhouse = greenhouseHosts.get(url.hostname)
  if (greenhouse && segment.test(board) && path === "jobs" && jobId && /^\d+$/.test(jobId)) {
    return greenhousePosting(fields(await readJson(`https://${greenhouse}/v1/boards/${board}/jobs/${jobId}`)))
  }

  const lever = leverHosts.get(url.hostname)
  if (lever && segment.test(board) && path && segment.test(path)) {
    return leverPosting(fields(await readJson(`https://${lever}/v0/postings/${board}/${path}?mode=json`)))
  }

  if (url.hostname !== "jobs.ashbyhq.com" || !ashbyBoard.test(board) || (path && !segment.test(path))) return []
  const payload = fields(await readJson(`https://api.ashbyhq.com/posting-api/job-board/${board}`))
  if (!Array.isArray(payload.jobs)) return []
  return payload.jobs.flatMap((value) => {
    const job = fields(value)
    if (path && job.id !== path &&
      (typeof job.jobUrl !== "string" || URL.parse(job.jobUrl)?.pathname !== `/${board}/${path}`)) return []
    return ashbyPosting(job)
  }).slice(0, 20)
}
