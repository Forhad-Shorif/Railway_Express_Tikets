# 06 — Database & Domain Test Cases

## Auth/profile
- Signup always USER even if request includes ADMIN/OPERATOR.
- Duplicate normalized email/phone rejected according to enabled login policy.
- Expired/reused verification/reset token rejected by Better Auth flow.
- Session revocation blocks subsequent protected API request.
- User A cannot read/update User B profile or passenger profile.
- Security event contains no password, OTP or session token.

## Railway master data
- Duplicate stationCode/trainNumber rejected.
- Coach code duplicate within same train rejected; same code on different trains allowed if policy permits.
- Seat number and row/column uniqueness enforced within coach.
- Route with missing station, duplicate stop order, non-increasing order or wrong endpoints rejected.
- Schedule with mismatched train/route/coach rejected.
- Capacity edit below existing held/confirmed allocations rejected.

## Search/availability
- Same station and reverse route rejected/empty.
- Only schedules on requested service date and active/bookable status returned.
- Coach class filter and direct-only behavior correct.
- A→B and B→C on same seat are non-overlapping; A→C conflicts with A→B and B→C under half-open intervals as defined.
- Expired HELD allocation does not block after release worker/state expiry; CONFIRMED blocks; RELEASED/EXPIRED do not.
- Coach-wise counts match exact active seat set and conflict query.

## Booking/concurrency
- Passenger count 1 and 8 accepted; 0 and 9 rejected.
- Passenger array count mismatch rejected.
- Exactly one allocation per passenger; duplicate seat within same booking rejected.
- Coach with fewer seats than requested is not selectable; multi-coach split requires explicit consent.
- Server ignores forged userId, amount, fare, role, payment status and availability.
- Concurrent same-seat overlapping requests: at most one hold succeeds.
- Concurrent non-overlapping route segments may both succeed.
- Idempotent retry returns same booking, not duplicate booking.
- Hold expiry racing with payment confirmation cannot confirm expired allocation.
- Failed payment/expiry/cancel releases allocation exactly once.
- Ticket not issued before confirmation.
- User cannot read another user's booking/ticket.

## Payment/refund
- Client cannot mark payment PAID.
- Invalid provider signature/reference rejected.
- Duplicate callback idempotent.
- Refund cannot exceed paid refundable amount; partial refunds reconcile.
- No card number/CVV/PIN/OTP stored.

## Notifications/support/RBAC
- Booking confirmation sends one in-app event and queues email only when configured.
- 24h/4h reminder jobs created once; optional 1h respects preference.
- Schedule change updates pending jobs and alerts affected users; cancellation cancels reminders and sends alert.
- Mark read/read-all affects only owner notifications.
- User cannot access another conversation; operator cannot access unassigned ticket or Admin finance/settings.
- Direct URL and direct API permission tests for all roles.
- Admin role changes and financial actions create audit logs.

## Test execution
Use unit tests for pure interval/fare/state functions, integration tests with a replica-set MongoDB for transactions and concurrency, Supertest for API authorization/validation, and Playwright for critical role-based UI journeys. A standalone MongoDB test run cannot prove transaction semantics.
