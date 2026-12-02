# UniPilot advanced student success upgrade — delivery report

This upgrade extends the existing UniPilot application and database. It adds the Student Success Studio and 13 connected routes, authenticated APIs, an additive migration (`0005_advanced_success.sql`), and scheduled background work. Existing accounts, role portals, Najah curriculum, social messaging, news sync, opportunities, and subscription records remain in place. It is a private development deployment, not a production launch.

## Feature status

| Feature | Delivered now | Remaining production dependency or limit |
| --- | --- | --- |
| Smart schedule | Najah official course/prerequisite checks, student-entered sections and preferences, conflict/travel/break checks, five ranked options and a weekly grid. | Live section availability, seats, instructor data and registration require an authorized university feed. The options are based on manual sections. |
| Transcript scanner | Local PDF/JPG/PNG preview, plaintext/row parsing, Najah course-code matching, explicit row review and confirmation into existing course progress, overwrite control and deletion. | Automatic PDF extraction/OCR for images, secure file processing pipeline, repeat-course policy and official transcript authentication are not connected. File bytes are not uploaded or stored by this feature. |
| Exam preparation | Saved exams and topics, daily time target, revision guidance, self-assessed recall quizzes, results and upcoming-exam reminders. | No model-generated question bank, official past papers, adaptive grading or live AI tutor. Scores measure user-reported confidence, not correctness. |
| Peer tutoring | Tutor profiles, administrator approval, availability, free booking, status updates, ratings and consented in-app text conversation on confirmation. | Video/audio, identity or qualification verification outside admin review, payout and real payment processing are unavailable. Paid booking is disabled. |
| Scholarships | Official Najah scholarship news ingestion, admin-created reviewed listings, known-criterion filtering, personal checklist/status tracking and reminder cards. | Other providers need sourced ingestion and review; eligibility is advisory, applications are not submitted, and financial-aid data is incomplete. |
| Major switching | Comparison of published Najah requirements with completed course codes, potential overlap and explicit academic-advisor/approval warning. | It cannot decide transfer equivalency, GPA policy, capacity, cost or graduation date without official rules. |
| Live mentorship | Reviewed mentor profiles, available slots, free booking and consented in-app text chat after confirmation. | No audio/video room, meeting recording, paid session or payout integration. |
| Skill challenges | Employer challenge creation, submissions, exact-answer objective evaluation, human rubric review, feedback and credential issuance for qualifying published challenges. | Coding sandbox, file submissions, plagiarism checks and independent employer verification need further infrastructure. Demo challenges cannot issue verified credentials. |
| Virtual career fair | Existing career events extended with company booth requests, organizer approvals and session agenda. | No live-stream room, video meeting provider, virtual venue or real-time booth analytics. |
| Skills demand | Skill counts sampled from recently checked job postings and their declared/text skills, with source sample size. | It is not a representative labor-market forecast; broader verified feeds, deduplication and methodology review are needed. |
| Digital credentials | Credentials tied to platform course completion or qualifying challenge evidence, public verification URL and revocation. | No W3C VC signature, third-party badge issuer, QR graphic or external academic credential authority. A platform credential is not a university certificate. |
| Proactive copilot | Scheduled, deduplicated, explainable cards for nearby exams, scholarships, matched current jobs and mentorship sessions; category/digest controls and dismiss/snooze. | Rule-based cards are not a live AI agent. “Daily” is an in-app preference; no email/push digest provider is wired. |
| Zajel companion | Links to official public Zajel resources plus student-entered classes, exams, deadlines and notes integrated into the career calendar. | No private Zajel login, credential storage, scraping, timetable/grade sync or course registration. An authorized integration is required. |

## Data provenance and trust

Detailed academic logic stays restricted to An-Najah National University. The existing imported official-plan records are used for course validation and major comparison. Manually entered sections, transcript rows and Zajel records are labeled as student entries. Demo employers/challenges remain demo and cannot mint verified credentials. The skills dashboard displays a dated, limited posting sample rather than claiming university-wide or national demand. Public credential verification exposes only the intended credential summary and status.

The new APIs reuse the existing session, CSRF/origin policy, rate limits, tenant boundaries, role checks and audit path. The new records are persistent in D1/SQLite. The transcript workflow stores reviewed rows but not uploaded binary documents; students can delete a review. This does not replace a production privacy assessment, retention policy, external security audit or accessibility review. English and Arabic are supported across the new primary pages and hub; some backend validation text and source-provided content remain in their source language.

## Validation

- TypeScript typecheck and portable Worker/client build passed.
- `tests/advanced.mjs` passed an in-memory end-to-end flow covering schedule conflicts and prerequisites, transcript confirmation/deletion, exam practice, role approval and bookings, scholarship tracking, major comparison, challenge scoring without demo credential issuance, copilot generation and Zajel entry provenance.
- Existing `tests/ecosystem.mjs`, `tests/live-workflow.mjs`, `tests/actions.mjs` and `tests/live-source.mjs` passed, including tenant privacy, real-time chat, official plan data and news synchronization.
- The rebuilt local browser preview loaded the success hub and schedule route without console errors. This is smoke coverage, not a complete accessibility or device matrix.

## Launch work

Before public release, connect verified email, payment and payout providers, authorized Najah/Zajel section and student-data APIs, robust OCR/document processing, conferencing, reviewed scholarship and job feeds, notification delivery, formal transfer-credit rules and an appropriate credential standard. Review Arabic coverage, mobile/accessibility behavior, security, abuse handling, privacy retention and operational monitoring. Do not advertise unsupported data or paid/live features as available until their integrations are verified.
