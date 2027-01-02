# Frontend 27 — Dashboard Features & Role Access

> Dashboard target map + current state. Screen specs: 01–10; guards/routes: 21; security: 26.

## 1. Current state
| Route | State |
|---|---|
| `/dashboard` | Requires login; redirects by role. |
| `/dashboard/passengers` | `requireServerRole("passengers")` + shared `DashboardLayout`; `/bookings` is live against the booking API (real ticket dialog + server cancellation); overview, `/invoices`, `/saved`, `/travelers`, `/planner`, `/support`, `/profile` remain demo pages with labelled sample data (`lib/passenger-data.ts`, local-only except live password update). |
| `/profile` | Auth required; redirects to role profile (passengers → `/dashboard/passengers/profile`) or dashboard home. |
| `/dashboard/operators` | `requireServerRole("operators")`; overview + nested `/trains`, `/schedules`, `/bookings`, `/passengers`, `/support` demo pages with labelled sample data (`lib/operator-data.ts`); mutations local-only. |
| `/dashboard/admin` | `requireServerRole("admin")`; placeholder page. |

- `/dashboard/layout.tsx` runs `requireServerUser()` → `/sign-in`; `(authentication)/layout.tsx` sends logged-in users to their dashboard. Role from API `/api/v1/me`; `getRole` normalizes singular/plural; unknown → `/`; mismatch → own dashboard. Admin guard currently requires exact `admin`.
- Guards are UX only; API `requireAuth` + `requireRole` + future ownership/scope checks are authoritative. Role changes: Admin-only, audited, anti-self-escalation/last-admin protected (backend pending).
- Canonical docs `USER`/`OPERATOR`/`ADMIN`; current code/DB/paths use lowercase plural values. Live APIs cover public catalog/search/availability and passenger booking create/list/detail/cancel; other operator/passenger dashboard pages still run on local sample data (`lib/operator-data.ts`, `lib/passenger-data.ts`) and pending/occupancy/status/payment text is illustrative only.

## 2. Passenger dashboard (target)
- **Shell:** sidebar Dashboard, My Bookings, Travel Planner, Support; topbar Notifications, Messages, Wishlist, Profile menu (My Profile, Account Settings, Security Settings, Logout).
- **Overview:** total/upcoming/completed/cancelled counts, recent activity, next journey card/timeline.
- **My Bookings:** tabs Upcoming, History, Saved Bookings, Cancelled; detail with status, passenger snapshot, coach/seat, ticket download, cancellation eligibility.
- **Profile/security:** edit personal info/emergency contact/preferences + password/verification links; updates cannot change role, verified email state or payment flag.
- **Payments:** history, transactions, refunds (mock/manual labelled). **Support:** own tickets/conversations/reports/replies. **Reviews (optional):** only after completed journey.
- **Saved items:** wishlist/saved searches/travel planner (§5).
- **Current state:** `/bookings` is live via owner-scoped `/api/v1/bookings` (list/detail/create/cancel; no payment gateway); overview, payments/refunds, saved routes, saved passengers/travelers, travel planner, support/reviews and profile/account settings remain labelled demo pages with local-only actions (password update live via Better Auth). Profile/planner/saved-passenger persistence, live search rerun, notifications/messages remain unbuilt.
- **Planned APIs (owner-scoped):** `/api/v1/user/dashboard-summary`; `/api/v1/me/profile`, `/payments`, `/refunds`, `/notifications`, `/messages`, `/wishlist`, `/saved-searches`, `/travel-plans`, `/support/tickets`, `/reviews` (own bookings already live).
- **Reuse data:** `bookings`, `tickets`, `payments`, `refunds`, `userProfiles`, `wishlistItems`, `savedSearches`, `travelPlans`, `notifications`, `conversations/messages`, `supportTickets`, `reviews`; no duplicate booking/payment collections.

## 3. Operator dashboard (target)
- **Shell:** sidebar Overview, Train Management, Schedule Management, Booking Management, Passenger Management, Support; topbar Notifications, Messages, Operator Profile, Account Settings.
- **Overview:** total/today's bookings, upcoming trains, active schedules, available seats, pending tasks.
- **Trains/schedules:** train info, coach/seat config, status; create/update schedule, route/stop editor, departure/arrival, change workflow triggering affected-booking lookup/notifications.
- **Bookings/passengers:** list/detail/status/cancellation requests; booking-linked passengers with minimum necessary data; coach/segment-aware availability.
- **Payments (V2, explicit permission):** verification/transaction details with actor/evidence/timestamp. **Support:** assigned/scoped conversations/requests.
- **Permissions/APIs:** assigned resources only; no role admin, global finance/settings/audit by default; PII minimized/access logged. Planned scoped `/api/v1/operator/{trains,coaches,routes,schedules,bookings,passengers,availability,payment-verifications,support}`; validated, paginated, audited.

## 4. Admin dashboard (target)
- **Shell:** sidebar Overview, User Management, Operator Management, Train & Route Management, Booking Management, Finance, Reports, System Settings; topbar Notifications, Messages, Admin Profile, Quick Actions.
- **Overview:** users, operators, trains, bookings, revenue (mock/manual), pending payments, refund requests, recent activity.
- **Users/operators:** search/list/detail, activate/deactivate, booking history, user reports; audited role changes; operator create/update, scoped permissions, activity review.
- **Trains/routes:** station/train/coach/seat/route/schedule management; safe archive/status transitions.
- **Bookings/finance:** all bookings/detail/status/cancellation administration; transactions, authorized manual payment verification, policy-gated refund workflow, revenue reports — clearly demo/manual.
- **Reports/settings:** bounded date-range reports with freshness timestamp; roles/permissions, notification templates, safe non-secret config, immutable audit logs.
- **Audit:** `auditLogs` = actor, action, entity, safe before/after diff, request ID, timestamp; never secrets/full card or identity data.
- **Planned APIs:** `/api/v1/admin/{users,operators,stations,trains,coaches,seats,routes,schedules,bookings,finance/transactions,payments/verify,refunds,reports/*,settings/*,audit-logs}`; ADMIN + field-level permissions; protect last active admin; block deletes of referenced records.

## 5. Saved items concepts
| Concept | Meaning / rule |
|---|---|
| Wishlist | Favorite trains/routes/stations; `wishlistItems` unique `(userId,targetType,targetId)`; no date/booking promise. |
| Saved Search | Stored criteria (origin, destination, date, class, passengers) in `savedSearches`; repeat re-validates live data; never holds seats. |
| Saved Booking | Pin to an existing booking in `savedBookingRefs`, unique `(userId,bookingId)`; reference only, not duplicate booking/ticket. |
| Confirmed Booking | Server-confirmed booking owning allocations/ticket; only real travel proof. |
| Travel Plan | `travelPlans` with optional `bookingId`, journey snapshot, reminder preferences, status; not ticket proof. |

- Planned APIs: CRUD `/api/v1/wishlist`, `/saved-searches`, `/travel-plans`; `POST /api/v1/saved-searches/:id/repeat`.
- UI/security: wishlist tabs (trains/routes/stations); saved-search repeat; planner timeline with linked confirmed booking if present; label unbooked plans; archive expired dates without converting to bookings. Owner-private; delete/archive idempotent; cancellation updates linked plan display without deleting history. **Current: demo pages** — `/dashboard/passengers/travelers` saved passengers (active/archived add, archive/restore) and `/dashboard/passengers/planner` wishlist, saved searches, travel plans/reminders with labelled sample data (`lib/passenger-data.ts`); local tab state only, no APIs, search rerun or notifications. `/dashboard/passengers/saved` keeps separate saved routes bookmarks.

## 6. Notifications, reminders & support (target)
- **Events/channels:** booking/payment confirm-fail, cancellation, refund update, schedule change, train cancellation, journey reminder, support reply; in-app first-party, email only when provider configured (else show unavailable; never pretend sent).
- **Reminders:** confirmed bookings default 24h + 4h before departure, optional 1h; computed from departure instant, stored UTC, displayed `Asia/Dhaka`; recalc on schedule change; cancel when booking/refund invalidates travel.
- **Data:** `notifications` (`userId`, event type, template keys, safe payload/ref, channel, `status`, `readAt`/`sentAt`, timestamps); `notificationJobs` (`bookingId`, `scheduleId`, `reminderType`, `runAt`, `status`, `attemptCount`, unique `idempotencyKey`, `lastErrorCode`). Persisted jobs + scheduled worker/lock, not memory only.
- **Planned APIs:** `GET /api/v1/me/notifications`, `PATCH /api/v1/me/notifications/:id/read`, `POST /api/v1/me/notifications/read-all`, preferences.
- **Reliability:** unique idempotency per booking/event/channel/reminder; bounded retry/backoff; terminal failures visible to staff without secrets; atomically update/cancel pending jobs on booking/schedule/train change; no sensitive passenger/payment details in message bodies.
- **Support:** tickets (`supportTickets`: requester id/role, category, subject, description, optional booking ref, priority, status, optional assignee/scope, timestamps) + threads (`conversations`: participants/roles, optional ticket link, scope, `lastMessageAt`; `messages`: `conversationId`, `senderId`, bounded/sanitized body, safe attachment metadata, read/delivered times). Reports may be a ticket subtype; no duplicate store.
- **Support access/APIs:** channels User↔Support, Operator↔Support, Admin↔Operator, Admin↔User. Planned `POST/GET /api/v1/support/tickets`, `GET/PATCH /support/tickets/:id`, `/api/v1/conversations`, `/conversations/:id/messages`, `POST /api/v1/reports`. Requester own only; participants only their thread; operator assigned/scoped; admin global; validate related booking scope on every read/write; private validated attachments.
- **Workflow:** create → triage/assign → messages → status updates → resolution → requester notification → close/reopen per policy; audited staff changes; rate-limit messages; sanitize rendered content. **Current: none implemented; topbar bell/mail are static.**

## 7. Quick map
| Area | State |
|---|---|
| `/dashboard` role redirect + shared shell/auth guard | Implemented |
| `/dashboard/operators/*` | Guard + overview and workflow pages with labelled sample data; local-only mutations; APIs pending |
| `/dashboard/passengers/*` | Guard + live `/bookings` wallet; overview (`/`), payments/refunds (`/invoices`), saved routes (`/saved`), saved passengers (`/travelers`), travel planner (`/planner`), support/reviews (`/support`), profile/settings (`/profile`) demo pages with labelled sample data and local-only actions except live password update; remaining APIs pending |
| `/dashboard/admin` | Guard + placeholder page only |
| Role pages/APIs, payments, planner, notifications, support, reviews | Not started |
