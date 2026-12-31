# Backend 05 — Passenger Booking, Ticket & Profile API

## Access
Canonical passenger role is `USER` (the UI may label this role “Passenger”). All booking/profile endpoints require an authenticated Better Auth session. Users can read only their own bookings, tickets and saved passenger records.

## Collections
- Better Auth user records: identity and approved role extension; do not duplicate auth internals.
- `bookings`: booking code, `userId`, schedule/route segment refs, journey date, passenger snapshots, seat assignments, amount, booking/payment status, timestamps and idempotency key.
- `tickets`: booking ref, unique ticket number, issue time and status.
- `seatInventories`: atomic capacity/availability source for MVP.
- Optional V2: `passengerProfiles` / `savedPassengers`, `payments`, `refunds`, `notifications`, `supportTickets`, coach/segment seat allocation collections.

## API actions
| Action | Endpoint | Result |
|---|---|---|
| My profile | `GET/PATCH /api/v1/me` | Safe profile view/update |
| Create booking | `POST /api/v1/bookings` | Server validates and reserves inventory |
| My bookings | `GET /api/v1/bookings` | Owner-filtered paginated list |
| Booking detail | `GET /api/v1/bookings/:id` | Owner only |
| Ticket detail | `GET /api/v1/tickets/:id` | Owner only |
| Saved passengers | `GET/POST/PATCH/DELETE /api/v1/me/passengers` | Optional module, owner scoped |
| Payment status | `GET /api/v1/bookings/:id/payment` | MVP mock/manual status only |
| Support request | `POST /api/v1/support-tickets` | Optional module after approval |

## Booking rules
1. Require authenticated `USER`.
2. Validate schedule, route segment, date, passenger count and passenger fields.
3. Recalculate fare on server from schedule/fare rules.
4. Recheck and reserve inventory atomically.
5. Use idempotency key to prevent duplicate bookings.
6. MVP payment is mock/manual only and visibly labelled.
7. Confirm only through the defined mock/manual confirmation action.
8. Issue ticket only after booking confirmation.
9. Failure, expiry or cancellation releases inventory exactly once.
10. Owner filter is always derived from the session, never from request body/query.

## Input constraints
- Passenger count: project baseline allows at least 1; ARCHITECTURE V2 says 1–8. Use a single configured cap and document the selected baseline before implementation.
- Required passenger field: `fullName`; age/gender optional only where policy permits.
- Identity number/type only if genuinely required; minimize sensitive data.
- Fare, amount, status, `userId`, role and ticket number are server-generated.

## Concurrency
Use MongoDB transactions when deployment supports replica sets. For standalone MongoDB, use conditional atomic inventory updates plus tested compensation. Prevent overselling and ensure duplicate requests do not reserve twice.

## Current implementation status
**Partially implemented (identity/auth only).**
- Live: `GET /api/v1/me` — `requireAuth` resolves Better Auth session, blocks suspended accounts (`403`), returns `{ success: true, data: { user } }` with the safe session user (`id`, `name`, `email`, `emailVerified`, `createdAt`, plus extended `role`/`status` etc. as present). `401` if unauthenticated.
- Live auth surface used by the passenger app: Better Auth `/api/auth/*` (signup, email-OTP sign-in/verify, password reset, change email, sign out, session) and custom `POST /api/v1/auth/verify-password` (no session, rate-limited). Current roles are lowercase `passengers`/`operators`/`admin` (not uppercase `USER`/`OPERATOR`/`ADMIN`); web normalizes role values.
- Not implemented yet: `PATCH /api/v1/me`, bookings (`POST/GET /bookings`, `/bookings/:id`), tickets (`GET /tickets/:id`), saved passengers, payment status, support tickets. No booking/ticket/inventory collections exist. Booking passenger cap 1–8 is the chosen application policy reference (see Backend 11/12) but not yet coded.
