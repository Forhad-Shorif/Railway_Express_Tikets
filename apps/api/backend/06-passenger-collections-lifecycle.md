# Backend 06 — Passenger Data, Booking Lifecycle & Ownership

**Status:** MVP booking lifecycle is live via `modules/bookings` for passenger accounts. Implemented with standalone-MongoDB conditional updates + compensation; `savedPassengers`/refund/payment-gateway lifecycle is not implemented yet.

## Collections
### `bookings`
`_id`, unique `bookingCode`, `userId`, `scheduleId`, `fromStationId`, `toStationId`, `journeyDate`, `passengers[]` (immutable snapshots), `seatAssignments[]`, server-calculated `amount`, `status`, `paymentStatus`, `idempotencyKey`, `createdAt`, `updatedAt`, optional `expiresAt`.

### `tickets`
`_id`, `bookingId`, unique `ticketNumber`, `issuedAt`, `status`, immutable display/verification snapshot. Issued only after booking confirmation.

### `seatInventories` (MVP)
`_id`, `scheduleId`, `coachType`, `totalSeats`, `availableSeats`, `fare`, `version`; unique `(scheduleId, coachType)`.

### Optional `savedPassengers`
Only if the Stitch Saved Passengers page is approved: `userId`, `fullName`, optional age/gender and minimum identity fields, timestamps; owner-scoped CRUD.

## Lifecycle (current pilot)
`DRAFT` (client-only) → server validation → atomic class-level inventory decrement → `CONFIRMED` with `paymentStatus: NOT_REQUIRED` → ticket issued immediately. If ticket issuance fails after inventory reservation, compensation increments availability back. An idempotent retry with the same `(userId, idempotencyKey)` returns the existing booking (`200`) instead of creating another. Cancellation via `POST /api/v1/bookings/:id/cancel` marks booking/ticket `CANCELLED` and releases inventory once; repeated cancel is idempotent.

- Booking states: `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED` (pilot creates `CONFIRMED` only; `PENDING_PAYMENT` reserved for a future payment flow).
- Payment states (only supported MVP values): `NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `REFUNDED`; pilot uses `NOT_REQUIRED` and never collects money.
- Failure/cancel transitions are explicit and release inventory exactly once. No seat map/segment reuse; seat references are auto-assigned per coach and skip labels held by active bookings.

## Ownership & privacy
- Public catalog/search/availability requires no auth; create/list/detail/cancel booking requires `USER` (DB value `passengers`) and derives owner from session. Another user's booking ID returns `404`.
- Staff reads use separate operator/admin endpoints with scope checks and audit (not built yet).
- API authorization is mandatory; frontend route guards are UX only.
- Return only screen-required fields; never log OTP, tokens, passwords or full identity numbers. Booking passenger snapshots stay immutable even if saved profiles change.

## Indexes
- `bookings.bookingCode` unique; `bookings.userId + createdAt`; `bookings.idempotencyKey` unique per user/scope.
- `tickets.ticketNumber` unique; `tickets.bookingId` indexed/unique per ticket policy.
- `seatInventories.scheduleId + coachType` unique.
