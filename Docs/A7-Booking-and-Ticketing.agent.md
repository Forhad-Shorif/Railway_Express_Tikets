# A7 — Passenger Booking & Ticket Issuance

Read architecture carefully. This is the most sensitive business-logic phase; implement server-side correctness first.

## Goal
Authenticated USER can book seats for a searched train journey and retrieve their ticket.

## Passenger input
- fullName (required)
- age (optional if project policy permits)
- gender (optional)
- passenger count and coach type
Do not collect national ID/passport data unless a documented requirement exists. Never accept `userId`, fare, total amount, role, ticket status or availability from client as authoritative.

## Booking flow
1. Require authenticated USER.
2. Validate schedule, route segment, travel date and passenger count.
3. Recalculate fare on server.
4. Recheck and reserve inventory atomically.
5. Create booking with unique bookingCode and idempotency key.
6. MVP payment is mock/manual only and clearly labeled; do not integrate a real payment provider.
7. On successful mock confirmation, mark booking CONFIRMED and issue unique ticket number.
8. On failure/expiry/cancellation, release inventory exactly once.
9. Users may read only their own bookings/tickets; staff access uses separate authorized endpoints.

## Technical requirements
- Use MongoDB transaction when deployment uses replica set. For standalone MongoDB, use conditional atomic inventory updates and a carefully tested compensation path; document limitations.
- Prevent overselling under concurrent requests (`availableSeats >= requested` condition).
- Add unique indexes and idempotency handling.
- Define booking/payment/ticket status transitions; reject invalid transitions.
- Do not issue ticket for unconfirmed booking.
- Keep an audit trail for staff-driven status changes.

## Endpoints
- `POST /api/v1/bookings`
- `GET /api/v1/bookings` (current user's)
- `GET /api/v1/bookings/:id` (owner only)
- `GET /api/v1/tickets/:id` (owner only)
- optional MVP `POST /api/v1/bookings/:id/mock-confirm` guarded and clearly development-only

## Tests
- unauthenticated booking denied
- USER cannot read another user's booking
- insufficient inventory rejected
- two concurrent requests cannot oversell
- duplicate idempotency key does not duplicate booking
- failed/expired booking releases seats once
- ticket only exists after confirmation

## Acceptance
End-to-end booking rules pass tests. Document MVP payment limitation prominently. Report next prompt A8.


## V2 integration note (additive)
Use `ARCHITECTURE-MODULES/05-BOOKING-AND-MULTI-PASSENGER-SEAT-ALLOCATION.md`. Enforce 1–8 passengers, one passenger snapshot per passenger, one seat allocation per passenger, and coach-level selection. Prefer one coach when it satisfies the count; never split coaches without explicit user consent. Implement configurable expiring holds and segment overlap prevention. Use server fare calculation, payment verification, idempotent release/confirmation and notification events. MVP remains mock/manual; do not imply a real gateway.
