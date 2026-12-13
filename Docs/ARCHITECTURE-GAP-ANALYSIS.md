# Architecture Gap Closure & Package Guide

## Purpose
This file is the V2 integration guide for the original Bangladesh Railway-inspired e-ticketing agent pack. The original 14-file layout remains the project baseline. New documents are additive specifications; they do not replace or silently rewrite the original architecture.

This ZIP contains documentation only. A listed feature is a requirement, not evidence that application code or production integrations already exist.

## Package map
- Original core (14 files): ten phased agent prompts plus `ARCHITECTURE.md`, `MAINTENANCE.md`, `PROMPT-RUN-ORDER.md`, and `README.md`.
- `ARCHITECTURE-MODULES/` (5): authentication/security; account profile/passengers; railway master data; search/segment availability; booking/multi-passenger allocation.
- `DATABASE-DOCUMENTATION/` (6): final schema; relationships; indexes; validation; implementation order; test cases.
- `DASHBOARD-SYSTEM/` (6): User, Operator, Admin, saved travel, notifications/reminders/support, role permissions.

Total: **32 Markdown files**. The seven supplied dashboard topics are all represented; notification and support specifications share one file to keep the pack within the requested limit.

## Existing scope retained
The original A1–A10 sequence remains authoritative for implementation order and phase boundaries. It already covers monorepo foundation, MongoDB, Better Auth/RBAC, API foundation, operator railway data, search, booking/ticketing, user dashboard, admin/operator dashboards, and final QA. Original non-goals remain: no microservices, no Redis, no unnecessary infrastructure, no unverified official railway data, and no real payment gateway in the MVP.

## Additive requirements closed in this pack
1. **Account security:** registration consent, verified email/optional phone OTP, password recovery, session management, login/security events, rate limits and account lock policy. Public signup always creates `USER`; privileged roles are Admin-assigned and audited.
2. **Profile vs passenger:** account profile is separate from reusable passenger profiles. A booking stores an immutable passenger snapshot. NID/passport are not default-required.
3. **Railway master data:** stations, trains, train coaches, coach seats/layout, routes/stops and dated schedules are separate entities. Stop order and references are validated.
4. **Search/availability:** search filters include origin, destination, date, 1–8 passengers, class and direct-train preference. Availability is coach- and route-segment-aware; recheck at hold/booking time.
5. **Booking:** one passenger and one seat allocation per requested seat. Prefer a single coach when possible; split coaches only with explicit consent. Fare and user identity are server-authoritative. Holds expire; confirmation, cancellation and release are idempotent.
6. **Dashboards:** role-specific pages, responsive navigation, server-side RBAC, owner/scope checks, wishlist/saved searches/travel planner, notifications, reminders, support conversations and reports.
7. **Database:** collection ownership, relationships, unique/query indexes, validation rules, implementation order and concurrency/security test cases are specified in the six database documents.

## Conflict decisions (canonical)
| Topic | Decision |
|---|---|
| Database library | Use **Mongoose only**. Do not add a second ODM or mix direct-driver model patterns into app modules. |
| Better Auth records | Better Auth owns its native user/session/account/verification storage. Do not create duplicate custom auth collections. Extend its schema only through the installed version's supported configuration. |
| Roles | `Passenger`, `OPERATOR`, `ADMIN`. Public registration cannot set role. Server middleware enforces permissions; frontend guards are UX only. |
| Profile/passengers | `userProfiles` and optional `passengerProfiles` are app-owned. Booking passenger snapshots are immutable and remain valid if a saved profile later changes. |
| Train vs schedule | Train/coach/seat layout is master data; dated `schedules` and schedule coach inventory represent a specific service. Do not store changing date-specific state on the train master record. |
| Availability | Segment allocations are authoritative. Same seat can be reused on non-overlapping route segments; overlapping segments conflict. A simple total-seat minus booking-count formula is insufficient. |
| Concurrency | Recheck and claim at the server during hold/booking. Use MongoDB transactions on a replica set plus a per-seat atomic serialization/claim strategy for overlapping intervals. Unique indexes alone do not prevent arbitrary interval overlap. |
| Booking count | Application policy: 1–8 passengers per booking. One passenger snapshot and one seat allocation per passenger. Multi-coach split requires explicit user consent. |
| Payments | MVP mock/manual only. Never trust client payment state; do not claim gateway processing. No card number, CVV, PIN or OTP storage. |
| Notifications | In-app is first-party. Email is sent only when a provider is configured. Persist reminder jobs and deduplicate events; do not rely on ephemeral in-process timers for durable scheduling. |
| Reports/support | Reports/complaints are support-ticket categories unless a separate lifecycle is approved; avoid duplicate ticket/report stores. |
| Time | Persist UTC instants; display in `Asia/Dhaka`. Keep schedule-local day offsets where journeys cross midnight. |

## Required invariants
- Never trust client-supplied `userId`, role, fare, amount, availability, ticket status or payment status. Derive identity from the verified session and calculate fare on the server.
- Validate route stop sequence, station references, schedule chronology, coach capacity and seat membership. Do not silently mutate booked inventory when capacity changes.
- A seat allocation is scoped by schedule, coach, seat and `[fromStopOrder, toStopOrder)`. Two allocations conflict only when their intervals overlap for the same seat/service. Define interval boundary semantics consistently in code and tests.
- Booking state transitions are explicit. Ticket issuance follows successful confirmation only. Hold expiry, payment callback, cancellation and refund paths must be idempotent.
- Every user-owned resource checks ownership on every API read/write. Operator access is limited to assigned/permitted operational scope. Admin-only actions are audited.
- Collect minimum personal data. Keep secrets out of source control/logs; use `.env.example` placeholders only.

## Implementation order
Follow original `PROMPT-RUN-ORDER.md` A1–A10. Use these additive references at the corresponding phase:
1. A1: original foundation only.
2. A2: database docs 01, 03 and 05; establish Mongoose models/indexes in dependency order.
3. A3: module 01 and dashboard role permissions.
4. A4: original API foundation; apply common validation/error/security conventions.
5. A5: module 03 and database relationship/validation rules.
6. A6: module 04; verify route-segment availability.
7. A7: module 05 and database test cases; prioritize holds, overlap, concurrency and idempotency.
8. A8: User Dashboard, saved travel, notification/support docs.
9. A9: Operator/Admin dashboards and role permissions.
10. A10: all docs; run full QA and document unresolved limitations.

Do not pull later-phase work into an earlier prompt. Read the original phase prompt first, then only the matching additive references.

## Remaining product decisions (do not invent)
- Whether email, SMS OTP and email delivery providers are enabled, and which providers are approved.
- Exact phone-login behavior based on the installed Better Auth version and supported adapter/plugin capabilities.
- Hold duration, cancellation/refund policy, fare rules and payment reconciliation rules.
- Whether one ticket is issued per booking or per passenger.
- Notification preference defaults and whether the optional 1-hour reminder is enabled.
- Support attachment limits, private storage/scanning and retention; review moderation policy.
- Verified source and licensing for production station, route, timetable and fare data.

## QA exit criteria
Before calling the project release-ready, run lint, typecheck, unit/integration tests and production builds. Use a MongoDB replica set for transaction/concurrency tests. Add API tests for direct-route RBAC and ownership, and Playwright smoke tests for USER/OPERATOR/ADMIN journeys. Verify email-disabled behavior, reminder deduplication, schedule-change rescheduling, train cancellation alerts, expired holds, concurrent overlapping and non-overlapping seat requests, duplicate callbacks and ticket issuance rules. Report actual commands/results; never claim tests passed unless run.

## Scope boundary
This pack is intentionally a compact architecture and agent-prompt set, not a full technical encyclopedia. If a future feature requires a new document, first update the relevant existing module or database document. Add a new file only when it cannot be cleanly incorporated without making an existing file difficult to navigate.
