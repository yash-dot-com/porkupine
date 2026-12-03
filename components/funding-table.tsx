"use client"

import { Button } from "@teamofsilicons/silicon-ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@teamofsilicons/silicon-ui/dialog"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { SearchField } from "@teamofsilicons/silicon-ui/search-field"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@teamofsilicons/silicon-ui/tabs"
import { ArrowUpRight } from "lucide-react"
import { useState, type ReactNode } from "react"

import { Badge } from "@/components/data-app-badge"
import { FilterSelect } from "@/components/data-app-filter"
import { DirectoryTableScroll } from "@/components/directory-table-scroll"
import { SortableTable, type TableColumn, type TableSort } from "@/components/sortable-table"
import { formatDate, type Contact, type FundingRound } from "@/lib/funding"

type FundingRow = Pick<FundingRound, "id" | "company" | "city" | "niche" | "stage" | "amount" | "fundingMonth" | "date" | "source" | "focus" | "website"> & {
  name: ReactNode
  contact: Pick<Contact, "name" | "role" | "url" | "label"> | null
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

const emptyCell = (
  <span className="relative text-muted-foreground">
    <span aria-hidden="true">—</span>
    <span className="sr-only">Not listed</span>
  </span>
)

function FundingLink({ address, label, text }: { address?: string; label: string; text?: string }) {
  const url = address ? URL.parse(address) : null
  if (!url || (url.protocol !== "https:" && url.protocol !== "http:")) return emptyCell

  return (
    <a href={url.href} className="text-link" target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`}>
      {text || url.hostname.replace(/^www\./, "")}{" "}
      <ArrowUpRight size={14} aria-hidden="true" className="inline align-text-bottom" />
    </a>
  )
}

function CompanyFocus({ company, focus }: Pick<FundingRow, "company" | "focus">) {
  if (!focus) return emptyCell
  const previewLength = 180
  if (focus.length <= previewLength) return focus

  const wordEnd = focus.lastIndexOf(" ", previewLength)
  const preview = focus.slice(0, wordEnd > 0 ? wordEnd : previewLength)
  return (
    <>
      {preview}…{" "}
      <Dialog>
        <DialogTrigger asChild>
          <Button type="button" variant="link" size="sm" aria-label={`Read full company description for ${company}`}>Read more</Button>
        </DialogTrigger>
        <DialogContent title={`${company} · Company focus`}>
          <p className="whitespace-pre-line text-sm leading-relaxed">{focus}</p>
        </DialogContent>
      </Dialog>
    </>
  )
}

const announcedColumn: TableColumn<FundingRow> = {
  key: "announced", label: "Announced", width: "10rem",
  sortValue: (round) => round.date.length === 10 ? round.date : null,
  render: (round) => round.date.length === 10 ? <time dateTime={round.date}>{formatDate(round.date)}</time> : emptyCell,
}

const columns: TableColumn<FundingRow>[] = [
  { key: "company", label: "Startup", width: "var(--directory-first-column-width)", sortValue: (round) => round.company, render: (round) => round.name },
  {
    key: "amount", label: "Raised", width: "9rem", numeric: true, sortValue: (round) => displayedUsd(round.amount),
    render: (round) => (
      <a href={round.source} className="text-link" target="_blank" rel="noreferrer"
        aria-label={`${round.amount} · ${round.company} funding source (opens in a new tab)`}
        title="Open funding source">
        {round.amount}
      </a>
    ),
  },
  { key: "stage", label: "Stage", width: "10rem", sortValue: (round) => round.stage, render: (round) => <Badge size="sm" tone={stageTone(round.stage)}>{round.stage}</Badge> },
  { key: "month", label: "Funding month", width: "10.5rem", sortValue: (round) => round.fundingMonth,
    render: (round) => <time dateTime={round.fundingMonth}>{formatDate(round.fundingMonth)}</time> },
  { key: "niche", label: "Niche", width: "16rem", sortValue: (round) => round.niche, render: (round) => round.niche },
  { key: "location", label: "HQ location", width: "12rem", sortValue: (round) => round.city, render: (round) => round.city || emptyCell },
  { key: "website", label: "Website", width: "15rem", render: (round) => <FundingLink address={round.website} label={`${round.company} website`} /> },
  { key: "source", label: "Funding source", width: "13rem", render: (round) => <FundingLink address={round.source} label={`${round.company} funding source`} /> },
  { key: "contact-name", label: "Contact name", width: "14rem", sortValue: (round) => round.contact?.name, render: (round) => round.contact?.name || emptyCell },
  { key: "contact-role", label: "Contact role", width: "16rem", render: (round) => round.contact?.role || emptyCell },
  { key: "contact-link", label: "Contact link", width: "10rem", render: (round) => (
    <FundingLink address={round.contact?.url} label={`Contact link for ${round.contact?.name || round.company}`} text={round.contact?.label} />
  ) },
  { key: "focus", label: "Company focus", width: "44rem", render: (round) => <CompanyFocus company={round.company} focus={round.focus} /> },
]
const columnsWithAnnouncement = [...columns.slice(0, 4), announcedColumn, ...columns.slice(4)]

const all = "__all__"

export function FundingTable({ periods, rounds }: { periods: FundingPeriod[]; rounds: FundingRow[] }) {
  const [selectedPeriod, setSelectedPeriod] = useState(periods[0]?.id ?? "")
  const [sorts, setSorts] = useState<Partial<Record<string, TableSort | null>>>({})
  const [search, setSearch] = useState("")
  const [stage, setStage] = useState("")
  const [niche, setNiche] = useState("")

  const visibleColumns = rounds.some((round) => round.date.length === 10) ? columnsWithAnnouncement : columns
  const roundIds = periods.find((period) => period.id === selectedPeriod)?.roundIds
  const selectedIds = roundIds ? new Set(roundIds) : null
  const periodRounds = selectedIds ? rounds.filter((round) => selectedIds.has(round.id)) : rounds
  const stages = [...new Set(rounds.map((round) => round.stage))].sort(alphabetical.compare)
  const niches = [...new Set(rounds.map((round) => round.niche))].sort(alphabetical.compare)
  const query = search.trim().toLowerCase()
  const visibleRounds = periodRounds.filter((round) =>
    (!stage || round.stage === stage) &&
    (!niche || round.niche === niche) &&
    (!query || [round.company, round.niche, round.city, round.stage, round.focus, round.contact?.name, round.contact?.role]
      .some((value) => value?.toLowerCase().includes(query))),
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
            <SearchField label="Search funding rounds" hideLabel placeholder="Startup or keyword" value={search} onValueChange={setSearch} />
          </>
        )}
      </fieldset>
      {periods.map(({ id, title }) => (
        <TabsContent key={id} value={id} forceMount hidden={id !== selectedPeriod} className="funding-period">
          {id === selectedPeriod && (visibleRounds.length > 0 ? (
            <DirectoryTableScroll label="Funding listings" hint="Scroll sideways for locations, sources, contacts and company details.">
              <SortableTable rows={visibleRounds} columns={visibleColumns} rowId={(round) => round.id}
                label={`${title} funding rounds`} sort={sorts[id] ?? null}
                onSortChange={(sort) => setSorts((previous) => ({ ...previous, [id]: sort }))} />
            </DirectoryTableScroll>
          ) : periodRounds.length > 0 ? (
            <EmptyState title="No rounds match your filters" description="Try another search or reset the filters above."
              action={<Button variant="secondary" onClick={resetFilters}>Reset filters</Button>} />
          ) : (
            <EmptyState title="No funding rounds in this period" description="Choose another period or check back after the next import." />
          ))}
        </TabsContent>
      ))}
    </Tabs>
  )
}
