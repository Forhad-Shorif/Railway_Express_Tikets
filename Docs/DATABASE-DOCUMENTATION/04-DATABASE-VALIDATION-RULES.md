# 04 — Database Validation & Integrity Rules

## Global schema rules
Use strict Mongoose schemas, explicit enums, bounded strings/numbers, normalized identifiers, timestamps and DTO allowlists. Validate request input with Zod and validate cross-document invariants in services/transactions. MongoDB schema validation may add a second line of defense but does not replace service rules.

## Identity/profile
- Better Auth owns credentials, password hashing, sessions and verification.
- Signup role forced to USER; privileged role assignment requires ADMIN and audit.
- Email/phone normalization and uniqueness follow enabled login methods.
- Never persist plaintext password, OTP, session token, CVV, PIN or full payment card number.
- Do not require NID/passport by default.

## Railway data
- Unique stationCode/trainNumber/coachCode-within-train/seatNumber-within-coach.
- Route stop station references must exist; stopOrder is unique and strictly increasing.
- Route endpoints match first/last stops; from sequence precedes to sequence.
- Schedule train and route must be compatible; assigned coaches belong to train and are active.
- Capacity changes cannot reduce below held/confirmed allocation counts or silently remove allocated seats.

## Booking and allocation
- Passenger count integer 1–8; passengers array length equals count.
- Exactly one allocation per passenger; allocation passengerSequence unique within booking.
- All selected seats belong to assigned coach; coach belongs to scheduled train.
- `fromStopOrder < toStopOrder`; both stops must exist on schedule route.
- Duplicate bookingCode and idempotency key are rejected.
- Same seat/schedule cannot have overlapping unexpired HELD or CONFIRMED intervals.
- Expired hold cannot be confirmed. Confirm service checks `holdExpiresAt > now` in same transaction/state transition.
- Booking cannot be confirmed until trusted server-side payment verification or explicitly authorized manual confirmation.
- Booking and allocation counts/statuses transition atomically; release/expire/cancel operations are idempotent.
- Client-submitted userId, role, amount, fare, status, availability and payment verification are never authoritative.

## Payment/refund
- Amount/currency are server-derived and persisted as immutable booking fare snapshot.
- Payment provider reference unique where present; webhook/callback verification checks signature/provider state and idempotency.
- Store only safe provider references and masked metadata; never card secrets.
- Refund amount cannot exceed captured/paid refundable balance; partial refunds are cumulative and transactionally checked.

## Notification/support
- Reminder job idempotency key unique; only confirmed active booking reminders are scheduled.
- Schedule change recalculates reminders; cancellation invalidates pending reminders.
- Support ticket/conversation access checks requester, participants and operator scope on every operation.
- Message content bounded and sanitized; attachment metadata validated and private.

## Required integrity checks before commit
Use transaction for multi-document create/confirm/cancel flows. Re-read current schedule status, hold expiry, allocation conflicts and payment state inside transaction. On transaction retry, use deterministic idempotency keys. If using standalone MongoDB fallback, explicitly document weaker guarantees and use a tested single-document atomic claim/compensation approach; production booking concurrency should use a replica set.
