# Backend 06 — Passenger Data, Booking Lifecycle & Ownership

## Collection fields
### `bookings`
`_id`, unique `bookingCode`, `userId`, `scheduleId`, `fromStationId`, `toStationId`, `journeyDate`, `passengers[]`, `seatAssignments[]`, server-calculated `amount`, `status`, `paymentStatus`, `idempotencyKey`, `createdAt`, `updatedAt`, optional `expiresAt`.

### `tickets`
`_id`, `bookingId`, unique `ticketNumber`, `issuedAt`, `status`, immutable ticket snapshot needed for display/verification.

### `seatInventories` (MVP)
`_id`, `scheduleId`, `coachType`, `totalSeats`, `availableSeats`, `fare`, `version`. Unique compound index on `{ scheduleId: 1, coachType: 1 }`.

### Optional `savedPassengers`
Only add if the Stitch Saved Passengers page is in scope: `userId`, `fullName`, optional age/gender and only necessary identity fields, timestamps. Owner-scoped CRUD.

## Booking lifecycle
`DRAFT (client-only)` → server validates → inventory reserve → `PENDING_PAYMENT` (only if pending payment is implemented) → mock/manual confirmation → `CONFIRMED` → ticket issued. Failure/expiry/cancellation follows explicit transitions and releases inventory exactly once.

Allowed baseline statuses from architecture: `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED`. Payment states: use only supported MVP values (`NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `REFUNDED`); do not imply gateway settlement.

## Actions and ownership
- Search and schedule detail are public.
- Create booking: authenticated `USER`; user ID from session.
- Read list/detail/ticket: owner only.
- Cancel: owner only and only while policy permits; policy is project-defined, not official railway policy.
- Staff read: separate operator/admin endpoints with scope checks and audit.
- Saved passenger CRUD: owner only.
- Never allow frontend route guards to replace API authorization.

## Indexes
- `bookings.bookingCode` unique.
- `bookings.userId + createdAt` for user history.
- `bookings.idempotencyKey` unique within the appropriate user/scope.
- `tickets.ticketNumber` unique.
- `tickets.bookingId` index/unique according to one-ticket-per-booking policy.
- `seatInventories.scheduleId + coachType` unique.

## Privacy
Return only fields required by the screen. Do not log OTP, auth tokens, passwords or full identity numbers. Keep immutable passenger snapshots for a booking separate from later edits to saved passenger profiles.

## Current implementation status
**Not implemented yet.** No `bookings`, `tickets`, `seatInventories`, `savedPassengers` collections/models or lifecycle transitions exist. Only Better Auth-owned user/session/account/verification records are live via the MongoDB adapter. `/api/v1/me` returns the current session user only. Full target collection, index and validation rules are consolidated in Backend 12.
