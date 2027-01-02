# Backend 05 — Passenger Booking, Ticket & Profile API

**Status:** MVP pilot catalog + passenger booking APIs are live against seeded pilot timetable data (`GET /api/v1/public/catalog`, `/trains/search`, `/schedules/:id/availability`, and auth-passenger `/bookings` create/list/detail/cancel). Payment gateway, saved passengers, support, refunds and ticket download/email are not implemented. Fares, availability, booking code, status and ticket number are server-derived.

## Access
Authenticated passenger (`USER`; DB value currently `passengers`). Users can read/update only their own profile, bookings, tickets and saved records.

## Collections
- Better Auth user/session/account/verification (identity; no duplicate auth collections).
- `bookings`: booking code, `userId`, schedule/segment refs, journey date, passenger snapshots, seat assignments, server-calculated amount, booking/payment status, timestamps, idempotency key.
- `tickets`: booking ref, unique ticket number, `issuedAt`, status.
- `seatInventories`: atomic capacity/availability source for MVP.
- Optional V2 after approval: `passengerProfiles`/`savedPassengers`, `payments`, `refunds`, `notifications`, `supportTickets`, coach/segment allocations.

## Endpoints
| Action | Endpoint | State |
|---|---|---|
| Public catalog/search | `GET /api/v1/public/catalog`, `GET /api/v1/trains/search`, `GET /api/v1/schedules/:id/availability` | Live |
| Profile | `GET/PATCH /api/v1/me` (`GET` live) | Partial |
| Create booking | `POST /api/v1/bookings` | Live (pilot, no payment) |
| My bookings / detail | `GET /api/v1/bookings`, `GET /api/v1/bookings/:id` | Live, owner-only |
| Cancel booking | `POST /api/v1/bookings/:id/cancel` | Live, releases inventory once |
| Ticket | `GET /api/v1/tickets/:id` | Not built (ticket returned with booking) |
| Saved passengers | `GET/POST/PATCH/DELETE /api/v1/me/passengers` | Optional, not built |
| Payment status | `GET /api/v1/bookings/:id/payment` | Not built; gateway deferred |
| Support | `POST /api/v1/support-tickets` | Optional, not built |

## Booking rules
1. Require authenticated passenger (`USER`); `userId` comes from session, never body/query. Booking routes enforce `requireAuth` + `requireRole(passengers)`.
2. Validate schedule, active route segment, Dhaka journey date, coach class, 1–8 passengers and fields.
3. Recalculate segment fare server-side; ignore client fare/status/ticket number. Fares use route distance-based calculation in `utils/railway.ts`.
4. Recheck and decrement class-level `seatInventories` atomically with a conditional update; idempotent by unique `(userId, idempotencyKey)` (retry returns the original booking with `200`). Standalone MongoDB: compensate increment if ticket issuance fails after inventory reservation; no replica-set transaction dependency.
5. MVP payment is not collected: pilot bookings confirm immediately as `CONFIRMED` with `paymentStatus: "NOT_REQUIRED"` and an issued ticket; UI must label this clearly.
6. Assign seat references auto (`coachCode-index`) skipping labels held by active bookings; no seat map or segment reuse yet.
7. Cancellation marks the booking/ticket cancelled and releases inventory exactly once (idempotent repeat cancel).
8. Auth/catalog responses remain owner-safe: other users' booking IDs return `404`; malformed IDs/inputs return `400`; conflicts return `409`.

## Input constraints
- Passenger cap: application policy **1–8** per booking (single configured cap before implementation).
- Required passenger field `fullName`; age/gender optional only per policy; identity numbers only if truly required.
- Minimum PII; never log OTP, tokens, passwords or full identity numbers.

## Live now
- Public catalog endpoints: seeded catalog response (`stations`, `coachClasses`, `popularRoutes`), direct train search (origin ≠ destination, Dhaka date not past, 1–8 passengers, optional coach class), and schedule availability/fares for a requested segment/passenger count. Inactive/past schedules return not bookable.
- Passenger booking endpoints above; responses use the standard `{ success, data }` envelope and `sendError` for `400/401/403/404/409`.
- Seed scripts: `apps/api/src/scripts/seed-data.ts`, `seed-railway-data.ts` (`npm run seed -w api`) idempotently upsert districts/stations/trains/routes and add missing schedules/class inventories for today + 45 days in `Asia/Dhaka`; seeded data is pilot/demo, not official railway data.
- `GET /api/v1/me`: `requireAuth` → safe session user (`id`, `name`, `email`, `emailVerified`, extended `role`/`status` etc.); `401` unauthenticated, `403` suspended.
- Better Auth `/api/auth/*`: signup, email-OTP verify/sign-in, password reset, change email, sign out, session.
- `POST /api/v1/auth/verify-password`: password dry-check, per-IP rate limit, generic `401`, no session.
- Not hardened yet: booking-specific rate limits, request IDs, audit logging for bookings, payment/refund, automated tests.
