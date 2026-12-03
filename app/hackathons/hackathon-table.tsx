"use client"

import { Button } from "@teamofsilicons/silicon-ui/button"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { SearchField } from "@teamofsilicons/silicon-ui/search-field"
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Badge } from "@/components/data-app-badge"
import { FilterSelect } from "@/components/data-app-filter"
import { SortableTable, type TableColumn, type TableSort } from "@/components/sortable-table"
import { formatDate } from "@/lib/funding"
import directory from "./programs.json"

const { programs, source } = directory
type Program = (typeof programs)[number]
const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"]
const categories = [...new Set(programs.map((program) => program.category))]
const emptyCell = (
  <span className="relative text-muted-foreground">
    <span aria-hidden="true">—</span>
    <span className="sr-only">Not listed</span>
  </span>
)

function studyYears(program: Program) {
  return program.target_years.map((year) => year.replace(" Year", "")).join(", ")
}

function scrollPosition(viewport: HTMLElement) {
  const end = viewport.scrollWidth - viewport.clientWidth
  if (end <= 1) return "fits"
  if (viewport.scrollLeft <= 1) return "start"
  if (viewport.scrollLeft >= end - 1) return "end"
  return "middle"
}

const columns: TableColumn<Program>[] = [
  { key: "program", label: "Program", width: "var(--hackathon-program-width)", sortValue: (row) => row.name, render: (row) => (
    <strong className="font-medium">{row.source_link ? <a className="text-link" href={row.source_link}>{row.name}</a> : row.name}</strong>
  ) },
  { key: "company", label: "Company", width: "10rem", sortValue: (row) => row.company, render: (row) => row.company },
  { key: "years", label: "Study years", width: "9.5rem", sortValue: studyYears, render: studyYears },
  { key: "outcome", label: "Hiring opportunity", width: "23rem", render: (row) => row.hiring_outcome },
  { key: "timing", label: "Usual timing", width: "11rem", sortValue: (row) => row.quarter, render: (row) => row.quarter },
  { key: "category", label: "Category", width: "13.5rem", sortValue: (row) => row.category, render: (row) => (
    <Badge tone={row.category === "Open to All" ? "neutral" : "violet"}>{row.category}</Badge>
  ) },
  { key: "timeline", label: "Timeline", width: "20rem", render: (row) => row.timeline },
  { key: "eligibility", label: "Eligibility", width: "23rem", render: (row) => row.eligibility },
  { key: "link", label: "Program link", width: "8rem", render: (row) => row.source_link ? (
    <a className="text-link inline-flex items-center gap-1.5" href={row.source_link} aria-label={`Open program link for ${row.name}`}>
      Open <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  ) : emptyCell },
  { key: "link-note", label: "Link note", width: "16rem", render: (row) => row.source_link_note ?? emptyCell },
  { key: "tracker-status", label: "Tracker status", width: "10rem", render: (row) => row.source_status ? (
    <Badge status>{row.source_status}</Badge>
  ) : emptyCell },
  { key: "added", label: "Added to tracker", width: "14rem", render: (row) => row.source_added_at ?? emptyCell },
]

export function HackathonTable() {
  const [search, setSearch] = useState("")
  const [year, setYear] = useState("all")
  const [category, setCategory] = useState("all")
  const [sort, setSort] = useState<TableSort | null>(null)
  const [position, setPosition] = useState<ReturnType<typeof scrollPosition>>("start")
  const viewportRef = useRef<HTMLDivElement>(null)
  const hasFilters = Boolean(search || year !== "all" || category !== "all")
  const query = search.trim().toLowerCase()
  const rows = programs.filter((program) =>
    (year === "all" || program.target_years.some((target) => target.startsWith(year))) &&
    (category === "all" || program.category === category) &&
    (!query || [program.name, program.company, program.category, studyYears(program), program.quarter,
      program.eligibility, program.timeline, program.hiring_outcome, program.source_link_note]
      .some((value) => value?.toLowerCase().includes(query))),
  )
  const hasRows = rows.length > 0

  useEffect(() => {
    const viewport = viewportRef.current
    if (!hasRows || !viewport) return

    const observer = new ResizeObserver(() => setPosition(scrollPosition(viewport)))
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [hasRows])

  function scrollColumns(direction: -1 | 1) {
    const viewport = viewportRef.current
    if (viewport) viewport.scrollBy({ left: direction * viewport.clientWidth * 0.65 })
  }

  function resetFilters() {
    setSearch("")
    setYear("all")
    setCategory("all")
  }

  return (
    <section className="results-panel" aria-labelledby="hackathons-heading">
      <header className="results-toolbar">
        <h1 id="hackathons-heading" className="text-xl font-semibold">Hiring hackathons</h1>
        <p className="text-sm">Curated by <strong>{source.curator}</strong> (IIIT Allahabad • Incoming SWE @ Walmart).{" "}
          <a className="text-link" href="https://x.com/swarup__dev">Follow @swarup__dev on X</a>
        </p>
        <p className="text-sm text-muted-foreground">
          <a className="text-link" href={source.url}>Original tracker</a> · Snapshot from <time dateTime={source.retrieved_on}>{formatDate(source.retrieved_on)}</time>. Check program links for current dates.
        </p>
      </header>
      <fieldset className="results-toolbar">
        <legend className="sr-only">Filter hiring hackathons</legend>
        <div className="job-filter-controls">
          <SearchField label="Search" placeholder="Program or keyword" value={search} onValueChange={setSearch} />
          <FilterSelect className="job-filter-select" label="Study year" value={year} onValueChange={setYear}
            options={[{ value: "all", label: "All years" }, ...years.map((value) => ({ value, label: value }))]} />
          <FilterSelect className="job-filter-select" label="Category" value={category} onValueChange={setCategory}
            options={[{ value: "all", label: "All categories" }, ...categories.map((value) => ({ value, label: value }))]} />
          <Button variant="ghost" disabled={!hasFilters} onClick={resetFilters}>Reset filters</Button>
        </div>
        <p role="status" className="text-sm text-muted-foreground">Showing {rows.length} of {programs.length} programs</p>
      </fieldset>
      {hasRows ? (
        <div>
          <div className="hackathon-table-bar">
            <p id="hackathon-table-hint">Scroll sideways for timing, eligibility and program links.</p>
            <div className="hackathon-table-controls">
              <Button type="button" size="xs" variant="ghost" aria-label="Scroll to earlier columns" aria-controls="hackathon-listings"
                disabled={position === "start" || position === "fits"} onClick={() => scrollColumns(-1)}>
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button type="button" size="xs" variant="ghost" aria-label="Scroll to later columns" aria-controls="hackathon-listings"
                disabled={position === "end" || position === "fits"} onClick={() => scrollColumns(1)}>
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
          <div className="hackathon-table-scroll" id="hackathon-listings" ref={viewportRef} role="region" aria-label="Hackathon listings"
            aria-describedby="hackathon-table-hint" tabIndex={0} onScroll={(event) => setPosition(scrollPosition(event.currentTarget))}>
            <div className="hackathon-table">
              <SortableTable label="Hiring hackathon programs" rows={rows} columns={columns} rowId={(row) => row.name}
                sort={sort} onSortChange={setSort} />
            </div>
          </div>
          <p className="hackathon-table-note">Tracker status and date added come from the original tracker.</p>
        </div>
      ) : (
        <EmptyState title="No programs match" description="Try a different keyword or clear the filters."
          action={<Button variant="secondary" onClick={resetFilters}>Reset filters</Button>} />
      )}
    </section>
  )
}
