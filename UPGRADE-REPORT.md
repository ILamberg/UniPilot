# UniPilot ecosystem upgrade — implementation report

Updated 9 October 2026 (UTC timestamps below). This revision extends the existing React/Worker/D1 application in place. Migration `0004_ecosystem.sql` is additive; it preserves existing accounts, applications, academic records, payments, and saved work. The local preview at http://127.0.0.1:4173/ contains live imported public-source data in its ignored local SQLite database.

## Measured source status

These counts come from `scripts/source-status.mjs` against the local SQLite database after a live import, not a fixture:

| Measure | Actual result |
|---|---:|
| An-Najah undergraduate programs discovered | 143 |
| Validated plan versions imported | 143 |
| Course records imported | 12,697 |
| Program names also matched to official English catalog | 94 |
| Official news and announcement records | 17 |
| Source-active external job listings | 17 |
| Active listings from platform-verified employers | 0 |

Last successful curriculum synchronization: **2026-10-09 11:16:11 UTC**. The two seeded news sources, [An-Najah news](https://www.najah.edu/ar/news/) and [official announcements](https://www.najah.edu/ar/about/announcements/), last succeeded at **15:29:47 UTC** and **15:29:49 UTC** respectively. [The official undergraduate catalog](https://www.najah.edu/ar/academic/undergraduate-programs/) and each program's published study-plan page supply the academic records; the English catalog supplies matched English program names. The [Remotive public remote-jobs API](https://remotive.com/api/remote-jobs?limit=100) last succeeded at **15:27:09 UTC**. Remotive listings are source-active, but UniPilot has **not** independently verified each employer or the availability of each vacancy.

The source registry records status, last attempt/success, additions, changes, duplicates, failures, policy, and retry timing. News polls at a 15-minute interval when a scheduler runs; Remotive is limited to a six-hour interval. The portable preview runs a scheduler while open. The Worker has a scheduled handler, but a production cron trigger has **not** been configured or deployed. Consequently automatic refresh is proven locally, not as an always-on hosted service. Imported records remain when a source fails; source-active jobs older than the freshness window disappear from learner discovery.

## Feature status

| Feature | Status | Evidence and boundary |
|---|---|---|
| Official Najah catalog, faculties, all accessible majors, plans, course codes/credits/descriptions/prerequisites | **Implemented and tested** | 143 programs and 143 validated plans fetched from public Najah pages; five unrelated majors exercised through API. Some official pages do not supply English course names or separately labeled corequisites. |
| First-year and multi-year academic view | **Implemented and tested, advisory** | Two 15-credit maximum semesters use required categories and published prerequisites; the interface labels the generated order as a suggestion requiring an advisor. Later semesters display the user's assigned progress. It is not an officially published semester sequence. |
| Academic progress and GPA | **Partially implemented** | Course status, grade, and semester persist per user. Official GPA and elective-category fulfillment are not calculated because the relevant institutional rules have not been verified. |
| Other Palestinian universities | **Implemented and tested** | Names remain in profile/directory/career flows. Detailed official curricula are rejected outside Najah, with an explicit learner message. |
| Official news feed, provenance, save, reminders, notifications | **Implemented and tested** | Real Najah news/announcements import, deduplication, update detection, source links, checked time, and new-item in-app notifications. Source category inference is conservative; broader department/events/scholarship sources are not yet registered. |
| Source dashboard and sync control | **Implemented and tested locally** | Admin can inspect logs, enable/disable approved Najah news sources and start a sync. Production scheduler remains unconfigured. |
| Graduate job/internship discovery | **Implemented and tested** | 17 current source-active global remote jobs from Remotive, external application links, local saved list and personal application tracker. These are not Palestine-specific career-center feeds. The tracker does not submit an application. |
| Verified employer posting/application workflow | **Implemented and tested in development/demo workflow** | Role checks, employer verification gate for real accounts, listings, applications, status updates and notifications exist. The exercised posting account was a demo account; no external company identity was verified in this run. |
| Social feed, comments/replies, reactions, follows, saved posts, blocks, reports | **Implemented and tested** | Persisted records, per-tenant access checks, moderation queue, soft deletion, posting restriction. External media upload, shares/reposts and student notes exchange are not implemented. |
| Profiles, communities, groups, career events | **Implemented and tested for core workflow** | Visible student/graduate and company records, private community join approval, group conversations, event registration and calendar. Rich company/university public profiles, event attendance verification and official university calendar feeds are incomplete. |
| Direct and group messaging | **Implemented and tested locally** | Consent and membership checks, persisted messages, read/mute/pin/delete, authenticated WebSocket snapshots; two clients received a message without refresh. Worker WebSocket operation at production scale has not been exercised. No attachment upload. |
| AI career recommendations | **Implemented and tested locally** | Career prompts use current visible verified or source-active opportunities and links, and say when none are available. Live model service remains development-only without configured provider. |
| English/Arabic and responsive interface | **Implemented, partially verified** | New primary pages use bilingual strings and existing RTL support; desktop browser inspection passed. Official source content remains in its published language, and a full human translation, mobile-device and accessibility audit remain open. |
| Database, auth, rate limits, moderation | **Implemented and tested locally** | Additive migration, existing sessions and permission gates, 80/minute authenticated mutation limit, audit records, tenant/role checks, source URL allowlist. External penetration/security audit has not been performed. |
| Payments, public registration, email delivery | **Existing development functionality only** | Billing and AI provider remain development-mode. Production registration is gated until email delivery is configured. No real money flow is claimed. |

## Verification

Passed: TypeScript typecheck, portable client/Worker build, `tests/ecosystem.mjs`, `tests/live-workflow.mjs`, `tests/live-source.mjs`, `tests/actions.mjs`, and the prior authentication test. The live-source test actually fetched An-Najah pages, verified duplicate suppression, then simulated source unavailability and confirmed that retained records survived. The live-workflow test covered CS, Medicine, Business, Civil Engineering and Graphic Design plans; a non-Najah graduate seeing external jobs without a detailed plan; employer/student social replies; verified local application flow in demo; private GPA denial; and two WebSocket clients receiving the same saved message. Browser QA confirmed the academic plan, social and messaging pages in Arabic.

Two older regression scripts are stale: one expects exactly six static demo opportunities and the removed legacy one-way `message` action; another expects non-Najah curriculum import. Their assumptions conflict with the new live-source and Najah-only scope. The new ecosystem and workflow tests cover those replacement behaviors.

## Operation and release boundaries

Run `node scripts/build-portable.mjs`, then `node scripts/sync-sources.mjs` to initialize and refresh a local database. `node scripts/source-status.mjs` prints measured source counts. For a Cloudflare Workers deployment, bind D1 as `DB`, apply all migrations in order, and configure a scheduled trigger (for example `*/15 * * * *`) for the `scheduled` handler. Keep the Remotive adapter at its six-hour source interval. Configure the existing email, AI and payment providers separately before enabling their production flows.

The source archive excludes the ignored local SQLite database, which may contain demo/user records; a fresh installation needs its own import. The current upgrade has **not** been published to the previously created Site. In the earlier turn, automatic approval review rejected the required repository push, so this revision remains a local, reviewable source/build deliverable. Production uptime, hosted cron, edge WebSocket longevity and real account/organization verification are unverified.
