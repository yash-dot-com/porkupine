# Brick by Brick architecture

Start with the row for the task. Open the UI file for a layout change, the domain module for a rule change, or the adapter for a provider change. Use [README.md](README.md) for setup, [TODO.md](TODO.md) for implementation status, and [AGENTS.md](AGENTS.md) for engineering and commit rules.

## Find the code

| Change | Entry point | Where the behavior lives |
| --- | --- | --- |
| Landing hero, FAQ, feature cards, prices | [Landing page](app/page.tsx) | [Feature copy and destinations](app/landing-features.tsx), [SVG illustrations](app/landing-diagrams.tsx), [pricing display](app/landing-pricing.tsx), [responsive layout](app/landing.module.css). Billing enforcement is pending. |
| Sidebar, mobile menu, theme | [Root layout](app/layout.tsx) | [Navigation](components/navigation.tsx) owns destinations, Discover grouping and the workspace shell. [Theme provider](components/theme-provider.tsx) applies the color mode. |
| Shared UI appearance | [Data-App tokens and styles](styles/data-app.css) | Data-App Design System.html supplies the light and dark palette and component measurements. Reuse the existing Silicon UI controls, [Badge](components/data-app-badge.tsx) for tags and status, and [FilterSelect](components/data-app-filter.tsx) for data filters. Page structure and responsive layout live with the existing routes and [global styles](app/globals.css). |
| Table headers, sorting, responsive rows | [SortableTable](components/sortable-table.tsx) | [DirectoryTableScroll](components/directory-table-scroll.tsx) supplies sideways controls and a desktop pinned first column for Funding and Hackathons. [Global styles](app/globals.css) own sticky headers, responsive layout, and the Jobs scroll container. Each directory supplies columns and filters. |
| Funding directory | [Funding page](app/funding/page.tsx) → [FundingTable](components/funding-table.tsx) | The page projects public round, company and contact fields into separate columns. Funding month is always shown. An Announced column appears when the catalog includes a day-level date. [Funding types and periods](lib/funding.ts), [catalog read and refresh lock](lib/server/catalog.ts), [catalog assembly](lib/server/funding-sync.ts). Change Mindcase fields in the [source adapter](lib/server/mindcase-rounds.ts). |
| Startup jobs | [Jobs page](app/yc-jobs/page.tsx) → [YcJobList and JobList](components/yc-job-list.tsx) | The directory shows Role, Company, Location, Source, and Posted for every feed. [Directory fields, source labels, categories and filters](lib/yc-jobs.ts) and the [source registry and merge](lib/server/startup-jobs.ts) are shared across providers. |
| Hackathons | [Hackathons page](app/hackathons/page.tsx) → [HackathonTable](app/hackathons/hackathon-table.tsx) | [Bundled snapshot](app/hackathons/programs.json) contains programs, source URL, curator and retrieval date. The table owns attribution, filters, and the 12-column projection of each program. Tracker status and date added are metadata from the original tracker. |
| Plain-language search | [Discover page](app/discover/page.tsx) → [composer](components/discovery-composer.tsx) | [Discovery API](app/api/discovery/route.ts) uses POST for signed-in prompt interpretation and GET for validated filters. [Filter contract](lib/discovery.ts) and [query execution](lib/server/discovery.ts) cover jobs and funding. Typed commands support local navigation and AI search. The composer preserves a prompt through sign-in using session storage. |
| Career profile | [Profile form](components/profile-form.tsx) → [profile API](app/api/profile/route.ts) | [Client loading](hooks/use-profile.ts), [shared profile shape and limits](lib/profile.ts), [validation, projection and revision-checked saves](lib/server/profiles.ts). |
| Résumé upload and suggestions | [File selector](components/resume-file-selector.tsx) → [upload/download API](app/api/profile/resume/route.ts) | [Private blob lifecycle](lib/server/resumes.ts), [PDF extraction](lib/server/resume-pdf.ts), [preview API](app/api/profile/resume/preview/route.ts), [suggestions](lib/server/resume-suggestions.ts). The [comparison prototype](app/prototype/resume-compare/page.tsx) uses its own [comparison endpoint](app/api/profile/resume/compare/route.ts). |
| Startup matches and outreach | [Matches tabs](app/matches/page.tsx) → [startup matches UI](components/startup-matches.tsx) | [Matches API](app/api/matches/route.ts), [run orchestration](lib/server/matches.ts), [shortlisting and scoring](lib/server/ranking.ts), [outreach draft UI](components/outreach-draft.tsx). |
| Job matches | [Job matches UI](components/job-matches.tsx) → [job matches API](app/api/job-matches/route.ts) | [Job evidence, scoring and cache](lib/server/job-matches.ts) uses full postings from the job registry. Both matching paths use [career terms](lib/career-terms.ts) and the server-side [Decisions client](lib/server/decisions.ts). |
| Manual application tracker | [Tracker UI](app/tracker/job-tracker.tsx) → [applications API](app/api/applications/route.ts) | [Stages and record shape](lib/applications.ts). GET lists the current user’s applications. PUT creates or edits using a stable application ID and revision. Live signed-in verification is pending. |
| Sign-in and API access | [Sign-in page](app/sign-in/%5B%5B...sign-in%5D%5D/page.tsx) and [sign-up page](app/sign-up/%5B%5B...sign-up%5D%5D/page.tsx) use Clerk | [Session proxy](proxy.ts), [account registration and authorization](lib/server/auth.ts), [origin checks and private responses](lib/server/http.ts). The first verified Clerk session to use a private API registers the account in Neon. Private APIs use the mapped owner ID. |

## Bring in a new data source

A [SourceAdapter](lib/server/source-adapter.ts) is an async reader that accepts its domain’s input and returns normalized rows. A JSON API, an HTML page and a file can implement the same reader. A previously unseen format still needs a small decoder. Provider field names, authentication, pagination, upstream timeouts and format validation belong at that boundary. Filtering, deduplication, ranking and rendering operate on the normalized records.

| Destination | Adapter returns | Shared processing and failure behavior |
| --- | --- | --- |
| Jobs | `StartupJob & JobPosting & JobDirectoryFields` rows with a stable ID, posting URL, match title, separate role and company, optional location, and a posted timestamp in milliseconds or `null`. | [readStartupJobPostings](lib/server/startup-jobs.ts) runs readers concurrently, merges exact URL duplicates in source order, retains all source labels, fills missing company and other evidence, and sorts by date. Failed sources appear in `unavailable`. `readStartupJobs` provides the directory fields. `publicJob` supplies the core fields used by job matching. |
| Funding | `FundingRound` rows for the requested months, with stable round and company IDs, source and date precision. | [fetchFundingCatalog](lib/server/funding-sync.ts) preserves known dates and sources, deduplicates by round ID, sorts, enriches favicons, archives older rounds and computes a revision. If a reader throws, the stored catalog remains available. |
| Hackathons | A bundled snapshot with `source` metadata and `programs`. | This directory currently reads one file directly. Update that snapshot for a refresh. When a second format arrives, normalize it to the same program fields before the table and carry its attribution alongside its records. |

### Add a job board

1. Add the source key and label to [jobSources](lib/yc-jobs.ts). This supplies the Jobs and Discovery selectors and the API’s allowed sources.
2. Implement a server reader and register it under that key in [jobAdapters](lib/server/startup-jobs.ts). TypeScript checks that every public source key has a reader. Set a cache lifetime appropriate to the source. The current [HN reader](lib/server/yc-jobs.ts) and [portfolio readers](lib/server/a16z-jobs.ts) each cache results for 30 minutes.
3. If the source links to Ashby, Greenhouse or Lever, reuse [the employer posting readers and employerJobFields](lib/server/yc-job-sources.ts). For a new ATS format, add its decoder there. A board’s provenance and its underlying ATS are separate. [Location evidence and text cleanup](lib/server/yc-job-location.ts) are shared.
4. Put the provider's role and employer in separate fields. For a headline-only source, keep the headline when it does not identify a role clearly. Use `null` for an unknown company or posted date and omit unknown location. The registry supplies the source column from the registered board and retains multiple sources for duplicate postings.
5. Check one valid row, an empty response, a malformed feed, and a posting also listed by another source. Confirm its provenance and India eligibility reach the filters, a failed feed leaves other sources visible, and the public projection omits the full description.

### Add a funding feed

1. Follow [readMindcaseRounds](lib/server/mindcase-rounds.ts) for the adapter signature. Its [Mindcase client](lib/server/mindcase.mjs) owns transport. Company/founder joins and exclusions for closed companies belong to that provider.
2. Register the reader in [fundingAdapters](lib/server/funding-sync.ts). Choose IDs deliberately. Equal round IDs coalesce and the later adapter wins. Namespace unrelated provider IDs and explicitly reconcile known duplicates before enabling an overlapping feed. Historical Mindcase IDs are used by existing catalogs and matches.
3. Compare fixtures for a repeated round, a historical exact date, an older archived round, an empty feed and a provider error. Check the resulting revision. [The cron handler](app/api/cron/funding/route.ts) refreshes the catalog and cleans expired résumé uploads on the [Vercel schedule](vercel.json).

## Runtime and storage boundaries

- **Public reads.** Funding reads the last published Postgres snapshot. Job directories read cached providers on demand. Hackathons ship with the application. These three lifecycles determine where to look when listings are stale.
- **Private reads and writes.** API handlers derive the user ID from the server session. Profile revisions, tracker revisions and match run IDs protect different workflows from concurrent updates. Keep provider credentials and original résumé text on the server.
- **Persistence.** [Database schema](db/schema.sql) owns `accounts`, `funding_catalog`, `profiles`, `resume_objects`, `match_runs`, `job_match_scores` and `applications`. [Database access](lib/server/db.ts) and the [migration script](scripts/migrate.mjs) use the configured Neon database. PDF bytes live in private Vercel Blob. Postgres stores ownership, expiry and extracted text.
- **Planned work.** Gmail, kanban, paywalls, GitHub import, LaTeX tailoring and ChatGPT account access are tracked in [TODO.md](TODO.md). Current model calls use the server’s OpenAI API credentials.

## Keep the map useful

When a change moves an entry point, adds a source, changes storage, or changes a failure policy, update its row in the same commit. Keep operational setup in the README and work status in the task list. For a local edit, start with one row and follow its named function or import only as far as the change requires.
