# Handoff: Work section on annezeng.site

Context for a Claude Code session picking up this work. Delete this file when done; it is not meant to be committed.

## Goal
A public **Work** section with in-browser sandbox copies of tools Anne built for a retailer's supply chain replenishment team. Audience: hiring managers for BI / analytics engineer roles. Each page: title, one intro paragraph saying what the tool is, the sandbox, then short plain sections.

## Rules agreed with Anne
- **No real company data.** Do not name the employer; it is "a national retailer". No coworker names, emails, internal table names, real vendor/store/SKU/PO numbers, or legacy-system screen IDs. Everything in the sandboxes is made up.
- **People in fake data are current WNBA players** (e.g. Paige Bueckers, A'ja Wilson, Caitlin Clark).
- **Drop "SCR" from tool names.** Explain what each tool does in plain words.
- **No AI-style subtitling:** no eyebrow labels, no tagline under every heading, no chart captions beyond a single chart title.
- **Only aggregate numbers from the real usage log** (e.g. 29 users, 6,072 queries). No per-person figures.
- Follow CLAUDE.md coding guidelines: state assumptions, minimum code, surgical changes, match existing style, define success criteria.
- Write files straight into this repo. Anne runs `npm run dev`, then commits and pushes herself.

## Site facts
- Next 16.2, React 19, CSS Modules, Recharts 3.8. Fonts: DM Sans (body), PP Monument Extended (titles). White, minimal, 0.5px grey borders, page padding 160px → 32px → 20px.
- `/data` is password-gated (client-side), so the Work section is separate and public.
- Anne has other uncommitted work in progress (new homepage, `app/photos`, `layout.tsx`, `Nav.tsx`). Do not touch or commit those.

## Done
| Route | Files | State |
|---|---|---|
| `/work` | `app/work/page.tsx` (reuses `app/data/data.module.css`) | Committed (ab0fd1b), plus a Query Dashboard card added since (uncommitted) |
| `/work/metro-transfers` | `MetroSandbox.tsx`, `metro.module.css`, `page.tsx` | Committed (ab0fd1b) |
| `/work/query-dashboard` | `QuerySandbox.tsx`, `UsageCharts.tsx`, `query.module.css`, `page.tsx` | Written, type-checked, built and click-tested. **Not committed.** Usage charts no longer show empty-result rates (Anne: bad metric); added people-over-time, share by user type, hour and weekday charts. |
| `/work/automations` | `Pipeline.tsx`, `SampleDashboard.tsx`, `automations.module.css`, `page.tsx` | Type-checked and click-tested. **Not committed.** Pipeline times and dashboard data are illustrative; Python and vendor-email paragraphs corrected from Anne's description (no AI in the vendor email; it is her own BigQuery SQL → Excel → drafted email). |
| `/work/as400-toolkit` | `ToolkitSandbox.tsx`, `toolkit.module.css`, `page.tsx` | Name confirmed as "AS/400 Toolkit". Type-checked and click-tested. **Not committed.** |

Nav has a `Work` link (`components/Nav.tsx`).

Pattern used by both sandboxes: a `'use client'` component seeded in `useEffect` (dates depend on the visitor's clock, so nothing date-based renders on the server), a page in the site's style framing an "app window" in the tool's own navy/red/grey palette, and keyboard shortcuts on a document listener (focus drops to `<body>` after menus close).

## Still to build
1. ~~**AS/400 Toolkit → `/work/as400-toolkit`**~~ Done (see above). Original brief kept for reference:
   - Sandbox: a fake green-screen terminal replaying a multi-SKU PO upload, cell-by-cell typing vs page-at-a-time pasting, side by side with timers.
   - Real results it can cite: a 7,375-row upload went from ~16 min to ~50 s typing time (83 s end to end); tests grew from 21 to 358; the legacy host errors above ~10,000 lines per upload, so tools cap at 9,000.
   - Engineering points: test only in the development environment, production only by explicit exception, tools never navigate between screens, leave everything as found, and a BigQuery pre-check that flags rows the host would reject.
   - Source: Anne's artifact "Toolkit AS/400 Test Log" on claude.ai (contains real IDs; do not copy any).
2. ~~**Power BI / automations → `/work/automations`**~~ Done (see above).: an animated pipeline (SharePoint Excel → Power Automate → shared drive → Task Scheduler → BigQuery table → daily Power BI refresh), plus a small sample dashboard on made-up data. Also covers Python uploads from SharePoint and the weekly vendor report email.
3. Add each to the `projects` array in `app/work/page.tsx`.

## Open questions for Anne (not yet answered)
- Metro Transfers: is "Metro" safe to show publicly? The page presents v1.1 features (Duplicates menu, undo, file upload) that were only mocked up. Should it show only what is released? Any volume or time-saved numbers?
- Query Dashboard: confirm the filter layout redesign (core rows + Add filter) shipped, and that releases are actually timed for Friday afternoons or before 8 AM. Two modules were renamed for the public page: ASR / E3 → "Replenishment", Alpha Product → "Product master".

## How to verify
- Type check in this repo: `npx tsc --noEmit -p .` (ignore pre-existing errors under `app/data`).
- `npm run dev`, then check each `/work` page at desktop width and around 390 px wide. On mobile, tables scroll sideways and nothing clips.
- Click through every control: no console errors, Reset/undo restore state, and Export downloads a CSV.
