# Backend 06 — Passenger Data, Booking Lifecycle & Ownership

**Status:** Models only. Phase 1 `bookings`, `tickets`, `seatInventories` Mongoose models exist in `src/models/`; no booking lifecycle services/routes or `savedPassengers` model exist, and only Better Auth's adapter data is live.

## Collections
### `bookings`
`_id`, unique `bookingCode`, `userId`, `scheduleId`, `fromStationId`, `toStationId`, `journeyDate`, `passengers[]` (immutable snapshots), `seatAssignments[]`, server-calculated `amount`, `status`, `paymentStatus`, `idempotencyKey`, `createdAt`, `updatedAt`, optional `expiresAt`.

### `tickets`
`_id`, `bookingId`, unique `ticketNumber`, `issuedAt`, `status`, immutable display/verification snapshot. Issued only after booking confirmation.

### `seatInventories` (MVP)
`_id`, `scheduleId`, `coachType`, `totalSeats`, `availableSeats`, `fare`, `version`; unique `(scheduleId, coachType)`.

### Optional `savedPassengers`
Only if the Stitch Saved Passengers page is approved: `userId`, `fullName`, optional age/gender and minimum identity fields, timestamps; owner-scoped CRUD.

## Lifecycle
`DRAFT` (client-only) → server validation → inventory reserve → `PENDING_PAYMENT` (only if pending payment exists) → mock/manual confirmation → `CONFIRMED` → ticket issued.

- Booking states: `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED`.
- Payment states (only supported MVP values): `NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `REFUNDED`; never imply gateway settlement.
- Failure/expiry/cancel transitions are explicit and release inventory exactly once.

## Ownership & privacy
- Search/schedule detail public; create booking requires `USER`.
- List/detail/ticket/cancel/saved passengers: owner only, derived from session.
- Staff reads use separate operator/admin endpoints with scope checks and audit.
- API authorization is mandatory; frontend route guards are UX only.
- Return only screen-required fields; never log OTP, tokens, passwords or full identity numbers. Booking passenger snapshots stay immutable even if saved profiles change.

## Indexes
- `bookings.bookingCode` unique; `bookings.userId + createdAt`; `bookings.idempotencyKey` unique per user/scope.
- `tickets.ticketNumber` unique; `tickets.bookingId` indexed/unique per ticket policy.
- `seatInventories.scheduleId + coachType` unique.
