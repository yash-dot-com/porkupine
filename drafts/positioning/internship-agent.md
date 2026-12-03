# Brick by Brick landing page and launch campaign

## Final feature scope

Brick by Brick brings discovery, proof of work, application materials, outreach, and follow-up into one workspace. Discover starts with a prompt. The tracker keeps the job, application stage, next deadline, recruiter thread, and exact résumé used together.

| Feature | What the student can do |
| --- | --- |
| Natural-language search | Describe the roles they want in Discover. Get a shortlist with editable criteria and clear reasons each role fits their interests or experience. |
| Links, documents, and proof of work | Keep GitHub projects, LinkedIn, portfolio links, demos, résumés, cover letters, and other work samples in one private library. Choose what to attach to an application and what to publish on the shareable proof-of-work page. |
| Personalized résumés and founder outreach | Tailor an existing résumé to a posting using the student’s résumé and selected work as evidence. Draft a message to a founder or co-founder using the same evidence and a sourced reason to contact that company. Review and edit both, keep the exact résumé version in the private library, and send outreach themselves. |
| Application autofill extension | Open an employer’s application form and click **Fill application**. Fill supported fields from the student’s saved details and links, choose the right résumé from the library, and flag fields that still need their input. |
| Gmail-synced tracker | With Gmail connected, automatically update applications and interview stages from relevant messages. Surface interview times and deadlines in the tracker and in-app alerts, with a link to the source email. Let students correct a stage or date and update records manually. |
| Funding feed | Browse companies that recently raised money, with the round date and source. Use funding as a reason to investigate possible expansion and reach out ahead of a posted opening. Label any confirmed opening separately. |
| Hackathon directory | Browse hackathons with their dates, eligibility when available, and registration links. |
| Jobs directory | Browse job and internship postings with basic filters and links to the source listing. |
| Company watches | Pick a company and have Brick by Brick check its supported careers sources on a recurring basis. Alert the student when a new opening appears and link to the posting. |

### Catalog and workspace access

The full Jobs, Hackathons, and Funding directories are free to browse and filter without an account. Use the ordinary directory controls to help people find records across each catalog.

Paid plans cover workspace tools such as natural-language Discover search, the links and documents library, autofill, application tracking and Gmail sync, reminders, and company watches. AI plans also include personalized résumés and outreach drafts.

### Open data releases

Publish reusable CSV or JSON snapshots of directory records we have the right to redistribute. Use an open data license, keep source URLs and retrieval dates, and check each source’s license and terms before including its data. Start with factual fields such as company, role or event name, date, location, and funding amount where available. Link to the original posting or announcement for full third-party descriptions. [Open data licensing guide](https://opendefinition.org/guide/data/)

### Pricing proposals

- **₹99/month** for workspace tools and tracking with zero included AI credits. Keep AI-generated résumés and outreach drafts outside the base plan at this price.
- **₹299/month** for the workspace plus 150 monthly AI credits.
- **₹199/month** with AI for selected colleges. The credit allowance still needs a decision.

Amounts, credit usage, and plan names are open. Decide how natural-language search will be funded on the base plan. Evaluate BYOK and potential ChatGPT sign-in or model access before committing to either. Decide separately whether either option would unlock résumé or outreach generation on a base plan. Price confirmation and checkout are separate from feature scope.

## Hero

**Your entire internship search in one tab.**

Job listings in one tab. Your résumé in another. Application updates buried in Gmail. Brick by Brick brings them together in one AI workspace. Tell the agent what you’re looking for in plain language. It uses your profile to find internships that fit and keeps your application status up to date from your connected Gmail.

- **Primary action** · Find my internships
- **Secondary action** · See how Gmail tracking works

## Example conversation

> Find remote ML internships I’m a fit for. Also, did any of the teams I applied to get back to me?

Show two answers together. The agent finds an applied ML internship that asks for Python and PyTorch, both in the student’s image-classifier project. A separate application shows **Interview requested**, with the recruiter’s email linked from its tracker record. Use demo data.

## What the agent does

1. **Search in your own words.** Ask for internships by role, location, or work setup. Startup listings, hiring hackathons, and funding signals give the agent more places to look.
2. **Get a shortlist that fits you.** The agent uses the résumé, skills, and preferences you’ve shared to explain why a role belongs on your list.
3. **See where your applications stand.** Connect Gmail to bring recruiter replies and application status into the same workspace. Ask what changed or open the tracker to see what needs attention.

## First search and shortlisting

The Simplify walkthrough surfaced three priorities for Brick by Brick. Its setup spread preferences across several screens and showed a match count before the student could act on a listing. The imported résumé carried a long skills list into the editor, including AI development tools. The job detail put useful eligibility information alongside keyword counts, benefits, a tailoring offer, and Autopilot. Keep the quick eligibility scan and give the listing itself the most space.

### One search on Discover

- Use the existing Discover composer as the entry point. Label the field **What internship are you looking for?** and offer an example such as “Find remote ML internships open to students in India.” Put **Find internships** and a secondary **Add résumé PDF** action beside it. If the student signs in, restore their prompt in Discover. Keep the public directory available for browsing.
- Show results after one search submission. Use the prompt and any profile information the student has already shared. Show the interpreted criteria above the results with an **Edit criteria** action. Ask one clarifying question only when the answer is needed to run a useful search. Keep other preferences in the results filters.
- If the student adds a PDF, show its progress beside the composer and let the search proceed while it is read. If import fails, offer **Retry upload** and keep the prompt and any results available. Surface an understated **Review résumé details** action when evidence is ready.
- Keep attribution questions and upgrade prompts out of this path. Offer **Connect Gmail** when the student opens the tracker or asks about application replies. Explain that the connection supports application updates and link each email-derived update to the message it came from.

### First results

Use one shortlist with job details on demand. Start each result with the role, company, work setup, and location or remote eligibility. Show the deadline or stipend when the posting states it. For personalized results, show one evidenced reason to consider the role and one material gap or uncertainty when present. Give **View posting** primary emphasis and keep **Save** secondary. Put the full description and remaining details behind **Job details**.

Carry explicit constraints such as internship type and eligibility to work remotely from India through to results. Mark unknown eligibility **Check eligibility** and exclude it from confirmed matches. When there are no confirmed matches, explain which criteria were applied and offer **Edit criteria**. On a narrow screen, keep the role, eligibility, and primary action together in the reading order. Use text for match states and announce search and import status.

### Résumé evidence and tailoring

Preserve the original PDF. Show a short, editable summary of relevant skills and the work that supports them. Keep résumé evidence, search preferences, and employer requirements distinct. For example, when a student asks for Rust roles, record Rust as an interest. If the employer asks for Rust and the résumé has no supporting evidence, surface it as a gap.

Keep incidental mentions of Claude Code and Codex out of suggested résumé skills. If the student explicitly wants to include a tool, let them do so and connect it to work they can describe. Use project-backed capabilities such as API design, unit testing, or tool calling when they fit the role. In a later tailoring flow, show the suggested wording next to the original and let the student approve each edit.

### First-use pilot

For the first five student sessions, measure from opening Discover to finding one live internship the student would consider saving. Use 60 seconds as an initial target and record time to complete sign-in separately. Check both prompt-only and PDF-assisted searches, a failed upload, and a search with no confirmed matches. Use pilot workspace access to confirm that a first search takes one submission and works without a résumé or Gmail.

## Applications and documents in one workspace

In the Simplify walkthrough, the board made application stages easy to recognize. Opening Documents brought up an announcement that had to be dismissed, and the profile showed résumé controls alongside completion prompts and promotions. In Brick by Brick, the tracker should open directly to applications, and the library should open directly to saved links and files. Use the application record to connect the two.

1. **Save a role from Discover.** Create or reopen its record in the existing tracker. Show the company, role, current stage, and next action on the board. Open the posting, notes, updates, and linked documents from the record. Keep **Add application** available for roles found elsewhere.
2. **Tailor a résumé from the role.** Start with the résumé already in the library and show suggested changes based on the posting and the student’s actual work. Save approved edits as a role-specific copy and keep the original available. For LaTeX uploads, preserve the original layout. Let the student download the copy and apply on the employer’s site.
3. **Keep links and documents in one library.** Use a single list for saved links and uploaded or generated documents. Let the student add and open links, upload and preview files, and download documents. Show the linked role where there is one. Applications reference items from the library, so the student can open the same item from either place. Items are private by default. Students explicitly select which items appear on their shareable proof-of-work page.
4. **Pick up where you left off.** When marking a role as applied, let the student record which version they sent. Make that version easy to retrieve after making further edits or changing the default résumé. Show the result of a manual stage change inline. Surface optional Gmail updates in the same record with a link to the source message.

### Autofill on employer sites

- Start with a Chrome extension. When the student clicks **Fill application**, inspect the visible fields in the active employer tab. Fill supported fields with saved, confirmed details such as contact information, education, experience, and GitHub or portfolio URLs. Keep answers the student has already entered.
- Let the student select the exact résumé or cover letter from the library. Attach it on supported forms or offer a download from the same panel for manual upload. Highlight missing or ambiguous answers. Leave declarations and attestations for the student to complete.
- Let the student review the filled form and submit on the employer’s site. Reopen the matching tracker record or let them save the role from the extension. Mark it **Applied** when the student confirms submission or Gmail supplies a confirmation tied to that role. Record the exact résumé version they used.
- Start testing with one hosted application platform and one standard form. Check partially completed forms, multi-step forms, an ambiguous question, and the manual upload fallback. Chrome supports user-triggered access to the active tab and page inspection through content scripts. [Active tab permission](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) · [Content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)

### Keep the common path quick

Show saved applications and library items as soon as their own data is ready. Fetch previews on demand. Let résumé processing and Gmail refresh report progress or retry where they started while the student keeps working. Reserve upgrade information for pricing or the paid action the student chose. Use one primary action per view and keep help beside the control it explains.

During the pilot, have a student save a role, review and save a tailored résumé, mark the role as applied, and then reopen the exact version they used from the tracker. Repeat with a delayed preview and Gmail disconnected. Record the time and clicks for saving a role and retrieving a document, plus any point where the student has to re-enter information or upload a file again.

## Go-to-market

### Who to start with

Start with students in India who already have several internship applications in flight. Reach a first cohort through college tech clubs and placement groups during active application cycles. Show students how to find one relevant role and check for an update on an application they’re already tracking.

### Why this will stand out

Jobright already markets résumé-based AI matching, and Simplify documents personalized recommendations and Gmail-based status suggestions. Brick by Brick’s launch should show a student using one plain-language request to find opportunities and check application status, with the match explained from their résumé and the status linked to the recruiter’s email. [Jobright](https://jobright.ai/) · [Simplify job matches](https://help.simplify.jobs/articles/2166608-use-your-job-matches) · [Simplify Gmail integration](https://feedback.simplify.jobs/en/help/articles/0236686-email-integration)

### 30-second ad

- **0–5s** · Switch between a job listing, résumé, tracker, and Gmail. Show “Your internship search is split across four tabs.”
- **5–12s** · Cut to Brick by Brick. Type “Find remote ML internships I’m a fit for. Did anyone reply to my applications?”
- **12–21s** · Show one recommended role and the résumé project that explains the fit.
- **21–27s** · Show an **Interview requested** status and the linked Gmail message. Use a connected demo inbox.
- **27–30s** · End on “Your entire internship search in one tab.” Show the **Find my internships** CTA and launch link.

### Founder post

> Find an internship in one tab. Pull up your résumé in another. Update the spreadsheet. Then dig through Gmail to see who replied.
>
> That’s why I built Brick by Brick. It puts the whole search in one tab and gives you an AI agent to run it in plain language.
>
> Ask it, “Find remote ML internships I’m a fit for. Did anyone reply to my applications?”
>
> It uses your profile to explain which internships fit and brings in application updates from your connected Gmail. You can go from a new opening to your latest interview update in the same workspace.
>
> Applying this semester? Try your first search → [launch link]

### Campus group post

> Applying for internships this semester? Brick by Brick puts your internship search, résumé, and Gmail application updates in one tab. Tell the AI what you’re looking for, see which roles fit, and check who replied. Try it with a search you’d actually run → [launch link]

### First launch test

1. Share the demo through one founder post and a small group of campus communities. Give each channel its own tagged link.
2. Test the **too many tabs** opener against **did anyone reply to my applications?** Keep the audience, product demo, and CTA the same. This tests whether fragmented search or inbox uncertainty is the stronger reason to try the product.
3. Measure first useful match, first saved or tracked application, Gmail connection, and first tracked application-status update. Check whether people come back in a week to review a change. Look at the activation and return steps before selecting a message or expanding distribution.
