import { createHash } from "node:crypto"

import { indiaDate, type FundingCatalog, type FundingRound } from "../funding"
import { addFavicons } from "./favicons"
import { readMindcaseRounds } from "./mindcase-rounds"
import type { SourceAdapter } from "./source-adapter"

const fundingAdapters: SourceAdapter<FundingRound, readonly string[]>[] = [readMindcaseRounds]

export async function fetchFundingCatalog(previous: FundingCatalog | null, now = new Date()): Promise<FundingCatalog> {
  const today = indiaDate(now)
  const monthStart = new Date(today.slice(0, 7) + "-01")
  const lastMonth = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() - 1, 1)).toISOString().slice(0, 7)
  const months = [today.slice(0, 7), lastMonth]
  const batches = await Promise.all(fundingAdapters.map((read) => read(months)))
  const known = new Map(previous?.rounds.filter((row) => row.date.length === 10).map((row) => [row.id, row]))
  const roundsById = new Map<string, FundingRound>()
  for (const round of batches.flat()) {
    const stored = known.get(round.id)
    roundsById.set(round.id, stored ? { ...round, date: stored.date, source: stored.source } : round)
  }

  const ordered = [...roundsById.values()].sort((a, b) => b.fundingMonth.localeCompare(a.fundingMonth) || a.id.localeCompare(b.id))
  const rounds = await addFavicons(ordered, previous?.rounds)
  const archivedRounds = new Map<string, FundingRound>()
  for (const round of [...(previous?.archivedRounds ?? []), ...(previous?.rounds ?? [])]) {
    if (round.fundingMonth < lastMonth && !roundsById.has(round.id)) archivedRounds.set(round.id, round)
  }
  return {
    rounds,
    archivedRounds: [...archivedRounds.values()],
    importedAt: now.toISOString(),
    // Website links and icons are presentation metadata. A URL update can reuse the same match results.
    revision: createHash("sha256").update(JSON.stringify(ordered, (key, value) => key === "website" ? undefined : value)).digest("hex"),
  }
}
