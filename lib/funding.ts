export type Contact = {
  name: string
  role: string
  url: string
  label: string
  email?: string
}

export type FundingRound = {
  id: string
  companyId: string
  company: string
  initials: string
  tone: "blue" | "green" | "violet" | "gold"
  city: string
  niche: string
  stage: string
  amount: string
  fundingMonth: string
  date: string
  source: string
  website?: string
  favicon?: string | null
  focus: string
  contact: Contact | null
}

export type FundingCatalog = {
  revision: string
  importedAt: string
  rounds: FundingRound[]
  archivedRounds?: FundingRound[]
}

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
})
const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short", year: "numeric", timeZone: "UTC",
})
const indianDay = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric", month: "numeric", year: "numeric", timeZone: "Asia/Kolkata",
})

export function indiaDate(now = new Date()) {
  return indianDay.format(now)
}

export function formatDate(date: string | Date) {
  if (typeof date === "string" && date.length === 7) return monthFormat.format(new Date(date + "-01"))
  return dayFormat.format(new Date(date))
}

export function fundingPeriods(data: FundingRound[] = [], asOf = indiaDate()) {
  const end = new Date(asOf)
  const year = end.getUTCFullYear()
  const month = end.getUTCMonth()
  const monthStart = new Date(Date.UTC(year, month, 1))
  const previousStart = new Date(Date.UTC(year, month - 1, 1))
  const previousEnd = new Date(Date.UTC(year, month, 0))
  const thisMonth = monthStart.toISOString().slice(0, 7)
  const lastMonth = previousStart.toISOString().slice(0, 7)
  const sorted = [...data].sort((a, b) => b.date.localeCompare(a.date))
  const labels = (start: Date, finish: Date) =>
    start.getTime() === finish.getTime() ? formatDate(start) : formatDate(start) + " – " + formatDate(finish)

  return [
    { title: "This month", label: labels(monthStart, end), rounds: sorted.filter((round) => round.fundingMonth === thisMonth) },
    { title: "Previous month", label: labels(previousStart, previousEnd), rounds: sorted.filter((round) => round.fundingMonth === lastMonth) },
  ]
}
