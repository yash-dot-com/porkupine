# Project task list

## To do

- [ ] Configure production environment variables in the Porkupine Vercel project and verify the Funding import, Clerk sign-in, database access, and résumé storage on the public host.
- [ ] Claim the Clerk development application and configure a free production instance on the launch domain. Verify production sign-in and password reset with an inbox we control.
- [ ] Verify control of the existing Neon account and its replacement Clerk identity before linking the original owner ID. The existing profile, application, and résumé records are still stored under the original owner.
- [ ] Prepare the 4 Dec 2026 directory preview within the zero-spend constraint. Verify the public host, prioritize browsing startup jobs and hiring programs without sign-in, and check several employer postings and current program deadlines before publishing launch copy. The 3 Dec local snapshot contained 258 jobs, with one explicitly India-eligible internship by title.
- [ ] Test first-day behavior with the first five students. Record the first directory they open, whether they find and open a useful posting, and whether they choose résumé tailoring or autofill for that posting. Scope a one-posting résumé edit pilot and a single-platform autofill test using that feedback before opening checkout.
- [ ] Review the [AI internship-search landing draft](drafts/positioning/internship-agent.md) alongside the existing positioning options. Apply the selected copy after review.
- [ ] Review the [short Discover onboarding flow](drafts/positioning/internship-agent.md#first-search-and-shortlisting). Pilot it during the first five student sessions once available.
- [ ] Review the [single-tab launch copy and demo](drafts/positioning/internship-agent.md#go-to-market) against the live build. Use a connected demo inbox and measure both first useful matches and Gmail-driven application updates during the campus launch.

- [ ] Verify the manual application tracker on the public deployment with a signed-in Clerk account.
- [ ] Follow the requested sequence after the tracker: Gmail-driven kanban, in-app Gmail alerts, paywall, GitHub project import, job-description-based content refinement of an uploaded .tex résumé while preserving its layout, ChatGPT sign-in/model access feasibility, optional portfolio/GitHub/LinkedIn/X profile links, then Gmail/MCP configuration.

- [ ] Verify an authenticated OpenAI Decisions search and résumé upload with live services.
- [ ] User review of `/prototype/resume-compare`. A fresh `FIRECRAWL_API_KEY` is needed only to run Firecrawl on new uploads.
- [ ] Implement [paid workspace access](drafts/positioning/internship-agent.md#catalog-and-workspace-access) with Dodo Payments when the paywall item starts. Verify that all Jobs, Hackathons, and Funding rows and filters work without an account.
- [ ] Review source licenses and terms, then publish [open data snapshots](drafts/positioning/internship-agent.md#open-data-releases) for directory records Brick by Brick can redistribute.
- [ ] Decide whether to offer a one-time seven-day pass alongside monthly billing.
- [ ] Confirm [pricing proposals](drafts/positioning/internship-agent.md#pricing-proposals), AI credit usage, college eligibility, and the previous ₹3,990 annual proposal before updating landing prices or opening checkout.
- [ ] Build the application and outreach tracker with email replies, interview rounds, and follow-up reminders.
- [ ] Keep new hosting and email spend at zero until Brick by Brick earns its first revenue. For the student email pilot, evaluate Cloudflare Email Routing with verified student inboxes and check whether the Next.js app fits Workers Free before choosing a public host.
- [ ] Let users export their application tracker as JSON.
- [ ] Add an opt-in Gmail connection and a LinkedIn export import for positions and applications.
- [ ] Build personalized outreach, ATS keyword guidance, and a natural-language assistant for follow-ups.
- [ ] Build LaTeX résumé tailoring that preserves the user's layout.
- [ ] Scope the [private library for links and documents](drafts/positioning/internship-agent.md#applications-and-documents-in-one-workspace) alongside résumé tailoring. Verify that applications can open saved links and retrieve the exact résumé version used.
- [ ] Build a shareable proof-of-work page from items the student selects from their library.
- [ ] Build the [application autofill extension](drafts/positioning/internship-agent.md#autofill-on-employer-sites) using saved details, links, and the private library. Verify supported fields, attachment fallback, and the tracker handoff.
- [ ] Index selected official company career pages and add more job sources, with refresh schedules suited to each source.
- [ ] Add company watches with recurring checks and alerts for new openings.
- [ ] Evaluate BYOK and potential ChatGPT sign-in or model access. Decide which paid plans and AI actions either option would support.
- [ ] Prepare the first paid adoption pilot once the core workflow and checkout are ready.

## Done

- [x] Pushed the project to `yash-dot-com/porkupine`, linked the Vercel project to GitHub, and required **Verify app** on `main`.

- [x] Added GitHub Actions CI with a clean install, lint, production build, and public route smoke checks. Fixed the mobile breakpoint hook that blocked repository-wide lint.

- [x] Discarded the paper backdrop experiments and restored the original dusk photo on the landing hero.

- [x] Added a warm copper wash and a visible denim-blue stepped cut to the landing hero backdrop. Verified the artwork from phone to wide desktop widths and checked the Open search link.

- [x] Refined the landing hero backdrop to dark paper with a single pressed stair motif that echoes the Brick by Brick mark. Verified the responsive crop and the Open search link.

- [x] Illustrated the landing hero backdrop with copper contours, halftone dots, and blue-green circuit traces. Verified the desktop and phone compositions, headline legibility, and the Open search link.

- [x] Added a curved funding arrow and a lightning starburst to the landing hero, and replaced the dusk photo with a charcoal paper texture. Verified the four stickers stay clear of the copy, actions, and Funding preview from phone to wide desktop widths.

- [x] Replaced the landing hero’s side cards with two paper-textured stickers that match the illustrated feature covers. Verified both stickers load from phone to wide desktop widths and stay clear of the headline, search action, and Funding preview.

- [x] Redesigned the landing page with six original illustrated covers, a larger framed hero, a job-source strip, and grouped footer navigation. Verified the existing hero assets, responsive gallery, keyboard navigation, billing toggle, and FAQ in the browser.

- [x] Framed the existing landing hero with a fanned job shortlist and application tracker. Verified the desktop and compact layouts, the Open search link, and both existing hero image files.

- [x] Replaced the landing hero screenshot with a capture of the current Funding UI and verified it loads in the restored hero.

- [x] Made the feature cards stack below 44rem of section width while retaining the alternating two-column layout on wider screens. Verified the grid from 320px through 1440px.

- [x] Reverted the Data-App landing redesign and restored the previous homepage.

- [x] Centered the sign-in and sign-up forms, compact workspace prompts, and standalone tracker editor. Kept populated tables and job results aligned at the top and made the profile form scroll with the workspace when it exceeds the available height. Verified sign-up, profile saving, both Matches tabs, and tracker creation, editing, notes, and posting links in an isolated Clerk development session. The populated startup match table used a sample cached result.

- [x] Aligned the workspace and landing layouts on shared 16, 24, and 32 px page gutters. Removed the wide-screen sidebar gap, aligned table toolbars and cells, and narrowed the compact Jobs columns to give Location more room. Verified the desktop shell corner and flush bottom, 320–1728 px layouts, Jobs filters and keyboard scrolling, Funding search and reset, and all 31 Hackathons title links.

- [x] Restored the desktop workspace panel’s top-left curve and verified the bottom still meets the window edge in My matches.

- [x] Squared the desktop workspace panel corners and made the panel flush with the bottom of the window. Verified the geometry and scroll container in My matches and Job tracker.

- [x] Converted the application tracker to seven Data-App columns with local sideways scrolling, sticky headers, and clickable titles for saved postings. Verified desktop and phone layout, sorting, notes, and add and edit flows with isolated sample applications.

- [x] Expanded Funding to 12 distinct columns using the same Data-App scrolling table as Hackathons. Month-only dates retain their precision, company descriptions open in full from compact previews, and existing startup and raised-amount links still open their sources. Verified all 70 rounds, period navigation, search and reset, amount sorting, phone-width overflow, and all 31 Hackathons title links.

- [x] Restored Hackathons program titles as direct links wherever the snapshot has a program URL. The separate Program link column also exposes that URL.

- [x] Split the Hackathons snapshot into 12 visible columns and replaced row details with a horizontally scrollable Data-App table. Verified all 35 programs, source links and missing values, desktop pinning, phone-width containment, filters, sorting, and empty-state recovery.

- [x] Adopted the supplied Data-App HTML as the component reference for Brick by Brick. Applied its compact tables, toolbars, tabs, tag palette, and status pills to the existing layouts. Kept the shared Jobs columns and local scrolling. Verified desktop and mobile directory interactions and light and dark themes.

- [x] Rebuilt the existing Doop design system using the supplied Design System, Data-App Design System, and Task Board HTML files. The gallery and compact variants retain their source measurements. Verified the 33 px Jobs rows and local horizontal overflow in desktop, dark, and 390 px previews.

- [x] Reviewed the supplied Design System, Data-App Design System, and Task Board HTML references. Identified the broad shadcn styling spec, the compact light/dark tokens, and the working board and horizontally scrolling table. The references use different component radii and narrow-screen layouts.

- [x] Built the [Brick by Brick Design System](https://doop.design/c/TUJJBBCOL1) on a new Doop canvas. Added foundations, reusable HTML/CSS components, patterns, product examples, dark and mobile previews, and handoff notes. Checked local table and board overflow and prototype targets using Doop. The product previews use sample data.

- [x] Analyzed the supplied light roadmap-board reference, including measured color and spacing, card hierarchy, navigation states, and visible contrast.

- [x] Split the Jobs directory into sortable Role, Company, Location, Source, and Posted columns. Normalized separate role and company fields in the job adapters and kept source attribution for duplicates. Verified sideways scrolling and sticky headers on desktop and mobile.

- [x] Applied Unslop to the [Doop redesign](https://doop.design/c/vFlwjq-kMc/proto). Clarified the landing and search copy, simplified the surfaces, aligned pricing actions and funding amounts, and checked desktop and mobile frames and all prototype destinations.

- [x] Explored a full-site design system in [Doop](https://doop.design/c/vFlwjq-kMc), with shared graphite and blue tokens, desktop and mobile studies, and clickable paths through the public directories, workspace, and account flows.

- [x] Aligned the selected sidebar highlight with the Funding feed, Jobs, Hackathons, and Job tracker rows. Verified the desktop sidebar and mobile menu.

- [x] Matched Clerk sign-in and sign-up to the Socratica theme. Verified the light and dark styles, narrow layout, password visibility control, and navigation between forms.

- [x] Switched from WorkOS to Clerk's free development instance. Verified local sign-in, the new-device email check, Neon account creation, tracker saves and isolation across two users, and sign-out.

- [x] Replaced Neon Auth with WorkOS AuthKit and added the Neon account-to-owner mapping. Applied the additive schema and verified the callback, tracker return path, account creation, sign-out, and two-user tracker isolation with the local emulator.

- [x] Set the full directory to free public access in the product brief and scoped a separate open data release.

- [x] Added application autofill on employer sites to the paid workspace scope.

- [x] Specified one private library for links and documents, with application references and selective sharing.

- [x] Finalized the [product feature scope and catalog access](drafts/positioning/internship-agent.md#final-feature-scope). Recorded monthly pricing and AI access as open decisions.

- [x] Documented how the existing tracker, tailored résumés, and document vault should work together.

- [x] Documented the one-submission Discover flow, the first shortlist, and résumé evidence rules after the Simplify walkthrough.

- [x] Removed voice claims and the microphone icon from the landing page. The hero, feature card, pricing, and FAQ describe typed Discover search.

- [x] Removed voice recognition and the microphone control from Discover. Typed search and page navigation remain available.

- [x] Positioned the launch page around working voice search, removed the public feature roadmap and clarified free early access versus proposed paid rates. Keep implementation plans in the project task list.

- [x] Added one-command voice input to Discover. Spoken and typed commands open workspace pages or run the existing signed-in AI search.

- [x] Kept Brick by Brick for the launch. Clarified the free directory, signed-in workspace, proposed subscriptions, and roadmap on the landing page. The annual Core price and live tracker verification remain open.

- [x] Mapped feature ownership, APIs, storage and import paths in ARCHITECTURE.md. Introduced typed job and funding source adapters, shared employer-posting conversion and source options. Added map maintenance to the engineering rules.

- [x] Grouped Funding feed, Jobs, and Hackathons under the Discover link with a left guide line. Verified desktop and mobile navigation.

- [x] Simplified the hackathon table to scannable fields with keyboard-accessible eligibility, timeline and source details.

- [x] Unified the funding, jobs and hackathon table headers, alignment, and row separators. Verified all three headers stay pinned while rows scroll on desktop and mobile.

- [x] Compacted equal-height landing feature rows without changing card padding or margins.
- [x] Checkpointed the manual tracker UI, API and account-scoped database table. Type checking and targeted lint passed. Signed-in verification is pending.
- [x] Established a baseline Git commit and separate checkpoints for bento spacing and the tracker.

- [x] Matched all six bento boxes to the first row’s wide and narrow sizes, reduced their illustrations, and verified equal card heights and visible buttons from 320px to 1368px.

- [x] Arranged the six feature cards in alternating wide/narrow pairs, enlarged the skills profile, and paired matches with hackathons. Verified the three rows and mobile stacking in the browser.

- [x] Added all 35 supplied hiring programs to the public Hackathons dashboard table, with program search, study-year and category filters, and credit to Swarup Narkhede alongside the original tracker and X links. Added a linked landing-page feature card and verified navigation, filtering, sorting, and mobile layout.

- [x] Balanced the funding chart and text, added a gliding location selection, and clarified the combined funding, jobs, and matching offer.

- [x] Cycled all four location options and clarified the profile card with an example comparing required skills against saved profile skills.

- [x] Removed the Role badge and updated the profile example to AI intern with Python and PyTorch.
- [x] Replaced the résumé label in the profile illustration with a Role badge above Product designer.
- [x] Illustrated the Location selector choosing Based in India and revised the résumé to show two suggested skills.

- [x] Rebuilt all five bento illustrations as flat animated SVGs. Search highlights whole phrases with rounded rectangles before turning them into filters.

- [x] Removed the search illustration’s platform and beveled edges. Reviewed the motion reference and proposed three flat search-card storyboards.
- [x] Built the five storyboard illustrations as static SVGs and reused the pricing card patterns and fade across the bento grid.
- [x] Removed the feature animation control and made the existing SVGs static while the replacement visuals are in planning.
- [x] Added five black-and-blue animated isometric SVGs to the landing feature cards, with pause and reduced-motion support. Rewrote the feature and pricing copy around how job seekers discover, narrow, and act on a shortlist.
- [x] Updated the Campus pilot price to ₹99 per month on the landing page and in the FAQ.
- [x] Inset the FAQ questions, chevrons, and answers by 16 px on both sides and added matching navigation icons to the five feature buttons.
- [x] Added bottom spacing after Features and Pricing so the landing sections are easier to distinguish.
- [x] Unified the landing page typography into three sizes, switched bento links to secondary buttons, removed the two marked pricing notes, and applied the bento shadow to all pricing cards.
- [x] Made the bento cards’ raised shadow visible at rest and on touch screens.
- [x] Narrowed the landing FAQ to a centered 800 px column while preserving the mobile gutters.
- [x] Added translucent hero-style frames to the text-only feature cards.
- [x] Simplified the feature bento grid to text-only cards with feature descriptions and links.
- [x] Aligned the landing navigation, intro, features, pricing, and FAQ to the hero preview width, including shared mobile gutters.
- [x] Restored the landing page intro beneath the hero, matched the feature grid to the hero preview width, and replaced the feature mockups with five original blue-hour illustrations.
- [x] Replaced the landing hero preview with a lossless 3× capture. Added the feature bento grid, free Directory and planned paid pricing, and FAQ.
- [x] Built the public landing page from the supplied hero layout using the app’s brand, components, and Funding feed preview. Moved the search workspace to `/discover` and kept prompt recovery through sign-in.
- [x] Extended the desktop workspace panel to the right viewport edge with rounded left corners. Removed the visible headers from Funding, Jobs, Matches, and Profile.
- [x] Aligned the brand, navigation rows, and theme switch to shared icon and label columns in the sidebar.
- [x] Replaced the Home split board with a centered search column. The heading, composer, examples, and results share the same edges on desktop and mobile.
- [x] Extended the workspace background to the viewport edges while keeping the existing centered layout.
- [x] Rebuilt the app around the Socratica design system with Inter, neutral surface layers, rounded controls, and a persistent light and dark theme switch.
- [x] Checked Home prompt recovery and draft restoration against the local app. Verified search results, filters, and retry with mocked responses.
- [x] Fixed mobile navigation so the menu closes after selecting a destination.
- [x] Built the public funding feed and cached job listings from YC, a16z, and a16z Frontier.
- [x] Improved the Funding feed table spacing and shadcn stage badges. Added search, stage and niche filters, and date, amount, and name sorting.
- [x] Switched the Funding feed dropdowns to themed, scrollable shadcn Select menus.
- [x] Applied muted 4 px scrollbars throughout the app with a native thin fallback.
- [x] Contained dropdown, dialog, and résumé preview scrolling. Made the Funding and Matches tables stack on narrow screens and adjusted wrapping for navigation and job listings.
- [x] Restored the visible thin scrollbar inside the rounded dropdown frame.
- [x] Standardized page, card, field, and row spacing and default control heights across Funding, Jobs, Matches, Profile, sign-in, and résumé comparison.
- [x] Explored three Jobs layouts in Doop and applied compact rows to Jobs and My matches.
- [x] Switched job filters to shadcn controls, added title-based categories on Jobs, and applied the aligned-column Jobs layout.
- [x] Added multi-role profiles, private PDF storage, and résumé suggestions using local text extraction.
- [x] Added keyword-aware shortlisting and cached OpenAI Decisions scores for startup and job matches.
- [x] Installed the official shadcn/ui skill for Codex in the project.
- [x] Registered and connected to the Wisty UI MCP server. Mapped its components to the current app before starting the redesign.
- [x] Applied Wisty Cosmos Dark across the app. Migrated navigation, headers, filters, tables, match tabs, outreach dialogs, profile and sign-in forms, and résumé comparison to native Wisty components.
- [x] Installed Silicon UI and mapped its published React components against the app after reading its foundations.
- [x] Migrated the app to Silicon UI with dark surfaces, blue accent, and squircle corners. Kept the existing filtering, matching, account, upload, and parser flows wired to their existing APIs.
- [x] Explored a shared table toolbar and column-level filters. Recommended one toolbar inside each results panel so filters that span multiple columns or months have a clear home.
- [x] Joined the filters, result count, and rows inside one border on Funding and Jobs. Funding still applies one toolbar to both months. Jobs has a reset action and keeps its toolbar visible when filters return zero rows.
- [x] Made the Startup, Raised, and Funding date headers cycle ascending, descending, and default across both Funding months. Restoring default order preserves the active filters.
- [x] Restored animated row sorting, the direction arrow flip, and a tint on the active Funding column. The tint clears when the header returns to default.
- [x] Made animated ascending, descending, and default sorting with an active-column tint the shared table behavior on Funding, Jobs, and startup matches. The Jobs sort preserves filters when returning to default order.
- [x] Kept sort header buttons transparent on hover and press. The active column tint, arrow, and keyboard focus indicator remain available.
- [x] Gave each Funding month its own bordered panel. The toolbar above This month still filters both months.
- [x] Gave each Funding month independent sorting with the ascending, descending, and default cycle, row animation, and active-column highlight. The shared toolbar resets filters only.
- [x] Added This month, Previous month, and All time tabs that show one funding table at a time. Filters carry across tabs and each tab remembers its own sort.
- [x] Retained funding rounds as they age out of the two-month import window so All time builds on existing imports. Earlier discarded rounds have not been backfilled.
- [x] Removed the result count and date range above the Funding table.
- [x] Removed the repeated Funding period heading and put the period tabs, filters, and search in one toolbar above the table.
- [x] Removed the Funding date column, rebalanced the four remaining columns, and moved the funding source link to the Raised amount.
- [x] Moved Raised next to Startup in the Funding table on desktop and mobile.
- [x] Centered the Raised and Stage columns in the Funding table.
- [x] Tightened the Funding table with consistent 8, 12, and 16 px spacing, compact Raised and Stage columns, and a clearer hierarchy for startup and funding information.
- [x] Moved Stage before Niche while keeping the Stage badges centered.
- [x] Applied balanced Funding column widths, capped the toolbar and table at a shared width, and added desktop column dividers.
- [x] Added alternating Funding row colors while preserving the active sort column highlight.
- [x] Added a desktop sidebar button that toggles the full navigation and icon rail using Silicon UI's saved sidebar state.
- [x] Centered the app's main panel beside the sidebar and moved the Funding width limit to the shared layout. Centered the narrower profile form within that panel.
- [x] Moved the desktop width limit to the outer app frame so the sidebar and page are centered together.
- [x] Removed the desktop sidebar toggle and kept the full navigation visible.
- [x] Added a centered Home composer with a two-step loading trace for Decisions and listing lookup. Search applies editable filters to cached Jobs and Funding listings, and reuses the prompt interpretation during the same Home session.
- [x] Moved the Funding feed to /funding and preserved the search draft when signing in from Home.
- [x] Confirmed the Home search model price on 2 Dec 2026. GPT-6 Luna Decisions costs $0.10 per million uncached input tokens, with no output-token charge. [OpenAI Decisions pricing](https://developers.openai.com/api/docs/guides/decisions#pricing-and-availability)
- [x] Fixed invalid paragraph nesting in the Home search error state by moving recovery actions below the alert.
- [x] Removed the design prototype and sample tracker. The standalone résumé parser comparison remains available.
- [x] Added the standing error recovery guidelines and this task list to the repo.
- [x] Kept routine résumé parsing on UnPDF and shipped a separate comparison page with saved UnPDF and Firecrawl results for a synthetic text PDF and a scan.
- [x] Verified LinkedIn and Gmail import options. LinkedIn sign-in exposes basic identity, the account export includes positions and applications, and ongoing Gmail import requires separate OAuth permissions.
- [x] Recorded the private business strategy in a Git-ignored local file.
