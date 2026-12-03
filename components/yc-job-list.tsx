"use client"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Badge } from "@/components/data-app-badge"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { Checkbox } from "@teamofsilicons/silicon-ui/checkbox"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { FilterSelect } from "@/components/data-app-filter"
import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { useState, type ReactNode } from "react"

import { SortableTable, type TableColumn, type TableSort } from "@/components/sortable-table"
import { useProfile } from "@/hooks/use-profile"
import { formatDate, indiaDate } from "@/lib/funding"
import { targetRoles } from "@/lib/profile"
import { jobCategories, jobCategory, jobSourceOptions, jobSources, matchingJobRoles, passesJobFilters, type JobDirectoryFields, type JobFilters, type JobScores, type JobSource, type SourcedJob } from "@/lib/yc-jobs"

type JobListProps = { jobs: (SourcedJob & Partial<JobDirectoryFields>)[]; unavailable: JobSource[] }

const sourceItems = [
  { value: "all", label: "All sources" },
  ...jobSourceOptions,
]

const categoryItems = [{ value: "all", label: "All categories" }, ...jobCategories]
type CategoryFilter = "all" | ReturnType<typeof jobCategory>

type JobResult = {
  id: string
  title: string
  role: ReactNode
  company?: string | null
  location?: string
  locationBadge: ReactNode
  sources: string
  badges: ReactNode
  roleMatches: ReactNode
  postedAt: number | null
  posted: ReactNode
}

const columns: TableColumn<JobResult>[] = [
  { key: "role", label: "Role", width: "37%", sortValue: (row) => row.title, render: (row) => <div className="job-cell">{row.role}{row.roleMatches}</div> },
  { key: "company", label: "Company", width: "15%", sortValue: (row) => row.company, render: (row) => (
    <span className="wrap-anywhere text-muted-foreground">{row.company ?? "—"}</span>
  ) },
  { key: "location", label: "Location", width: "auto", sortValue: (row) => row.location, render: (row) => (
    <div className="job-cell wrap-anywhere text-muted-foreground">
      {row.location ?? (row.locationBadge ? null : "—")}
      {row.locationBadge && <div>{row.locationBadge}</div>}
    </div>
  ) },
  { key: "source", label: "Source", width: "8rem", sortValue: (row) => row.sources, render: (row) => (
    <span className="text-muted-foreground">{row.sources}</span>
  ) },
  { key: "posted", label: "Posted", width: "7rem", numeric: true, sortValue: (row) => row.postedAt, render: (row) => row.posted ?? "—" },
]

export function YcJobList(props: JobListProps) {
  const { profile, loading, signedOut, loadError } = useProfile()
  const roles = targetRoles(profile?.role ?? "")
  const profileNotice = !loading && !roles.length && (
    <p className="text-sm text-muted-foreground">
      {loadError ? "Profile roles are temporarily unavailable."
        : signedOut ? <Link href="/sign-in" className="text-link">Sign in to match your roles</Link>
        : <Link href="/profile" className="text-link">Add target roles to your profile</Link>}
    </p>
  )

  return <JobList {...props} roles={roles} profileNotice={profileNotice} />
}

type JobScoring = { scores: JobScores; pending: boolean; error: string; onScore: (filters: JobFilters) => void }

export function JobList({ jobs, unavailable, roles, profileNotice, scoring }: JobListProps & {
  roles: string[]
  profileNotice?: ReactNode
  scoring?: JobScoring
}) {
  const [indiaOnly, setIndiaOnly] = useState(false)
  const [rolesOnly, setRolesOnly] = useState(false)
  const [source, setSource] = useState<JobFilters["source"]>("all")
  const [category, setCategory] = useState<CategoryFilter>("all")
  const [sort, setSort] = useState<TableSort | null>(null)
  const hasChanges = source !== "all" || category !== "all" || indiaOnly || rolesOnly || sort !== null
  const filterByRoles = Boolean(scoring) || rolesOnly
  const filters = { source, indiaOnly }
  const visibleJobs = jobs.flatMap((job) => {
    if (!passesJobFilters(job, filters)) return []
    if (!scoring && category !== "all" && jobCategory(job.matchTitle) !== category) return []
    const matches = matchingJobRoles(job.matchTitle, roles)
    return filterByRoles && !matches.length ? [] : [{ job, matches }]
  })
  if (scoring) {
    visibleJobs.sort((a, b) => (scoring.scores[b.job.id] ?? -1) - (scoring.scores[a.job.id] ?? -1))
  }
  const canScore = scoring && visibleJobs.some(({ job }) => !Object.hasOwn(scoring.scores, job.id))

  const rows: JobResult[] = visibleJobs.map(({ job, matches }) => {
    const date = job.postedAt === null ? null : indiaDate(new Date(job.postedAt))
    const score = scoring?.scores[job.id]
    const title = scoring ? job.title : job.role ?? job.title
    const role = (
      <p className="job-list-title wrap-anywhere">
        <a href={job.url} target="_blank" rel="noreferrer">
          {title}{" "}
          <ArrowUpRight aria-hidden="true" className="inline size-3.5 align-[-0.125em]" />
          <span className="sr-only">{!scoring && job.company ? ` at ${job.company}` : ""} (opens in a new tab)</span>
        </a>
      </p>
    )
    const roleMatches = matches.length > 0 && (
      <p className="text-sm text-muted-foreground">Matches {matches.join(", ")}</p>
    )
    const locationBadge = job.indiaEligibility && (
      <Badge tone="info" size="sm">{job.indiaEligibility === "india" ? "India" : "Remote from India"}</Badge>
    )
    const badges = scoring && (
      <div className="flex min-w-0 flex-wrap gap-1.5">
        {job.sources.map((item) => <Badge key={item} size="sm">{jobSources[item]}</Badge>)}
        {locationBadge}
        {typeof score === "number" && <Badge tone="info" size="sm">{score.toFixed(1)} / 3 fit</Badge>}
        {score === null && <Badge tone="warning" size="sm">Score unavailable</Badge>}
      </div>
    )
    const posted = date && <time dateTime={date} className="job-list-date">{formatDate(date)}</time>

    return {
      id: job.id, title, role, company: job.company, location: job.location, locationBadge,
      sources: job.sources.map((item) => jobSources[item]).join(", "), badges, roleMatches,
      postedAt: job.postedAt, posted,
    }
  })

  function resetFilters() {
    setSource("all")
    setCategory("all")
    setIndiaOnly(false)
    setRolesOnly(false)
    setSort(null)
  }

  const toolbar = (
    <fieldset className={scoring ? "filter-panel" : "results-toolbar"}>
      <legend className="sr-only">Filter startup jobs</legend>
      <div className="job-filter-controls">
        <FilterSelect className="job-filter-select" label="Source" options={sourceItems} value={source}
          onValueChange={(value) => setSource(value as JobFilters["source"])} />
        {!scoring && <FilterSelect className="job-filter-select" label="Category" options={categoryItems} value={category}
          onValueChange={(value) => setCategory(value as CategoryFilter)} />}
        <div className="job-filter-toggle">
          <Checkbox label="India or remote from India" checked={indiaOnly} onCheckedChange={(value) => setIndiaOnly(value === true)} />
        </div>
        {!scoring && (
          <div className="job-filter-toggle">
            <Checkbox label="Match my profile roles" checked={rolesOnly} disabled={!roles.length}
              onCheckedChange={(value) => setRolesOnly(value === true)} />
          </div>
        )}
        {!scoring && <Button type="button" variant="ghost" disabled={!hasChanges} onClick={resetFilters}>Reset</Button>}
        {scoring && (canScore || scoring.pending) && (
          <Button type="button" onClick={() => scoring.onScore(filters)} disabled={scoring.pending} loading={scoring.pending}>
            Score job matches
          </Button>
        )}
      </div>
      {!scoring && (
        <div className="job-filter-summary">
          <p role="status" className="text-sm text-muted-foreground">
            Showing {rows.length} of {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
          </p>
          {profileNotice}
        </div>
      )}
    </fieldset>
  )

  const notices = (
    <>
      {scoring?.error && (
        <Alert tone="danger" title="Couldn’t score these jobs">
          {scoring.error} Your existing results are still available. Use Score job matches to try again.
        </Alert>
      )}
      {unavailable.length > 0 && (
        <Alert role="status" tone="warning" title="Some job feeds are unavailable">
          {unavailable.map((item) => jobSources[item]).join(", ")}. Clear the source filter to see other listings or refresh the page to retry.
        </Alert>
      )}
      {scoring && profileNotice}
    </>
  )

  const sourceUnavailable = unavailable.length === Object.keys(jobSources).length || unavailable.some((item) => item === source)
  const empty = (
    <EmptyState className={scoring ? "workspace-center" : undefined} title={sourceUnavailable ? "Selected feed is unavailable" : "No jobs match"}
      description={sourceUnavailable ? "Reset the filters to see other sources, or refresh to try again."
        : category !== "all" ? "Try another category or reset the filters."
        : indiaOnly && filterByRoles ? "No jobs matching your roles have confirmed India eligibility. Widen the filters or update your profile roles."
        : indiaOnly ? "No current listings confirm that candidates in India can apply. Change the source or turn off the India filter to see more."
        : filterByRoles ? "No current listings match your target roles. You can update your profile roles."
          : "Try another source or check back after the board updates."} />
  )

  if (!scoring) {
    return (
      <div className="section-stack">
        {notices}
        <section className="results-panel" aria-label="Startup job results">
          {toolbar}
          <div>
            <p className="job-table-scroll-hint">Scroll sideways to see all columns.</p>
            <div className="job-table-scroll" role="region" aria-label="Job listings" tabIndex={0}>
              <div className="job-table">
                <SortableTable rows={rows} columns={columns} rowId={(row) => row.id} label="Startup job posts"
                  sort={sort} onSortChange={setSort} empty={empty} />
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="section-stack workspace-fill">
      {toolbar}
      {notices}
      {rows.length > 0 ? (
        <ul aria-label="Startup job posts" className="job-list">
          {rows.map(({ id, role, location, badges, roleMatches, posted }) => (
            <li key={id} className="job-list-row">
              <div className="job-cell min-w-0">
                {role}
                <div className="job-list-meta">{location}{badges}</div>
                {roleMatches}
              </div>
              {posted}
            </li>
          ))}
        </ul>
      ) : sourceUnavailable ? null : empty}
    </div>
  )
}
