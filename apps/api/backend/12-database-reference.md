# Backend 12 — Database Architecture & Integrity Reference

> Consolidated from the legacy `Docs/DATABASE-DOCUMENTATION` pack before its removal. Companion to Backend 08 (MVP index plan) and the current-as-built implementation notes in Backend 08/09/10.

## 1. Current implementation (as built)
- Driver: `mongodb` native driver via `config/db.ts`; single shared `MongoClient` + `db = client.db(env.mongoDbName)` (default DB name `Raylway_Express`).
- `connectToMongoDB()` called at server startup; on failure it logs and returns (server still boots so `/health` can respond; DB-dependent requests will fail).
- Better Auth uses `mongodbAdapter(db, { transaction: false })` — standalone-MongoDB-friendly, so multi-document transactions are not currently enabled for auth.
- Better Auth-owned collections currently created/managed by the adapter: `user`, `session`, `account`, `verification` (exact names adapter/version-defined; do not create duplicates).
- Better Auth `user` extension fields: `phone` (optional string), `role` (string, default `"passengers"`, input disabled), `coverImage` (optional), `status` (string, default `"active"`), `payment` (boolean default `false`).
- No application collections/Mongoose models exist yet. Target architecture below is the plan.

## 2. Database decisions
- MongoDB; original gap-analysis decision is **Mongoose only** for application models. Do not mix native-driver and Mongoose access for the same domain.
- Better Auth adapter owns native auth storage (`user`/`session`/`account`/`verification`); app code must not recreate or bypass it.
- Strict schemas, explicit enums, bounded strings/numbers, normalized identifiers, timestamps and DTO allowlists. Request input validated with Zod (planned); cross-document invariants enforced in services/transactions.
- Persist UTC instants; render `Asia/Dhaka`; keep route `dayOffset` for overnight journeys.

## 3. Canonical collections (target application model)
### Profiles / account
- `userProfiles`: `userId` (unique ref to Better Auth user), `fullName`, optional normalized `phone`, optional `emergencyContact`, `preferences` (locale, notification channels, reminder toggles), timestamps.
- `accountSecurityEvents`: `userId`, `eventType`, `occurredAt`, minimized IP metadata, `userAgentSummary`, `success`, `reasonCode`, `correlationId`; never secrets/OTP/tokens.
- `passengerProfiles` (optional): `userId`, `fullName`, `passengerType` enum, optional policy-driven `age`/`gender`/contact, `isArchived`; no NID/passport by default.

### Railway master data
- `districts`: `nameBn`, `nameEn`, `division`, `isActive`.
- `stations`: unique `stationCode`, bilingual names, `districtId`, `division`, `isActive`.
- `trains`: unique `trainNumber`, `nameBn`/`nameEn`, `trainType` enum, `status`, `description`, `isActive`.
- `trainCoaches`: `trainId`, `coachCode`, `coachClass`, `coachLabel`, `seatCapacity`, `isActive`; unique `(trainId, coachCode)`.
- `coachSeats`: `coachId`, `seatNumber`, `row`, `column`, optional `seatType`, `isActive`; unique `(coachId, seatNumber)` and `(coachId,row,column)`.
- `routes`: `routeName`, `originStationId`, `destinationStationId`, `stops[{stationId, stopOrder, arrivalTime?, departureTime?, dayOffset, distanceKm?}]` with unique strictly increasing stop order.
- `schedules`: `trainId`, `routeId`, `journeyDate`, `departureAt`, `arrivalAt`, `assignedCoachIds[]`, `status`, `createdBy`, timestamps; coach IDs must belong to train.
- `scheduleCoachInventories`: `scheduleId`, `coachId`, `totalSeats`, `fareRules[]`, `status`; unique `(scheduleId, coachId)`; availability derived from allocations (not trusted counter alone).

### Booking, allocation and ticket
- `bookings`: unique `bookingCode`, `userId`, `scheduleId`, `fromStationId`/`toStationId`, `fromStopOrder`/`toStopOrder`, embedded `passengers[]` snapshot (`sequence`, `fullName`, `passengerType`, optional `age`/`gender`/contact snapshot, optional `seatAllocationId`, `fareBreakdown`), `contactSnapshot`, `passengerCount` (1–8, matches array length), `fareSnapshot`, `status`, `paymentStatus`, `idempotencyKey`, timestamps.
- `seatAllocations`: `bookingId`, `passengerSequence`, `scheduleId`, `coachId`, `seatId`, `fromStopOrder`, `toStopOrder`, `status`, optional `holdExpiresAt`/`confirmedAt`, timestamps. Unique `(bookingId, passengerSequence)`; overlapping interval conflicts need transactional check, not a unique index.
- `seatClaims`: unique `(scheduleId, coachId, seatId)`, `version`, optional `leaseOwner`/`leaseUntil` — concurrency serialization helper only, not reservation truth.
- `payments`: `bookingId`, `provider` (MVP `MOCK`/`MANUAL`), optional `providerReference`, `amount`, `currency`, `status`, optional verification fields, `idempotencyKey`, safe metadata.
- `refunds`: `paymentId`, `bookingId`, `amount`, `reasonCode`, `status`, `requestedBy`, optional `processedBy`, timestamps.
- `tickets`: `bookingId`, unique `ticketNumber`, `issuedAt`, `status`, safe render snapshot/reference. Issued only after booking confirmation.

### Engagement / support / audit
- `wishlistItems`: `userId`, `targetType`, `targetId`, optional label, `createdAt`; unique `(userId,targetType,targetId)`.
- `savedSearches`: `userId`, origin/destination/date/class/passenger count criteria, timestamps; repeat action re-validates live data and does not reserve seats.
- `savedBookingRefs` (optional): unique `(userId, bookingId)` reference to an existing booking, not a duplicate booking.
- `travelPlans`: `userId`, title, optional `bookingId`, journey snapshot, reminder preferences, status; not proof of ticket.
- `notifications`: `userId`, event type, template keys, safe payload/reference, channel, status, `readAt`, `sentAt`, timestamps.
- `notificationJobs`: persisted reminder/delivery jobs (`bookingId`, `scheduleId`, reminder type, `runAt`, status, attempt count, unique `idempotencyKey`, last error code); do not rely only on in-process timers.
- `supportTickets`: `requesterId`, `requesterRole`, category, subject, description, optional related booking, priority, status, optional `assignedTo`/scope, timestamps. Reports can share this collection as a subtype.
- `conversations` / `messages`: participants/roles, optional ticket link, scope; message body bounded/sanitized, optional safe attachment metadata; participant/scope checks on every read/write.
- `reviews` (optional): post-journey only, unique per booking/policy.
- `auditLogs`: actor, action, entity type/id, request id, timestamp, safe before/after metadata; append-only.

## 4. Relationships and delete behavior
```mermaid
erDiagram
  AUTH_USER ||--o| USER_PROFILE : has
  AUTH_USER ||--o{ PASSENGER_PROFILE : saves
  AUTH_USER ||--o{ BOOKING : creates
  TRAIN ||--o{ TRAIN_COACH : contains
  TRAIN_COACH ||--o{ COACH_SEAT : defines
  TRAIN ||--o{ SCHEDULE : operates
  ROUTE ||--o{ SCHEDULE : scheduled_on
  SCHEDULE ||--o{ BOOKING : booked_for
  BOOKING ||--|{ SEAT_ALLOCATION : allocates
  COACH_SEAT ||--o{ SEAT_ALLOCATION : seat
  BOOKING ||--o{ PAYMENT : paid_by
  PAYMENT ||--o{ REFUND : may_refund
  BOOKING ||--o| TICKET : issues
  SUPPORT_TICKET ||--o{ CONVERSATION : linked
  CONVERSATION ||--o{ MESSAGE : contains
```
- App references use the actual Better Auth user ID type produced by the configured adapter.
- Booking passengers are embedded immutable snapshots; optional passenger profiles are templates only.
- Route stops embedded ordered refs to stations; schedule belongs to one train+route; seat allocations reference schedule/coach/seat consistently.
- Payments/refunds are append-oriented financial history — never overwrite history when refunding.
- Archive/status flags for referenced stations/trains/coaches/routes/schedules. **Never cascade-delete** bookings, passenger snapshots, allocations, payments, refunds, tickets, support records or audit logs. Hard delete only unreferenced test/demo records under explicit admin tooling.

## 5. Index plan (logical requirements)
Verify Better Auth-managed indexes from installed adapter/version; build app indexes via migration/startup discipline and test uniqueness against existing data first.

| Collection | Index (purpose) |
|---|---|
| Better Auth user | normalized email unique (adapter-managed); optional phone unique partial only if phone login enabled |
| Better Auth session | `userId + expiresAt` (adapter-managed) |
| `userProfiles` | `userId` unique |
| `accountSecurityEvents` | `userId + occurredAt desc` |
| `passengerProfiles` | `userId + isArchived + updatedAt desc` |
| `stations` | `stationCode` unique; `isActive + districtId + nameEn` |
| `trains` | `trainNumber` unique; `isActive + status + trainType` |
| `trainCoaches` | `(trainId, coachCode)` unique; `trainId + isActive + coachClass` |
| `coachSeats` | `(coachId, seatNumber)` unique; `(coachId, row, column)` unique |
| `routes` | `originStationId + destinationStationId`; `stops.stationId + stops.stopOrder` |
| `schedules` | `serviceDate/journeyDate + status + trainId`; `routeId + date + status` |
| `scheduleCoachInventories` | `(scheduleId, coachId)` unique |
| `seatClaims` | `(scheduleId, coachId, seatId)` unique |
| `seatAllocations` | `(bookingId, passengerSequence)` unique; `scheduleId + coachId + seatId + status + holdExpiresAt`; `bookingId + status` |
| `bookings` | `bookingCode` unique; `userId + createdAt desc`; `scheduleId + fromStopOrder + toStopOrder + status`; `userId + idempotencyKey` unique partial |
| `payments` | `bookingId + createdAt desc`; `provider + providerReference` unique partial where present; `idempotencyKey` unique |
| `refunds` | `paymentId + createdAt desc` |
| `tickets` | `ticketNumber` unique; `bookingId` unique if one ticket per booking |
| `wishlistItems` | `(userId, targetType, targetId)` unique |
| `savedSearches` | `userId + updatedAt desc` |
| `savedBookingRefs` | `(userId, bookingId)` unique |
| `travelPlans` | `userId + journeyAt` |
| `notifications` | `userId + createdAt desc`; `userId + readAt + createdAt desc` |
| `notificationJobs` | `idempotencyKey` unique; `status + runAt`; optional TTL on terminal payloads only |
| `supportTickets` | `requesterId + createdAt desc`; `status + assignedTo + updatedAt desc` |
| `conversations` / `messages` | `participantIds + lastMessageAt desc`; `conversationId + createdAt` |
| `reviews` | `bookingId + userId` unique per policy |
| `auditLogs` | `entityType + entityId + createdAt desc`; `actorUserId + createdAt desc` |

**TTL rules:** only disposable/retention-governed records (e.g. terminal notification payloads, short-lived challenges). Never TTL-delete bookings, tickets, payments, refunds, audit logs, active allocations or auth sessions managed by the adapter. TTL is asynchronous — never rely on it to release a seat; an expiry worker performs conditional release first.

## 6. Segment conflict query & concurrency
- Candidate query: exact `scheduleId`, `coachId`, `seatId`, status in `HELD`,`CONFIRMED`; for `HELD` require `holdExpiresAt > now`.
- Overlap condition (half-open intervals): `fromStopOrder < requestedTo && toStopOrder > requestedFrom`.
- Indexes narrow candidates but do not guarantee interval exclusion; use transactions (replica set) and/or per-seat `seatClaims` serialization. Production concurrency requires replica-set transactions.
- Booking create/hold flow: validate schedule/route/coach/seat + passenger count; compute fare; acquire seat claims; check overlapping allocations; insert booking + snapshots + allocations + payment attempt atomically; release claim locks.
- Confirmation: verify server-side/manual payment result; ensure hold not expired; transition booking/allocations atomically; issue ticket; enqueue notifications.
- Expiry/cancel/refund flows idempotent and audited; release inventory exactly once.

## 7. Validation & integrity rules
### Identity/profile
- Better Auth owns credentials, hashing, sessions, verification.
- Signup role forced to passenger/`USER`; privileged role assignment only by ADMIN and audited.
- Email/phone normalization & uniqueness per enabled login methods.
- Never persist plaintext password, OTP, session token, CVV, PIN or full card number.
- Do not require NID/passport by default.

### Railway data
- Unique station code, train number, coach code within train, seat number within coach.
- Route stop station refs must exist; `stopOrder` unique and strictly increasing; endpoints match first/last stops; origin precedes destination.
- Schedule train/route compatible; assigned coaches belong to train and active.
- Capacity changes cannot drop below held/confirmed allocations or silently remove allocated seats.

### Booking/allocation
- Passenger count integer 1–8; array length equals count.
- Exactly one allocation per passenger; `passengerSequence` unique within booking.
- Allocated seat belongs to assigned coach; coach belongs to scheduled train.
- `fromStopOrder < toStopOrder`; both stops exist on schedule route.
- Duplicate booking code/idempotency key rejected; same seat/schedule cannot have overlapping unexpired HELD/CONFIRMED intervals.
- Expired hold cannot be confirmed (`holdExpiresAt > now` checked in same transaction/transition).
- Booking cannot be confirmed before trusted server payment verification or explicitly authorized manual confirmation.
- Client-supplied `userId`, role, amount, fare, status, availability, payment verification are never authoritative.

### Payment/refund
- Amount/currency server-derived and immutable in booking fare snapshot.
- Provider reference unique where present; verify callback signature/state + idempotency; store only safe refs/masked metadata.
- Refund cannot exceed captured/refundable balance; partial refunds cumulative and transactionally checked.

### Notification/support
- Unique reminder job idempotency keys; schedule only confirmed active bookings; recalculate on schedule change; cancel/invalidate on cancellation.
- Support/conversation access checks requester, participants and operator scope every time; message content bounded/sanitized; attachments private and validated.

## 8. Implementation order
| Step | Module/collections | Depends on | Exit checks |
|---|---|---|---|
| 1 | Mongo connection, schema conventions (Mongoose decision pending) | foundation | config validation, connection test |
| 2 | Better Auth adapter schema inspection + role extension | 1 | signup passenger-only, session tests (partially done; see Backend 13) |
| 3 | `userProfiles`, `accountSecurityEvents` | 2 | owner checks, safe security events |
| 4 | `districts`, `stations` | 1 | unique station code, valid refs |
| 5 | `trains`, `trainCoaches`, `coachSeats` | 4 | capacity/layout integrity |
| 6 | `routes` ordered stops | 4–5 | stop order/direction tests |
| 7 | `schedules`, `scheduleCoachInventories` | 5–6 | train-route-coach compatibility |
| 8 | `passengerProfiles` | 3 | owner-scoped profiles |
| 9 | `bookings`, `seatClaims`, `seatAllocations` | 7–8 | segment conflict/concurrency tests |
| 10 | `payments`, `refunds`, `tickets` | 9 | server verification, ticket after confirmation |
| 11 | wishlist/saved searches/saved refs/travel plans | 3–7,9 | owner isolation |
| 12 | `notifications`, `notificationJobs` | 9–10 | dedupe, retry, reschedule/cancel |
| 13 | `supportTickets`, `conversations`, `messages`, `reviews` | 3,9 | participant/scope tests |
| 14 | `auditLogs`, reports/read models | relevant modules | immutable audit/permissions |

Migration discipline: keep versioned index/migration scripts under `apps/api/src/db/migrations` (or documented equivalent); inspect existing data before index changes; backfill in batches; never drop fields/collections until verified/approved; run unique indexes in staging first; seed only clearly labelled demo data; keep changes backward-compatible where possible.

## 9. Required test cases
- **Auth/profile:** signup always passenger even if body sends admin/operator; duplicate normalized email/phone rejected; expired/reused verification/reset rejected; revoked session blocked; User A cannot read/update User B profile/passenger profile; security events contain no secrets.
- **Master data:** duplicate station/train/coach/seat rejected; route with missing station/duplicate or non-increasing stop order/wrong endpoints rejected; mismatched schedule train/route/coach rejected; capacity below allocations rejected.
- **Search/availability:** same station/reverse route rejected/empty; only active bookable date schedules; coach filter/direct-only correct; A→B + B→C on same seat non-overlapping allowed while A→C conflicts with both; expired HELD does not block after release/state expiry while CONFIRMED blocks; RELEASED/EXPIRED do not block.
- **Booking/concurrency:** 1 and 8 passengers accepted, 0 and 9 rejected; array/count mismatch rejected; one allocation per passenger; duplicate seat in booking rejected; too-small coach not selectable; multi-coach split requires consent; forged userId/amount/role/payment/availability ignored; concurrent same-seat overlapping requests → at most one hold; concurrent non-overlapping segments may both succeed; idempotent retry returns same booking; hold expiry racing confirmation cannot confirm expired allocation; failed payment/expiry/cancel releases exactly once; ticket not issued before confirmation; User A cannot read User B booking/ticket.
- **Payment/refund:** client cannot mark PAID; invalid provider signature/reference rejected; duplicate callback idempotent; refund cannot exceed paid refundable amount; no card secrets stored.
- **Notifications/support/RBAC:** booking confirmation creates one in-app event and queues email only when configured; 24h/4h reminders created once (optional 1h respects preference); schedule change updates pending jobs and alerts affected users; cancellation cancels reminders/alerts; mark-read owner-only; User cannot see another conversation; operator cannot see unassigned ticket or admin finance/settings; direct URL/API permission tests all roles; admin role changes/financial actions audited.

Execution: pure interval/fare/state functions unit-tested; integration tests with replica-set MongoDB for transactions/concurrency; Supertest for API authorization/validation; Playwright for role journeys. Standalone MongoDB test runs cannot prove transaction semantics.
