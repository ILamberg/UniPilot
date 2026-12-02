# UniPilot next-generation expansion — implementation report

The existing UniPilot app was extended in place. Migration `0006_next_platform.sql` adds persistent records without resetting accounts or earlier tables. The Connected Workspaces hub links 14 new routes. APIs reuse the existing session, origin checks, per-user/IP rate limits, audit logging, role and tenant checks, and scheduled Worker. This is a functional development build, **not a production-ready launch**.

## Status of the 14 requested capabilities

| Capability | Status | Implemented and verified | Remaining scope |
| --- | --- | --- | --- |
| Research AI | Implemented with integration limits | Crossref metadata search endpoint, DOI recheck before save, personal reading status, research-to-library link, APA/IEEE/MLA/Chicago/BibTeX/RIS draft export. API mapping is tested with controlled Crossref responses. | The local preview's live Crossref request returned a source-unavailable error, so network egress must be configured and retested. No full-text ingestion, research-project editor, comparison engine, gap detection, or model analysis. Exports need citation-style review for complex metadata. |
| My Workspace | Implemented with limits | Private folder/note/task CRUD, parent ownership, title search and due dates. Browser test confirmed a note persisted after reload. | Plain text rather than rich editing; no file uploads, autosave, keyboard shortcuts, versions or drag-and-drop. |
| Team Projects | Implemented with limits | Private team projects, same-tenant email invitation, acceptance, member-gated tasks and status changes. | No shared document editing, task comments, attachments, calendar board, project chat binding, milestones or portfolio publishing consent workflow. |
| Voice Tutor | Integration-blocked fallback | Private text-session transcript and English/Arabic setting, clearly labeled text fallback. No microphone is requested. | No speech or AI provider, spoken conversation, speech transcription, oral assessment or session summary. |
| Campus Navigator | Implemented with source limits | Najah-only admin submission, official Najah source URL requirement, review queue, search, external map link and bookmarks. | No approved geospatial feed or verified location records bundled; no indoor directions, coordinates, classroom inventory or accessibility routes. |
| University Answers | Implemented with source limits | Najah-only answer records, official Najah URL validation, admin review queue, source and verification date display, honest empty state. | This is reviewed Q&A, not RAG; no bulk official document ingestion, version monitoring or policy-completeness claim. |
| Student Support Center | Implemented with limits | Private platform tickets, category/status, staff reply and internal notes, user notifications and role/tenant checks. | No attachments, escalation SLA reporting or external university routing. Tickets explicitly remain UniPilot platform support. |
| Innovation Hub | Implemented with limits | Startup profiles with problem/solution/stage and automatically linked team project; private/public visibility. | No cofounder matching, incubator ingestion, events integration or validated market/funding advice. |
| Freelance | Implemented with limits | Demo/verified-client posting, same-tenant proposals, client selection and notifications. | No binding contracts, milestones, deliverables, disputes, real payment, escrow or payout. Selection explicitly makes no financial commitment. |
| Digital Library | Implemented with limits | Attributed HTTPS links, access/license field, private contribution and admin review, personal reading lists. | No full document viewer, rights verification service, file uploads or open-educational-resource feed. User-provided license claims require human checking. |
| My Growth | Implemented with limits | Counts computed from actual personal records: papers, tasks, quizzes, applications and credentials, with calculation explanation. | No historical snapshots, period comparison, trend chart or calibrated career-readiness measure. |
| Alumni Connect | Implemented with limits | Graduate-only opt-in profiles and discovery, links to existing mentorship and networking routes. | No automatic matching score, relationship tracking, alumni events or verified employment history. |
| Opportunity Safety | Implemented with limits | Reports, limited payment/link risk signals, moderator queue, manual review/restriction and source-status context. Signals are explicitly review prompts, not fraud findings. | No comprehensive identity/domain verification, appeal workflow, external fraud intelligence or calibrated scam classifier. |
| Automations | Implemented with limits | User-owned exam/task/job triggers, preview, on/off control, in-app notifications, execution log and event-key deduplication. | No visual graph editor, retries with backoff, delivery guarantees, external channels or high-impact actions. Concurrent delivery semantics need a production queue/transaction review. |

## Integration and trust boundaries

- Detailed academic logic remains Najah-only. Campus and policy entries require a `najah.edu` HTTPS source and staff review. A link requirement does not itself validate the content or establish an institutional partnership.
- Research discovery uses the documented [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/). The app stores metadata and explicitly says it has not read full text. The local browser smoke test reached the labeled source-unavailable state; production egress and source terms need verification.
- Voice, payments, escrow and university-private APIs are not connected. The interface does not request microphone access or present a simulated transfer as a payment.
- Freelance listings from real clients require an existing verified company; demo listings remain in isolated demo tenants.
- Support internal notes are filtered from ticket owners in state responses. Private team data requires active membership. Alumni discovery requires the graduate's opt-in.
- UI labels and primary workflows are English/Arabic with existing RTL handling. Some source content, validation messages and deeper controls are not fully localized; a dedicated localization and accessibility audit remains.

## Code, APIs and data

- Pages/components: `app/next-platform.tsx`, routed through `app/modules.tsx` and the existing sidebar in `app/unipilot.tsx`.
- Backend: `server/next.ts` provides feature actions, state projections, Crossref metadata handling, risk scanning and scheduled automation execution. `server/api.ts` and `server/worker.ts` call it through existing authentication and scheduler paths.
- Migration: `drizzle/0006_next_platform.sql` adds research, workspace, team, voice fallback, campus, knowledge, support, startup, freelance, library, alumni, safety and automation tables with ownership indexes and relevant uniqueness constraints.
- API actions use the existing `/api/<action>` pattern. The allowed action names are enumerated in `nextAction` and protected server-side.

## Verification

`tests/next-platform.mjs` exercises an in-memory database with all migrations: research metadata parsing and DOI save against a controlled source response, workspace persistence, team invitation and cross-tenant denial, support privacy, text tutor fallback, startup/team linking, freelance proposals, library and campus/knowledge review, alumni opt-in, suspicious-listing signals, user reports, and once-only automation execution. Browser smoke testing confirmed the Connected Workspaces hub loads, the workspace note saves and survives reload, and there were no console errors. Existing advanced and ecosystem regression tests were rerun.

## Required before deployment

Run a complete security, localization, accessibility and mobile review. Add operational migration backup/rollback, queue-based automation delivery, source verification procedures, retention policies and moderation staffing. Configure and test production network access for Crossref; integrate approved speech/model providers and authorized Najah data only when agreements and controls exist. Contracts, payments, escrow and payouts must remain disabled until real providers and legal workflows are in place.
