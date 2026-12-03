import { careerTerms } from "./career-terms"

export type StartupJob = {
  id: string
  title: string
  matchTitle: string
  url: string
  postedAt: number | null
  location?: string
  indiaEligibility: "india" | "remote-india" | null
}

export type YcJob = StartupJob & { postedAt: number }
export type JobPosting = { description?: string }
export type JobDirectoryFields = { role: string; company: string | null }

export const jobSources = {
  yc: "YC",
  a16z: "a16z",
  frontier: "a16z Frontier",
} as const

export type JobSource = keyof typeof jobSources
export const jobSourceOptions = (Object.keys(jobSources) as JobSource[]).map((value) => ({ value, label: jobSources[value] }))
export type SourcedJob = StartupJob & { sources: JobSource[] }
export type DirectoryJob = SourcedJob & JobDirectoryFields
export type JobFilters = { source: JobSource | "all"; indiaOnly: boolean }
export type JobScores = Record<string, number | null>
export type JobMatchPayload = { jobs: SourcedJob[]; unavailable: JobSource[]; roles: string[]; scores: JobScores }
export const maxJobDecisions = 12

export function passesJobFilters(job: SourcedJob, { source, indiaOnly }: JobFilters) {
  return (source === "all" || job.sources.includes(source)) && (!indiaOnly || Boolean(job.indiaEligibility))
}

const engineering = /\b(?:engineering|engineers?|developers?|programmers?|sre)\b/i
const nonEngineering = /\b(?:sales|sdrs?|account executives?|marketing|recruiters?|designers?)\b/i
const seniority = /\b(?:founding|staff|principal|sr|jr|senior|junior|lead|internship)\b/gi

const jobCategoryRules = [
  { value: "people", label: "People & recruiting", pattern: /\b(?:recruit\w*|talent acquisition|technical sourcer|people (?:ops|operations|partner)|human resources|hrbp|hr)\b/i },
  { value: "engineering", label: "Engineering", pattern: /\b(?:dev\s?ops|ml\s?ops|data scien\w*|research scientist|member of technical staff|qa|test automation|software (?:architect|development)|(?:systems?|network|database|it) admin(?:istrator)?)\b/i },
  { value: "design", label: "Design", pattern: /\b(?:design(?:ers?)?|ux|ui|user experience|user research|art director|motion graphics)\b/i },
  { value: "product", label: "Product", pattern: /\b(?:head of product|vp (?:of )?product|product (?:manag\w*|owner|lead|director|analyst|strategy))\b/i },
  { value: "finance", label: "Finance", pattern: /\b(?:financ\w*|account(?:ing|ants?|s payable|s receivable)|treasury|bookkeep\w*|payroll|tax|controller|cfo|fp\s*&\s*a)\b/i },
  { value: "admin", label: "Administration", pattern: /\b(?:admin(?:istration|istrative|istrators?)?|(?:executive|office|personal) assistant|office (?:coordinator|manag\w*)|chief of staff|receptionist)\b/i },
  { value: "operations", label: "Operations", pattern: /\b(?:operations|ops|supply chain|logistics|procurement|program manag\w*|project manag\w*|customer (?:success|support))\b/i },
  { value: "sales-marketing", label: "Sales & marketing", pattern: /\b(?:sales|marketing|growth|business development|account (?:executive|manager)|sdr|bdr|demand generation|communications|seo)\b/i },
] as const

export const jobCategories = [
  ...jobCategoryRules.map(({ value, label }) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, "en")),
  { value: "other", label: "Other" },
] as const

export function jobCategory(title: string): typeof jobCategories[number]["value"] {
  return jobCategoryRules.find(({ value, pattern }) => pattern.test(title) || (value === "engineering" && engineering.test(title)))?.value ?? "other"
}

export function matchingJobRoles(title: string, roles: string[]) {
  const jobTerms = careerTerms(title.replace(seniority, " "))
  return roles.filter((role) => {
    if (engineering.test(role) && !engineering.test(title) && nonEngineering.test(title)) return false
    const terms = careerTerms(role.replace(seniority, " "))
    if (terms.size === 0) return engineering.test(role) && engineering.test(title)

    const overlap = [...terms].filter((term) => jobTerms.has(term)).length
    return overlap >= Math.ceil(terms.size / 2)
  })
}
