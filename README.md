# Brick by Brick

Brick by Brick is a full-stack Next.js app for exploring recent Indian startup funding and matching companies to your career experience. The funding feed reads a persisted Mindcase import. GPT-6 Luna Decisions ranks companies using profile details and text extracted from PDF résumés.

For feature ownership, data flows, and how to register a source, see the [architecture map](ARCHITECTURE.md).

## Configure

Use Node.js 24. Install the dependencies with `npm ci`. The server reads the variables in [.env.example](.env.example) from `.env.local` for development or from the Vercel project for deployment.

| Variable | Where it comes from |
| --- | --- |
| `DATABASE_URL` | Neon Postgres from [Vercel Marketplace](https://vercel.com/marketplace/neon). The app also accepts `POSTGRES_URL`. |
| `NEON_AUTH_BASE_URL` | Auth URL for the same Neon branch. Enable managed Neon Auth and allow the app's origin. Enable email/password sign-in and verification in the Neon Auth settings. |
| `NEON_AUTH_COOKIE_SECRET` | An app-specific secret of at least 32 characters. Generate it with `openssl rand -base64 32`. |
| `BLOB_READ_WRITE_TOKEN` | A token from a [private Vercel Blob store](https://vercel.com/docs/vercel-blob/private-storage). |
| `FIRECRAWL_API_KEY` | Optional server key for the [Firecrawl Parse](https://docs.firecrawl.dev/api-reference/endpoint/parse) comparison. Set it in `.env.local` for the evaluation. |
| `MINDCASE_API_KEY` | Mindcase console key for live funding, company, and founder data. |
| `OPENAI_API_KEY` | OpenAI project key with access to [Decisions](https://developers.openai.com/api/docs/guides/decisions). |
| `CRON_SECRET` | A separate random secret for the Vercel Cron request. |

Store credentials in Vercel environment variables or git-ignored `.env.local`. Set the same allowed login origins in Neon Auth, including `http://localhost:3000` for local development.

## Start the app

```sh
npm run db:migrate
npm run dev
```

The local dev server uses Google DNS over HTTPS as a fallback if system DNS fails to resolve the configured Neon Auth or database endpoints.

Open [http://localhost:3000](http://localhost:3000). Trigger the first import locally after applying the schema and loading the credentials. The header must use the same value configured for the app's `CRON_SECRET`.

```sh
curl --fail-with-body -H "Authorization: Bearer ${CRON_SECRET}" http://localhost:3000/api/cron/funding
```

On Vercel, the production deployment runs the protected import daily at 07:45 India time. Apply the database schema to the branch used by each deployment before its first import.

## Data and matching

- The import reads up to 35 rounds per month for the current and previous Indian calendar months, then joins company details and current founders. The two monthly tables reflect the last successful import. Month-only records appear with month precision.
- Neon Auth protects profiles, match requests, and access to private PDFs. Profiles support up to five target roles. Fill from résumé uses UnPDF to extract selectable text on the server, suggests roles, skills, and experience for review, and reuses saved text for an attached résumé.
- The [résumé parser comparison](http://localhost:3000/prototype/resume-compare) shows captured results from a synthetic text PDF and a scan. Signed-in users can compare their own PDFs up to 4 MB and 20 pages. **Run UnPDF** uses local extraction. **Compare both** also sends the PDF to Firecrawl Parse and requests zero data retention. Test files and outputs are not attached to the profile.
- Opening My matches reads the saved results. Selecting Find matches compares career terms against startup niches and descriptions, treating common abbreviations and their expanded forms as one concept. It shortlists up to 12 companies using explicit skills, niche overlap, and each startup's strongest target-role fit. The app strips recognizable contact details before sending career evidence to GPT-6 Luna Decisions and submits only companies without a saved score for the same evidence. A shortlist with no overlap makes no model request. Saved scores can be reused across catalog updates when the company description and career evidence are the same. Scores describe company fit for exploration. Check hiring status separately.
- Job matches filters the cached YC, a16z, and a16z Frontier feeds by target role, source, and India eligibility. Selecting Score job matches sends up to 12 filtered, unscored openings to GPT-6 Luna Decisions. Neon stores each score against the career and posting evidence used. Opening My matches and changing filters reuse saved scores.
- The app works with live catalog imports and exposes empty or setup states before credentials or data are available. The optional `npm run mindcase:sample -- YYYY-MM` command still prints a capped provider sample.
