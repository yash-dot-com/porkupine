"use client"

import { Button } from "@teamofsilicons/silicon-ui/button"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { SearchField } from "@teamofsilicons/silicon-ui/search-field"
import { FilterSelect } from "@/components/data-app-filter"
import { useState } from "react"

import { SortableTable, type TableColumn } from "@/components/sortable-table"
import { formatDate } from "@/lib/funding"
import directory from "./programs.json"

const { programs, source } = directory
type Program = (typeof programs)[number]
const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"]
const categories = [...new Set(programs.map((program) => program.category))]

const columns: TableColumn<Program>[] = [
  { key: "program", label: "Program", width: "31%", sortValue: (row) => row.name, render: (row) => (
    <div className="job-cell">
      <strong>{row.source_link ? <a className="text-link" href={row.source_link}>{row.name}</a> : row.name}</strong>
      <span className="text-muted-foreground">{row.company}</span>
      <details>
        <summary aria-label={`Details for ${row.name}`}>Details</summary>
        <dl className="grid gap-2">
          <div><dt className="font-medium">Eligibility</dt><dd>{row.category} · {row.eligibility}</dd></div>
          <div><dt className="font-medium">Timeline</dt><dd>{row.timeline}</dd></div>
          {row.source_link_note && <div><dt className="font-medium">Program link</dt><dd>{row.source_link_note}</dd></div>}
        </dl>
      </details>
    </div>
  ) },
  { key: "years", label: "Study year", width: "18%", render: (row) => row.target_years.map((year) => year.replace(" Year", "")).join(", ") },
  { key: "timing", label: "Usual timing", width: "18%", sortValue: (row) => row.quarter, render: (row) => row.quarter },
  { key: "outcome", label: "Hiring opportunity", width: "33%", render: (row) => row.hiring_outcome },
]

export function HackathonTable() {
  const [search, setSearch] = useState("")
  const [year, setYear] = useState("all")
  const [category, setCategory] = useState("all")
  const query = search.trim().toLowerCase()
  const rows = programs.filter((program) =>
    (year === "all" || program.target_years.some((target) => target.startsWith(year))) &&
    (category === "all" || program.category === category) &&
    (program.name.toLowerCase().includes(query) || program.company.toLowerCase().includes(query)),
  )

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
          <SearchField label="Search" placeholder="Program or company" value={search} onValueChange={setSearch} />
          <FilterSelect className="job-filter-select" label="Study year" value={year} onValueChange={setYear}
            options={[{ value: "all", label: "All years" }, ...years.map((value) => ({ value, label: value }))]} />
          <FilterSelect className="job-filter-select" label="Category" value={category} onValueChange={setCategory}
            options={[{ value: "all", label: "All categories" }, ...categories.map((value) => ({ value, label: value }))]} />
          <Button variant="ghost" disabled={!search && year === "all" && category === "all"} onClick={() => {
            setSearch("")
            setYear("all")
            setCategory("all")
          }}>Reset filters</Button>
        </div>
        <p role="status" className="text-sm text-muted-foreground">Showing {rows.length} of {programs.length} programs</p>
      </fieldset>
      <SortableTable label="Hiring hackathon programs" rows={rows} columns={columns} rowId={(row) => row.name}
        empty={<EmptyState title="No programs match" description="Try another company or reset the filters." />} />
    </section>
  )
}
