# 05 — Booking & Multiple-Passenger Seat Allocation

## Booking contract
Authenticated `USER` can request 1–8 passengers. Passenger count equals passenger form count and final allocation count. Each passenger receives exactly one seat. The account holder may book for other passengers. Passenger details are copied into immutable booking snapshots.

## Coach selection
For a requested count N, a coach is selectable only if it has at least N currently available seats for the exact schedule and route segment. Prefer one coach if it can satisfy N. If user explicitly chooses split-coach mode, allocate across selected coaches and show the split before hold. Never silently split. A coach with fewer than N seats is not selectable in single-coach mode.

## Booking form
Journey and coach selection; 1–8 passenger forms (`fullName`, `passengerType`, policy-dependent age/gender, seat preference/seat selection); contact (`contactName`, `phone`, `email`); fare review. The server calculates base fare, passenger fare, service fee, discount, total and currency. Client amount is ignored.

## Seat hold and state
Allocation states: `HELD`, `CONFIRMED`, `RELEASED`, `EXPIRED`, `CANCELLED`. Hold expiry is configurable. Payment success only after server-side verification transitions booking and allocations to confirmed; payment failure or expiry releases seats exactly once. Expiry worker must recheck current state and use idempotent conditional updates.

Booking states: `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED`. Payment states: `PENDING`, `PAID`, `FAILED`, `REFUND_PENDING`, `REFUNDED`, `NOT_REQUIRED` where applicable. Ticket issuance only after confirmed booking.

## Atomicity and overlap
Use MongoDB transaction on replica-set deployments. For each `(scheduleId, coachId, seatId)`, serialize competing claims with a seat-claim/version document or equivalent atomic conditional update; inside the transaction re-query overlapping unexpired HELD/CONFIRMED allocations. A unique key can prevent duplicate claim rows but cannot alone enforce arbitrary interval overlap. Add idempotency key unique per user/action. On any partial failure, abort transaction or execute a tested compensation path.

## Fare and payment
Fare is server-derived from schedule, route segment, coach class and passenger fare policy. Persist a fare breakdown snapshot in booking. MVP payment is mock/manual only. Payment verification is a trusted server-side adapter result or audited authorized manual action; never accept browser `PAID`. Do not store PAN, CVV, PIN or OTP. Refunds are separately tracked and do not rewrite historical payment events.

## APIs
`POST /api/v1/bookings` (create + hold), `GET /api/v1/bookings`, `GET /api/v1/bookings/:id`, `POST /api/v1/bookings/:id/payment-intent` (MVP placeholder only if documented), `POST /api/v1/bookings/:id/mock-confirm` (development-only), `POST /api/v1/bookings/:id/cancel`, `GET /api/v1/bookings/:id/passengers`, `GET /api/v1/tickets/:id`. Staff endpoints remain under operator/admin namespaces and enforce scope.

## Edge cases and tests
1 and 8 passengers; 0 or 9 rejected; duplicate seat in same request; insufficient coach capacity; split requires consent; route overlap; adjacent segments; concurrent same-seat holds; idempotent retry; hold expiry race; payment failure; unverified payment callback; cancellation after confirmation; refund partial/failure; passenger count mismatch; user attempts another user's booking; schedule cancelled after hold; coach deactivated after schedule creation.
