import { jobCategories, jobSources } from "./yc-jobs"

const all = { value: "all", label: "Any" } as const

export const discoveryOptions = {
  source: [
    { ...all, label: "All sources" },
    { value: "yc", label: jobSources.yc },
    { value: "a16z", label: jobSources.a16z },
    { value: "frontier", label: jobSources.frontier },
  ],
  category: [{ ...all, label: "All categories" }, ...jobCategories],
  location: [
    { ...all, label: "Any location" },
    { value: "india", label: "India or remote from India" },
    { value: "remote-india", label: "Remote from India" },
    { value: "in-india", label: "Based in India" },
  ],
  period: [
    { ...all, label: "All time" },
    { value: "this-month", label: "This month" },
    { value: "previous-month", label: "Previous month" },
  ],
  stage: [
    { ...all, label: "All stages" },
    { value: "pre-seed", label: "Pre-Seed" },
    { value: "seed", label: "Seed" },
    { value: "pre-series-a", label: "Pre-Series A" },
    { value: "series-a", label: "Series A" },
    { value: "pre-series-b", label: "Pre-Series B" },
    { value: "series-b", label: "Series B" },
    { value: "pre-series-c", label: "Pre-Series C" },
    { value: "series-c", label: "Series C" },
    { value: "series-d", label: "Series D" },
    { value: "series-e", label: "Series E" },
    { value: "grant", label: "Grant" },
    { value: "debt", label: "Debt" },
    { value: "undisclosed", label: "Undisclosed" },
  ],
} as const

type DiscoveryOption<Field extends keyof typeof discoveryOptions> = typeof discoveryOptions[Field][number]["value"]

export type JobDiscovery = {
  kind: "jobs"
  source: DiscoveryOption<"source">
  category: DiscoveryOption<"category">
  location: DiscoveryOption<"location">
}

export type FundingDiscovery = {
  kind: "funding"
  period: DiscoveryOption<"period">
  stage: DiscoveryOption<"stage">
}

export type DiscoveryFilters = JobDiscovery | FundingDiscovery

export type DiscoveryResult = {
  id: string
  title: string
  url: string
  detail: string
  tags: string[]
}

export type DiscoveryResults = { items: DiscoveryResult[]; more: boolean; notice?: string }

export const discoveryPromptLimit = 500
export const discoveryDraftKey = "brick-discovery-draft"
export const discoveryExamples = [
  "Show YC engineering jobs open to candidates in India",
  "Find remote design jobs I can do from India",
  "Which startups raised a seed round last month?",
]

export function parseDiscoveryFilters(values: Pick<URLSearchParams, "get">): DiscoveryFilters | null {
  function read<Field extends keyof typeof discoveryOptions>(field: Field): DiscoveryOption<Field> | undefined {
    return discoveryOptions[field].find((option) => option.value === values.get(field))?.value
  }

  const kind = values.get("kind")
  if (kind === "jobs") {
    const [source, category, location] = [read("source"), read("category"), read("location")]
    return source && category && location ? { kind, source, category, location } : null
  }
  if (kind === "funding") {
    const [period, stage] = [read("period"), read("stage")]
    return period && stage ? { kind, period, stage } : null
  }
  return null
}
