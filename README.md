# UniPilot

UniPilot is a bilingual university, student success, and career intelligence platform. This version is a **private development deployment** with realistic sample data. The interface and APIs make AI advice, payment simulation, and development email delivery explicit.

The advanced Student Success Studio adds 13 connected academic, tutoring, scholarship, career and Zajel companion workflows. See [ADVANCED-UPGRADE-REPORT.md](ADVANCED-UPGRADE-REPORT.md) for the delivered scope, validation and external integrations still required.

The Connected Workspaces expansion adds 14 research, productivity, team, support, innovation, freelance, library, alumni, safety and automation routes. See [NEXT-PLATFORM-REPORT.md](NEXT-PLATFORM-REPORT.md) for each feature's implementation status and launch requirements.

## What works

- English and Arabic with RTL layout; light and dark themes; desktop and mobile navigation.
- Six role experiences: student, graduate, advisor, university administrator, employer, and platform administrator. Demo roles share one isolated sample workspace. Real accounts cannot switch roles; an administrator must assign institutional roles.
- Persistent academic profiles, skills, courses and lessons, graduation plans, what-if scenarios, projects, applications, announcements, notifications, subscriptions, credits, and reports.
- Additive migrations preserve existing records while adding 14 Palestinian universities, study-field onboarding, verified published Najah curriculum records, learning-video progress, action items, interview invitations, partnerships, portfolio links, CV editing metadata, and Student Success Studio records.
- The Learning Hub uses verified curated YouTube links in demo mode. With `YOUTUBE_API_KEY`, the server can query the official YouTube Data API; an API key and deployment network access are needed to test live search. YouTube controls whether each video permits embedding.
- University and employer registrations enter a pending approval queue. Verified administrators control institutional access. University news is scoped to the student's selected institution; employer talent discovery includes opted-in candidates only.
- Explainable rule-based academic risk, course and career suggestions, skill gaps, candidate matches, and a contextual AI fallback. These are **heuristics**, not validated predictions.
- Employer listings, applications and status changes, opted-in candidate search, and in-app candidate messages. GPA stays private unless a candidate explicitly shares it.
- Development checkout with idempotency keys, seven role-specific plan labels, a demo coupon, downloadable development invoice text, and a credit ledger. No card details are collected or charged.
- CV text feedback and premium CV generation from saved profile information. Generated CVs can be edited, assigned one of three print styles, and printed or saved as PDF through the browser. TXT uploads can be analyzed from stored text. PDF and DOCX files are stored, but require pasted text for analysis; visual formatting analysis is not yet implemented.
- Session cookies, PBKDF2 password hashes, server-side role checks, per-IP/user rate limits, origin checks, input validation, audit records, D1 relationships and indexes, and R2 upload storage.

## Development boundaries

This is a functional development platform, **not a launch-ready commercial service**. Published Najah plans and source-checked public job and news records are available, but there is no authorized university SIS/Zajel integration, comprehensive labor-market feed, model provider, payment processor, or mail delivery provider. Demo job/company/student examples remain fictional and are labeled. Directory names do not imply university partnerships or verified degree plans outside Najah. Email verification uses a clearly labeled development mailbox and does not prove ownership of an address; public registration must remain disabled in a production configuration until real mail delivery is connected. This upgrade has not been published. Public skill-passport sharing requires a deliberate access-policy change and review after deployment.

## Source layout

`app/` contains the React interface and design system, including upgrade modules. `lib/catalog.ts` and `lib/upgrade-catalog.ts` hold bilingual reference/demo data; `lib/i18n.tsx` holds translations. `lib/intelligence.ts` contains replaceable intelligence service interfaces and deterministic development fallbacks. `db/schema.ts` declares relational tables; `drizzle/` contains incremental D1 migrations. `server/api.ts` and `server/upgrade.ts` hold authenticated APIs and role checks. `server/worker.ts` is the Cloudflare Worker entrypoint. `scripts/build-portable.mjs` creates the Worker bundle without helper subprocesses in restricted Windows environments.

## Local development

Use Node.js 22.13+ and `npm ci`. Run `node scripts/generate-schema.mjs` only when creating the initial schema; later changes require an incremental Drizzle migration. Run `node scripts/build-portable.mjs`, then `node scripts/preview-portable.mjs` and open the printed local URL. The preview stores test records in `.data/` and applies checked-in migrations locally.

The standard project scripts and starter files remain for compatibility. The portable build script is the verified build in this workspace because its Windows execution policy rejects subprocesses launched from Node.

## Before a public launch

Connect verified email delivery, a real payment provider, university data integrations, live opportunity feeds, and an AI provider. Establish data retention, consent, accessibility and localization review, independent security assessment, model evaluation/calibration, incident response, and observability. Keep paid capability and role provisioning behind server-side policy during that work.
