# Backend 05 — Passenger Booking, Ticket & Profile API

**Status:** Partially implemented — only `GET /api/v1/me` and auth endpoints are live. Phase 1 booking/ticket/inventory Mongoose models exist, but no booking/ticket/payment/saved-passenger/support services or routes exist.

## Access
Authenticated passenger (`USER`; DB value currently `passengers`). Users can read/update only their own profile, bookings, tickets and saved records.

## Collections
- Better Auth user/session/account/verification (identity; no duplicate auth collections).
- `bookings`: booking code, `userId`, schedule/segment refs, journey date, passenger snapshots, seat assignments, server-calculated amount, booking/payment status, timestamps, idempotency key.
- `tickets`: booking ref, unique ticket number, `issuedAt`, status.
- `seatInventories`: atomic capacity/availability source for MVP.
- Optional V2 after approval: `passengerProfiles`/`savedPassengers`, `payments`, `refunds`, `notifications`, `supportTickets`, coach/segment allocations.

## Endpoints (planned)
| Action | Endpoint |
|---|---|
| Profile | `GET/PATCH /api/v1/me` (`GET /api/v1/me` live) |
| Create booking | `POST /api/v1/bookings` |
| My bookings / detail | `GET /api/v1/bookings`, `GET /api/v1/bookings/:id` |
| Ticket | `GET /api/v1/tickets/:id` |
| Saved passengers | `GET/POST/PATCH/DELETE /api/v1/me/passengers` (optional) |
| Payment status | `GET /api/v1/bookings/:id/payment` (mock/manual) |
| Support | `POST /api/v1/support-tickets` (optional) |

## Booking rules
1. Require authenticated `USER`; `userId` comes from session, never body/query.
2. Validate schedule, route segment, date, passenger count and fields.
3. Recalculate fare server-side; ignore client fare/status/ticket number.
4. Recheck and reserve inventory atomically; use idempotency key.
5. MVP payment is mock/manual and visibly labelled.
6. Confirm only via defined mock/manual action; issue ticket only after confirmation.
7. Failure, expiry or cancellation releases inventory exactly once.
8. Concurrency: MongoDB transactions on replica set; standalone fallback needs conditional atomic updates + tested compensation.

## Input constraints
- Passenger cap: application policy **1–8** per booking (single configured cap before implementation).
- Required passenger field `fullName`; age/gender optional only per policy; identity numbers only if truly required.
- Minimum PII; never log OTP, tokens, passwords or full identity numbers.

## Live now
- `GET /api/v1/me`: `requireAuth` → safe session user (`id`, `name`, `email`, `emailVerified`, extended `role`/`status` etc.); `401` unauthenticated, `403` suspended.
- Better Auth `/api/auth/*`: signup, email-OTP verify/sign-in, password reset, change email, sign out, session.
- `POST /api/v1/auth/verify-password`: password dry-check, per-IP rate limit, generic `401`, no session.
