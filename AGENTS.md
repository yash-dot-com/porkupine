<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Architecture and data sources

- Start with the relevant task in [ARCHITECTURE.md](ARCHITECTURE.md). Follow the mapped files and symbols before widening a search.
- Normalize new provider formats in a domain adapter. Reuse existing readers for recognized formats and keep shared filtering, ranking, and catalog processing downstream.
- Update the map in the same commit when entry points, adapters, storage boundaries, or failure behavior change.

## Error states and recovery

- Treat recovery as part of every user flow. Explain what failed and what it means for the user's progress in calm, plain language.
- Give the user a specific next action that can help. Offer an inline retry for temporary failures, a link to fix missing settings or permissions, or a useful alternative when the original action is blocked.
- Preserve entered work where possible. Tell the user whether their changes were saved, and surface what is still available so they can keep going.
- Keep stack traces and raw provider errors in developer diagnostics. If the user needs support, make a reference ID easy to copy when one is available.

## Project task list

- Maintain `TODO.md` as the project task list. Before every final response, record new tasks and decisions, update completed work and blockers, and include a compact Done and To do recap in the response.
- For UI delivery, report what shipped and leave final verification to the user when requested.

## Delivery checkpoints

- Make a local Git commit for each feature or distinct change. Check the diff and working tree before moving on.
- Work through the product roadmap one item at a time. Wait for the user's mark before starting the next item.
