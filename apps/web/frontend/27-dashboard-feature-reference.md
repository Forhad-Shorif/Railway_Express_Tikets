# Frontend 27 — Dashboard Feature & Role Access Reference

> Consolidated from the legacy `Docs/DASHBOARD-SYSTEM` pack (user/operator/admin features, wishlist/saved search/travel planner, notifications/reminders/support, role permissions) before `Docs/` removal. Pairs with Frontend 01–10 (screen implementation docs) and 21 (routing/guards).

## 1. Dashboard routing and permissions (current implementation)
- Current routes: `/dashboard` (server redirect by role), `/dashboard/passengers` (passenger shell, guard `requireServerRole("passengers")`), `/dashboard/operators` (operator shell, guard `requireServerRole("operators")`), `/dashboard/admin` (admin shell, guard `requireServerRole("admin")`).
- Parent `/dashboard/layout.tsx` runs `requireServerUser()` (unauthenticated → `/sign-in`); `(authentication)/layout.tsx` redirects logged-in users to their role dashboard.
- Role values come from API `GET /api/v1/me`; `getRole` normalizes `passenger`/`passengers`, `operator`/`operators`, `admin`. Unknown role → safe fallback `/` (or sign-in if unauthenticated). Role mismatch redirects to the user's own dashboard (no silent access to another role's area).
- Guarded layouts are UX gates only. API `requireAuth` + `requireRole` (and future ownership/scope checks) remain authoritative. All role-specific API calls must be owner/scope scoped server-side.
- Role changes are Admin-only, audited and protected against self-escalation and last-admin lockout (backend pending).
- Target docs naming: `USER`/Passenger, `OPERATOR`, `ADMIN`; current code/DB/paths use lowercase plural values — documented decision.

## 2. Passenger/User dashboard features (target; not yet built)
Sidebar: Dashboard, My Bookings, Travel Planner, Support. Topbar: Notifications, Messages, Wishlist, Profile menu (My Profile, Account Settings, Security Settings, Logout).
- **Overview:** metric cards (total/upcoming/completed/cancelled), recent booking activity, next journey card/timeline.
- **My Bookings:** tabs Upcoming Trips, Booking History, Saved Bookings, Cancelled Bookings; booking detail with status, passenger snapshot, coach/seat, ticket download and cancellation eligibility.
- **Profile & security:** personal info/edit, emergency contact, preferences, account/security settings and password/verification links; profile updates cannot alter role, verified email state or payment status.
- **Payments:** Payment History, Transactions, Refunds and detail (mock/manual labelled; no real gateway claim).
- **Travel planner & saved items:** saved journeys/reminders, wishlist, saved searches (see section 5).
- **Support:** tickets, conversations/messages, reports/complaints, replies; own records only.
- **Reviews & Ratings (optional):** only after completed journey, duplicate policy enforced.
- **API needs (planned):** `GET /api/v1/user/dashboard-summary`, own booking endpoints, `GET/PATCH /api/v1/me/profile`, `/api/v1/me/payments`, `/refunds`, `/notifications`, `/messages`, `/wishlist`, `/saved-searches`, `/travel-plans`, `/support/tickets`, `/reviews` — all owner-scoped.
- **Data reuse:** `bookings`, `tickets`, `payments`, `refunds`, `userProfiles`, `wishlistItems`, `savedSearches`, `travelPlans`, `notifications`, `conversations/messages`, `supportTickets`, `reviews`; no duplicate booking/payment collections for dashboard display.
- **Current status:** shell/sidebar/topbar and guard exist under `/dashboard/passengers`; page is a placeholder and sidebar links to nested routes (bookings/invoices/saved/support) are not yet created. No dashboard data API.

## 3. Operator dashboard features (target; not yet built)
Sidebar: Overview, Train Management, Schedule Management, Booking Management, Passenger Management, Support. Topbar: Notifications, Messages, Operator Profile, Account Settings.
- **Overview:** total bookings, today's bookings, upcoming trains, active schedules, available seats, pending tasks.
- **Train Management:** train info, coach info/seat configuration, train status.
- **Schedule Management:** create/update schedule, route/stop editor, departure/arrival, schedule-change workflow that triggers affected-booking lookup/notifications.
- **Booking Management:** list/detail/status/cancellation requests.
- **Passenger Management:** booking-linked passenger details with minimum necessary data.
- **Availability:** coach-wise and route-segment-aware availability.
- **Payment Management:** only if explicitly granted permission — verification/transaction details/status.
- **Support:** assigned/scoped user conversations, complaints and requests.
- **APIs (planned):** scoped `/api/v1/operator/trains`, `/coaches`, `/routes`, `/schedules`, `/bookings`, `/passengers`, `/availability`, `/payment-verifications`, `/support`; all mutations validated, paginated, audited.
- **Permissions:** only assigned trains/routes/schedules and operational booking data; no user role admin, global finance, system settings or global audit logs by default; passenger PII minimized and access logged; payment verification requires separate permission with actor/evidence/timestamp.
- **Current status:** shell/sidebar/topbar and guard exist under `/dashboard/operators`; page is a placeholder; no operator APIs/pages exist.

## 4. Admin dashboard features (target; not yet built)
Sidebar: Overview, User Management, Operator Management, Train & Route Management, Booking Management, Finance, Reports, System Settings. Topbar: Notifications, Messages, Admin Profile, Quick Actions.
- **Overview:** users, operators, trains, bookings, revenue (mock/manual), pending payments, refund requests, recent activities.
- **User Management:** search/list/detail, activate/deactivate, booking history view, user reports; controlled/audited role changes.
- **Operator Management:** create/update operator, assign scoped permissions, review activity.
- **Train & Route Management:** station/train/coach/seat/route/schedule CRUD or safe archive/status transitions.
- **Booking Management:** all bookings/detail/status/cancellation administration.
- **Finance:** transactions, authorized manual payment verification, refund workflow (policy-gated), revenue reports — clearly labelled demo/manual.
- **Reports:** booking/revenue/user/operator/system activity reports with bounded date ranges and freshness timestamps.
- **System Settings:** roles/permissions, notification templates, safe non-secret config, audit logs; never expose secrets in UI.
- **APIs (planned):** `/api/v1/admin/users`, `/operators`, `/stations`, `/trains`, `/coaches`, `/seats`, `/routes`, `/schedules`, `/bookings`, `/finance/transactions`, `/payments/verify`, `/refunds`, `/reports/*`, `/settings/*`, `/audit-logs`; every endpoint ADMIN + field-level permission; protect last active admin; destructive deletes blocked for referenced records.
- **Audit:** `auditLogs` records actor, action, entity, safe before/after diff, request ID, timestamp; never passwords/tokens/OTP/full card or identity data.
- **Current status:** shell/sidebar/topbar and guard exist under `/dashboard/admin`; page is a placeholder; no admin APIs/pages exist. Note current admin guard requires exact `admin` role (no implicit operator access to admin routes yet).

## 5. Wishlist, Saved Search, Saved Booking & Travel Planner concepts
Not interchangeable:
- **Wishlist:** reusable favorite trains/routes/stations; no date-specific booking promise. `wishlistItems` (`userId`, `targetType`, `targetId`, label?, createdAt), unique `(userId,targetType,targetId)`, owner-scoped.
- **Saved Search:** stored criteria (origin, destination, date, class, passenger count) that can be re-run; never reserves seats; repeat action re-validates station/date/live availability. `savedSearches` (`userId`, criteria, timestamps).
- **Saved Booking:** user pin/reference to an existing booking (`savedBookingRefs` unique `(userId, bookingId)`), not a duplicate booking/ticket.
- **Confirmed Booking:** authoritative server-confirmed booking owning allocations/tickets.
- **Travel Plan:** user itinerary/reminder record (`travelPlans`: userId, title, optional bookingId, journey snapshot, reminder preferences, status); not proof of a ticket.
- **APIs (planned):** CRUD `/api/v1/wishlist`, `/api/v1/saved-searches`, `/api/v1/travel-plans`, `POST /api/v1/saved-searches/:id/repeat`.
- **UI expectations:** wishlist tabs for trains/routes/stations; saved search list with repeat; planner timeline with departure/arrival and linked confirmed booking if present; clearly label unbooked plans; expired dates archived, not silently converted to bookings.
- **Security:** all records private to owner; delete/archive idempotent; cancellation updates linked plan display without deleting planning history.
- **Current status:** not implemented (backend collections/routes/pages pending).

## 6. Notifications, reminders & support
### Events and channels
Events: booking confirmation, payment confirmation/failure, cancellation, refund update, schedule change, train cancellation, journey reminder, support reply. Channels: in-app first-party; email only when provider is configured — otherwise UI must show unavailable, never pretend sent.
### Reminder policy
Confirmed bookings default reminders at **24h and 4h** before departure, optional **1h**, configurable per policy. Computed against schedule departure instant; persisted UTC, displayed `Asia/Dhaka`. Recalculate on schedule change; cancel pending reminders when booking cancelled/refunded in a way that invalidates travel.
### Data
- `notifications`: userId, event type, template keys, safe payload/reference, channel, status, readAt, sentAt, createdAt.
- `notificationJobs`: bookingId, scheduleId, reminderType, runAt, status, attemptCount, idempotencyKey (unique), lastErrorCode; persisted jobs + scheduled worker with single-worker/lock strategy — do not rely only on in-process memory for production reliability.
### API/UI (planned)
`GET /api/v1/me/notifications`, `PATCH /api/v1/me/notifications/:id/read`, `POST /api/v1/me/notifications/read-all`, preferences endpoints; topbar badge/unread count/history with accessible list and deep links to owned resources.
### Reliability/security
Unique idempotency key per booking/event/channel/reminder type; bounded retry with backoff; terminal failure visible to operators/admins without exposing secrets; on booking cancellation/schedule change/train cancellation atomically update pending jobs and enqueue replacement alerts; never send to unverified email if policy requires verification; avoid sensitive passenger/payment details in message bodies.
### Support tickets & conversations
- Users create support requests, complaints, booking/payment/refund issue reports and view history. Messaging paths: User↔Support, Operator↔Support, Admin↔Operator, Admin↔User; conversation list/detail, unread count, message status/history.
- `supportTickets`: requesterId, requesterRole, category, subject, description, optional relatedBookingId, priority, status, assignedTo?, scope/operatorId?, timestamps. Reports may be a subtype of support ticket; no duplicate report store without separate lifecycle.
- `conversations`: participant IDs/roles, optional relatedTicketId, scope, lastMessageAt. `messages`: conversationId, senderId, body (bounded/sanitized), safe attachment metadata, read/delivered timestamps.
- APIs (planned): `POST/GET /api/v1/support/tickets`, `GET/PATCH /api/v1/support/tickets/:id`, `/api/v1/conversations`, `/api/v1/conversations/:id/messages`, `POST /api/v1/reports`; admin assignment/status/reply; operator only assigned/authorized booking-related tickets.
- Permissions: requester sees own only; participants see only their conversations; operator sees assigned/scoped tickets; admin global; validate related booking ownership/scope; prevent IDOR on every read/write; attachments scanned/private (no public URLs for private evidence).
- Workflow: create → triage/assign → message exchange → status updates → resolution → requester notification → close/reopen per policy; assignment/status changes audited; rate-limit message creation and sanitize rendered content.
- **Current status:** none implemented in frontend or backend; topbar bell/message icons are static UI only; no notification/support API.

## 7. Current implementation quick map
| Area | Route/path | State |
|---|---|---|
| `/dashboard` role redirect | `src/app/dashboard/page.tsx` | Implemented (server) |
| Dashboard shell/auth guard | `src/app/dashboard/layout.tsx` | Implemented |
| Passenger dashboard | `/dashboard/passengers` | Guard + placeholder page only |
| Operator dashboard | `/dashboard/operators` | Guard + placeholder page only |
| Admin dashboard | `/dashboard/admin` | Guard + placeholder page only |
| Role-specific pages/apis | — | Not started |
| Notifications/reminders/support/wishlist/planner | — | Not started |
