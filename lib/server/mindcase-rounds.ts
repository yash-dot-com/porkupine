import { createHash } from "node:crypto"

import { type Contact, type FundingRound } from "../funding"
import type { SourceAdapter } from "./source-adapter"
import { runMindcase } from "./mindcase.mjs"

const fundingSource = "https://api.mindcase.co/v1/data/india-funding/rounds"
const monthlyLimit = 35
const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/
const tones = ["blue", "green", "violet", "gold"] as const

function objectRows(values: unknown[]): Record<string, unknown>[] {
  return values.filter((value): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value))
}

function field(value: unknown, limit = 160): string {
  return typeof value === "string" ? value.trim().slice(0, limit) : ""
}

function webUrl(value: unknown): string {
  const address = field(value, 1500)
  if (!address) return ""
  try {
    const url = new URL(address.includes("://") ? address : "https://" + address)
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password && url.hostname.includes(".")
      ? url.toString() : ""
  } catch {
    return ""
  }
}

export const readMindcaseRounds: SourceAdapter<FundingRound, readonly string[]> = async (months) => {
  const results = await Promise.all(months.map((month) =>
    runMindcase("india-funding/rounds", { fromDate: month, toDate: month, maxResults: monthlyLimit }),
  ))
  const raw = objectRows(results.flat()).filter((row) =>
    field(row.companyId) && field(row.roundId) && field(row.company) && monthPattern.test(field(row.date)) && months.includes(field(row.date)),
  )
  if (results.some((rows) => rows.length) && !raw.length) throw new Error("Mindcase returned unrecognized funding records.")

  const ids = [...new Set(raw.map((row) => field(row.companyId)))]
  const batches = Array.from({ length: Math.ceil(ids.length / 30) }, (_, index) => ids.slice(index * 30, index * 30 + 30))
  const joined = await Promise.all(batches.map(async (companyIds) => {
    const [companies, founders] = await Promise.all([
      runMindcase("india-funding/companies", { companyIds, maxResults: companyIds.length }),
      runMindcase("india-funding/founders", { companyIds, stillAtCompany: "yes", maxResults: companyIds.length * 3 }),
    ])
    return { companies: objectRows(companies), founders: objectRows(founders) }
  }))
  const companies = new Map(joined.flatMap(({ companies }) => companies).map((row) => [field(row.companyId), row]))
  const founders = new Map<string, Contact>()
  for (const row of joined.flatMap(({ founders }) => founders)) {
    const id = field(row.companyId)
    const name = field(row.founder)
    const url = webUrl(row.linkedinUrl)
    if (row.stillAtCompany === true && name && url && !founders.has(id)) {
      founders.set(id, { name, url, role: field(row.titleAtCompany) || "Founder", label: "LinkedIn" })
    }
  }
  const rounds: FundingRound[] = []
  for (const row of raw) {
    const id = field(row.roundId)
    const companyId = field(row.companyId)
    const details = companies.get(companyId)
    if (["acquired", "shut_down"].includes(field(details?.status))) continue
    const company = field(row.company)
    const fundingMonth = field(row.date)
    const website = webUrl(details?.website)
    const toneIndex = createHash("sha256").update(companyId).digest()[0] % tones.length
    const amountUsd = row.amountUsd
    rounds.push({
      id, companyId, company, fundingMonth, date: fundingMonth,
      initials: company.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").padEnd(2, company[1] ?? " ").toUpperCase(),
      tone: tones[toneIndex], city: field(details?.hqCountry),
      niche: field(details?.subSector) || field(details?.sector) || field(row.sector) || "Unclassified",
      stage: field(row.stage) || "Undisclosed",
      amount: typeof amountUsd === "number" && Number.isFinite(amountUsd)
        ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(amountUsd)
        : "Undisclosed",
      source: fundingSource,
      website: website || undefined,
      focus: field(details?.description, 1600),
      contact: founders.get(companyId) ?? (website ? { name: company, role: "Company", url: website, label: "Website" } : null),
    })
  }
  return rounds
}
