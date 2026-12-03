# Brick by Brick

Brick by Brick is a full-stack Next.js app for exploring recent Indian startup funding and matching companies to your career experience. The funding feed reads a persisted Mindcase import. GPT-6 Luna Decisions ranks companies using profile details and text extracted from PDF résumés.

For feature ownership, data flows, and how to register a source, see the [architecture map](ARCHITECTURE.md).

## Configure

Use Node.js 24. Install the dependencies with `npm ci`. The server reads the variables in [.env.example](.env.example) from `.env.local` for development or from the Vercel project for deployment.

| Variable | Where it comes from |
| --- | --- |
| `DATABASE_URL` | Neon Postgres from [Vercel Marketplace](https://vercel.com/marketplace/neon). The app also accepts `POSTGRES_URL`. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key for the instance serving this deployment. |
| `CLERK_SECRET_KEY` | Server-only Clerk secret key for the same instance. |
| `CLERK_APP_ORIGIN` | Exact trusted app origin. Use `http://localhost:3000` locally and the public HTTPS origin in production. |
| `BLOB_READ_WRITE_TOKEN` | A token from a [private Vercel Blob store](https://vercel.com/docs/vercel-blob/private-storage). |
| `FIRECRAWL_API_KEY` | Optional server key for the [Firecrawl Parse](https://docs.firecrawl.dev/api-reference/endpoint/parse) comparison. Set it in `.env.local` for the evaluation. |
| `MINDCASE_API_KEY` | Mindcase console key for live funding, company, and founder data. |
| `OPENAI_API_KEY` | OpenAI project key with access to [Decisions](https://developers.openai.com/api/docs/guides/decisions). |
| `CRON_SECRET` | A separate random secret for the Vercel Cron request. |

Store server credentials in deployment environment variables or git-ignored `.env.local`. Enable email authentication and verification in Clerk and apply the schema before enabling sign-in. On the public deployment, use a Clerk production instance for your domain and keep Clerk test mode disabled. [Clerk production setup](https://clerk.com/docs/guides/development/deployment/production)

Clerk handles passwords, verification, and password resets. When a verified Clerk account first uses a private API, Neon records its verified email and links its Clerk user ID to a Brick by Brick owner ID. For a legacy account, verify control of both identities before registering the Clerk ID with the original owner ID in `brickbybrick.accounts`. If a new owner ID already has records, review both sets before changing ownership.

## Start the app

```sh
npm run db:migrate
npm run dev
```

The local dev server uses Google DNS over HTTPS as a fallback if system DNS fails to resolve the configured Neon database endpoints.

Open [http://localhost:3000](http://localhost:3000). Trigger the first import locally after applying the schema and loading the credentials. The header must use the same value configured for the app's `CRON_SECRET`.

```sh
curl --fail-with-body -H "Authorization: Bearer ${CRON_SECRET}" http://localhost:3000/api/cron/funding
```

On Vercel, the production deployment runs the protected import daily at 07:45 India time. Apply the database schema to the branch used by each deployment before its first import.

## Continuous integration

GitHub Actions runs **Verify app** on pull requests and pushes to `main`. It uses the Node version from `package.json` and installs from the lockfile. It runs ESLint, builds and type-checks the app, then starts the production server and checks the landing page and Hackathons directory. These checks run without deployment credentials.

Merge changes to `main` after **Verify app** passes. The linked Vercel project builds previews for pull requests and deploys `main` to production. It uses Node.js 24 and `npm ci`.

The public directory can run before the production integrations are configured. Add production environment variables in Vercel and apply the database schema before enabling sign-in, loading persisted Funding data, or running the scheduled import.

## Data and matching

- The import reads up to 35 rounds per month for the current and previous Indian calendar months, then joins company details and current founders. The two monthly tables reflect the last successful import. Month-only records appear with month precision.
- Clerk protects profiles, match requests, and access to private PDFs. Profiles support up to five target roles. Fill from résumé uses UnPDF to extract selectable text on the server, suggests roles, skills, and experience for review, and reuses saved text for an attached résumé.
- The [résumé parser comparison](http://localhost:3000/prototype/resume-compare) shows captured results from a synthetic text PDF and a scan. Signed-in users can compare their own PDFs up to 4 MB and 20 pages. **Run UnPDF** uses local extraction. **Compare both** also sends the PDF to Firecrawl Parse and requests zero data retention. Test files and outputs are not attached to the profile.
- Opening My matches reads the saved results. Selecting Find matches compares career terms against startup niches and descriptions, treating common abbreviations and their expanded forms as one concept. It shortlists up to 12 companies using explicit skills, niche overlap, and each startup's strongest target-role fit. The app strips recognizable contact details before sending career evidence to GPT-6 Luna Decisions and submits only companies without a saved score for the same evidence. A shortlist with no overlap makes no model request. Saved scores can be reused across catalog updates when the company description and career evidence are the same. Scores describe company fit for exploration. Check hiring status separately.
- Job matches filters the cached YC, a16z, and a16z Frontier feeds by target role, source, and India eligibility. Selecting Score job matches sends up to 12 filtered, unscored openings to GPT-6 Luna Decisions. Neon stores each score against the career and posting evidence used. Opening My matches and changing filters reuse saved scores.
- The app works with live catalog imports and exposes empty or setup states before credentials or data are available. The optional `npm run mindcase:sample -- YYYY-MM` command still prints a capped provider sample.
