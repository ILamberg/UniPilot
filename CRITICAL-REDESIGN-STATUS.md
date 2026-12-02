# UniPilot critical redesign and access-control status

This upgrade changes the existing UniPilot application and preserves its D1/R2 data and feature modules. It is **not yet production-complete**. Firebase-backed sign-in is implemented, while protected API routes remain closed for accounts that lack legitimate identity or organization approval.

## Implemented

- Reorganized the role-specific sidebar into collapsible groups, added active-item visibility and a mobile bottom bar, and made long option lists searchable with a keyboard-friendly popover. The signed-in overview from the previous release remains in place.
- Removed the visible demo entry buttons, role-switch dialog, and student-to-graduate self-service action. The `demo` API is now available only when both `APP_MODE=development` and `TEST_MODE=integration` are set for integration tests. It is unavailable to the local preview and production users.
- Protected API requests require an authenticated account with a verified flag and `accountStatus='active'`. Signed-in pending organization users can view their status and submit a PDF, PNG, or JPEG as private verification evidence. They remain locked until an active administrator inspects the file and records a reasoned decision. The reviewer UI and private evidence download are implemented, but a trusted production reviewer must still be provisioned. In the local development preview only, individual student/graduate accounts become active after the simulated verification token; organization accounts never auto-activate.
- Restricted administrator role corrections to a documented reason and eligible primary roles. Employer/university corrections require an already approved organization request. Corrections revoke sessions and are recorded in `role_corrections`. Real organization approval through the old text-only review route now fails closed until trusted evidence review is configured.
- Official An-Najah website imports now create or update linked social posts. The migration backfills existing verified-source announcements. The feed labels these as imports from an official source, shows the original link, and uses the existing persistent reactions, comments, replies, saves, follows, reposts, and reports. A unique source-news key prevents duplicate posts on repeated syncs.
- Refined the Community Feed author hierarchy, source badge, announcement title/link, action spacing, and mobile layout.

## Verified locally

- TypeScript check and portable build passed.
- Integration tests passed for actions, ecosystem/social features, advanced features, next-platform features, and live official news sync.
- Tests cover denial for pending and suspended accounts; no email-unverified login; demo-route denial outside integration mode; role correction restrictions; official news appearing in the feed with persistent reaction, comment, and save; and idempotent repeated sync.
- Firebase Firestore, Realtime Database, and Storage rules remain deny-all.
- Mocked Firebase integration tests cover new UID mapping, email-verification state, pending-account denial, active access, revocation, disabled accounts, and logout. Live-project testing is still needed.

## Still required before production activation

- Confirm the Email/Password provider and web-app settings in Firebase project `unipilot-511212`; complete real-project registration, verification, recovery, disablement, and revocation tests. Firestore, Realtime Database, Storage, Functions, and App Check remain separate work.
- Implement secure migration for legacy D1 accounts, private identity/organization evidence upload, trusted reviewer workflow, resubmission, retention, and activation. A development token is not proof of mailbox ownership.
- Test Firebase rules and the full signup/approval flow against the real project or emulators using separate student, graduate, employer, university, reviewer, and suspended accounts. The deny-all starter rules must not be opened without those tests.
- Complete visual QA on desktop/mobile, English/Arabic, and light/dark themes in an accessible browser session. Automated build checks do not prove every dropdown and layout is visually correct.

Do not treat the public Site deployment as an activated production service until the remaining identity and Firebase controls pass end-to-end testing.
