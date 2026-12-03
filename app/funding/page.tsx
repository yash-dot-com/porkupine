import type { Metadata } from "next"

import { FundingTable } from "@/components/funding-table"
import { StartupName } from "@/components/startup-name"
import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { fundingPeriods, indiaDate } from "@/lib/funding"
import { readCatalog } from "@/lib/server/catalog"
import { databaseConfigured } from "@/lib/server/db"

export const metadata: Metadata = { title: "Funding feed" }

export const dynamic = "force-dynamic"

export default async function FundingPage() {
  const configured = databaseConfigured()
  let catalog = null
  let failed = false
  if (configured) {
    try {
      catalog = await readCatalog()
    } catch {
      failed = true
    }
  }
  const data = catalog?.rounds ?? []
  const importDate = catalog ? indiaDate(new Date(catalog.importedAt)) : null
  const periods = fundingPeriods(data, importDate ?? undefined).map(({ rounds, title }) => ({
    title,
    id: title.toLowerCase().replaceAll(" ", "-"),
    roundIds: rounds.map((round) => round.id),
  }))
  const rounds = [...data, ...(catalog?.archivedRounds ?? [])]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((round) => {
      const { id, company, city, niche, stage, amount, fundingMonth, date, source, focus } = round
      const contact = round.contact?.label === "Website" ? null : round.contact
      return {
        id, company, city, niche, stage, amount, fundingMonth, date, source, focus,
        website: round.website || (round.contact?.label === "Website" ? round.contact.url : undefined),
        contact: contact && { name: contact.name, role: contact.role, url: contact.url, label: contact.label },
        name: <StartupName round={round} />,
      }
    })

  return (
    <div className="funding-main workspace-page">
      <h1 className="sr-only">Funding feed</h1>
      {!catalog && (
        <Alert title="Funding feed status" tone={failed ? "warning" : "info"} role="status">
          {failed ? "The funding feed couldn’t load. Refresh this page to try again."
            : configured ? "The first funding import is pending. You can browse Jobs in the meantime."
              : "Funding data is unavailable. You can still browse Jobs."}
        </Alert>
      )}
      <FundingTable periods={[...periods, { id: "all-time", title: "All time", roundIds: null }]} rounds={rounds} />
    </div>
  )
}
