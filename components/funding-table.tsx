"use client"

import { Badge } from "@/components/data-app-badge"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { SearchField } from "@teamofsilicons/silicon-ui/search-field"
import { FilterSelect } from "@/components/data-app-filter"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@teamofsilicons/silicon-ui/tabs"
import { useState, type ReactNode } from "react"

import { SortableTable, type TableColumn, type TableSort } from "@/components/sortable-table"
import type { FundingRound } from "@/lib/funding"

type FundingRow = Pick<FundingRound, "id" | "company" | "niche" | "stage" | "amount" | "source"> & {
  name: ReactNode
}

type FundingPeriod = { id: string; title: string; roundIds: string[] | null }

const multiplier = { "": 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 } as const
const alphabetical = new Intl.Collator("en-IN", { sensitivity: "base", numeric: true })

function displayedUsd(amount: string) {
  const match = /^\$([0-9]+(?:\.[0-9]+)?)([KMBT]?)$/.exec(amount.replaceAll(",", "").trim())
  return match ? Number(match[1]) * multiplier[match[2] as keyof typeof multiplier] : null
}

function stageTone(stage: string) {
  if (/\bseed\b/i.test(stage)) return "info"
  if (/\bseries\s+[a-z]\b/i.test(stage)) return "violet"
  return "neutral"
}

const columns: TableColumn<FundingRow>[] = [
  { key: "company", label: "Startup", width: "28%", sortValue: (round) => round.company, render: (round) => round.name },
  {
    key: "amount", label: "Raised", width: "18%", numeric: true, sortValue: (round) => displayedUsd(round.amount),
    render: (round) => (
      <a href={round.source} className="text-link" target="_blank" rel="noreferrer"
        aria-label={`${round.amount} · ${round.company} funding source (opens in a new tab)`}
        title="Open funding source">
        {round.amount}
      </a>
    ),
  },
  { key: "stage", label: "Stage", width: "18%", render: (round) => <Badge size="sm" tone={stageTone(round.stage)}>{round.stage}</Badge> },
  { key: "niche", label: "Niche", width: "36%", render: (round) => round.niche },
]

const all = "__all__"

export function FundingTable({ periods, rounds }: { periods: FundingPeriod[]; rounds: FundingRow[] }) {
  const [selectedPeriod, setSelectedPeriod] = useState(periods[0]?.id ?? "")
  const [sorts, setSorts] = useState<Partial<Record<string, TableSort | null>>>({})
  const [search, setSearch] = useState("")
  const [stage, setStage] = useState("")
  const [niche, setNiche] = useState("")

  const roundIds = periods.find((period) => period.id === selectedPeriod)?.roundIds
  const selectedIds = roundIds ? new Set(roundIds) : null
  const periodRounds = selectedIds ? rounds.filter((round) => selectedIds.has(round.id)) : rounds
  const stages = [...new Set(rounds.map((round) => round.stage))].sort(alphabetical.compare)
  const niches = [...new Set(rounds.map((round) => round.niche))].sort(alphabetical.compare)
  const query = search.trim().toLowerCase()
  const visibleRounds = periodRounds.filter((round) =>
    (!stage || round.stage === stage) &&
    (!niche || round.niche === niche) &&
    (!query || round.company.toLowerCase().includes(query) || round.niche.toLowerCase().includes(query)),
  )
  const hasFilters = Boolean(search || stage || niche)

  function resetFilters() {
    setSearch("")
    setStage("")
    setNiche("")
  }

  return (
    <Tabs className="results-panel" value={selectedPeriod} onValueChange={setSelectedPeriod}>
      <fieldset className="results-toolbar funding-toolbar">
        <legend className="sr-only">Funding controls</legend>
        <TabsList aria-label="Funding period">
          {periods.map(({ id, title }) => <TabsTrigger key={id} value={id}>{title}</TabsTrigger>)}
        </TabsList>
        {rounds.length > 0 && (
          <>
            <FilterSelect label="Stage" className="funding-filter" allValue={all} value={stage || all} onValueChange={(value) => setStage(value === all ? "" : value)}
              options={[{ value: all, label: "All stages" }, ...stages.map((value) => ({ value, label: value }))]} />
            <FilterSelect label="Niche" className="funding-filter" allValue={all} value={niche || all} onValueChange={(value) => setNiche(value === all ? "" : value)}
              options={[{ value: all, label: "All niches" }, ...niches.map((value) => ({ value, label: value }))]} />
            <Button type="button" variant="ghost" disabled={!hasFilters} onClick={resetFilters}>Reset filters</Button>
            <SearchField label="Search funding rounds" hideLabel placeholder="Search startup or niche" value={search} onValueChange={setSearch} />
          </>
        )}
      </fieldset>
      {periods.map(({ id, title }) => (
        <TabsContent key={id} value={id} forceMount hidden={id !== selectedPeriod} className="funding-period">
          {id === selectedPeriod && (periodRounds.length > 0 ? (
            <SortableTable rows={visibleRounds} columns={columns} rowId={(round) => round.id}
              label={`${title} funding rounds`} sort={sorts[id] ?? null}
              onSortChange={(sort) => setSorts((previous) => ({ ...previous, [id]: sort }))}
              empty={<EmptyState title="No rounds match your filters" description="Try another search or reset the filters above." />} />
          ) : (
            <EmptyState title="No funding rounds in this period" description="Choose another period or check back after the next import." />
          ))}
        </TabsContent>
      ))}
    </Tabs>
  )
}
