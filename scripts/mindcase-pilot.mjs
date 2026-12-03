import { runMindcase } from "../lib/server/mindcase.mjs"

const maxRounds = 10

async function main() {
  const month = process.argv[2]
  if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Use YYYY-MM for the optional funding month.")
  const rounds = await runMindcase("india-funding/rounds", { maxResults: maxRounds, ...(month && { fromDate: month, toDate: month }) })
  const companyIds = [...new Set(rounds.map(({ companyId }) => companyId).filter(Boolean))]
  if (!companyIds.length) {
    console.log("No company IDs returned for the requested rounds.")
    return
  }
  const [companies, founders] = await Promise.all([
    runMindcase("india-funding/companies", { companyIds, maxResults: companyIds.length }),
    runMindcase("india-funding/founders", { companyIds, stillAtCompany: "yes", maxResults: companyIds.length * 3 }),
  ])
  const details = new Map(companies.map((company) => [company.companyId, company]))
  const contacts = new Map()
  for (const founder of founders) {
    if (founder.stillAtCompany && founder.linkedinUrl && !contacts.has(founder.companyId)) {
      contacts.set(founder.companyId, founder)
    }
  }
  console.table(rounds.map((round) => ({
    company: round.company,
    month: round.date,
    stage: round.stage,
    amountUsd: round.amountUsd ?? "Undisclosed",
    website: details.get(round.companyId)?.website ?? "—",
    founder: contacts.get(round.companyId)?.founder ?? "—",
    linkedin: contacts.get(round.companyId)?.linkedinUrl ?? "—",
  })))
  console.log("Verified founder profiles for " + contacts.size + " of " + companyIds.length + " companies in this capped sample.")
  console.log("Check dated announcements and careers pages separately to verify weekly placement and live openings.")
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
