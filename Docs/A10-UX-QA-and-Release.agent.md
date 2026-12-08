# A10 — Final UX, QA, Documentation & Release Readiness

Read all docs and inspect the whole application. Do not rewrite architecture or introduce new infrastructure.

## Goal
Stabilize the complete MVP and verify the main user/staff journeys.

## Tasks
1. Run lint, typecheck, unit/integration tests and production builds for both apps.
2. Add Playwright smoke tests for:
   - public search
   - logged-out booking redirects to login
   - USER books and sees My Bookings
   - USER cannot open operator/admin routes
   - OPERATOR creates a train/route/schedule
   - OPERATOR cannot perform admin-only role changes
   - ADMIN can manage roles/stations
3. Check mobile layouts, keyboard navigation, labels, focus, contrast and error messages.
4. Check loading/empty/error/success states and Bengali text rendering.
5. Review CORS, cookie security, RBAC, input validation, rate limits, booking concurrency and ownership checks.
6. Ensure `.env` and secrets are ignored; `.env.example` contains placeholders only.
7. Update root README, `docs/API.md`, architecture and known limitations.
8. Add a demo-data notice and explicit notice that this is not an official railway service.
9. Verify no page claims live train status, official fare or real payment unless backed by a verified integration (not part of MVP).

## Do not
- Add microservices, Redis, queues, payment gateway or advanced schedule engine.
- Add unverified station/schedule data.
- Silence failing tests or weaken authorization to make tests pass.

## Final acceptance
Both apps build and run on ports 3000/8000. Core user and staff flows work. No critical permission/booking test fails. Produce a final report: features, commands, test results, environment setup, known limitations and safe next steps.


## V2 integration note (additive)
Extend QA to cover all three dashboards, 1–8 passenger bookings, coach selection consent, segment overlap conflicts, expired holds, payment verification, notification deduplication/reminder rescheduling, support ownership and operator scope. Verify `Asia/Dhaka` display, email/in-app notification states, mobile navigation and every protected route/API. Preserve original A10 non-goals: no microservices, Redis, queue, real payment provider or unverified official data.
