# Backend 12 — Database Architecture & Integrity

> Target collection/index/integrity reference. Current schema: Backend 08. Modules: Backend 11.

## 1. Current state
- Native `mongodb` driver (`config/db.ts`): shared `MongoClient`, `db = client.db(env.mongoDbName)` (code fallback `Railway_Express`). Better Auth `mongodbAdapter(db, { transaction: false })` owns `user`, `session`, `account`, `verification` + indexes.
- Live `user` extensions: `phone` (optional), `role` (`"passengers"`, input disabled), `coverImage`, `status` (`"active"`), `payment` (boolean, default `false`).
- **Phase 1 MVP Mongoose models exist** in `src/models/` (districts, stations, trains, routes, schedules, seatInventories, bookings, tickets, auditLogs) via `config/mongoose.ts`. ADMIN master-data CRUD for districts/stations/trains is live and appends `auditLogs`. Below also lists extended/V2 target collections not modeled yet. Never duplicate/bypass Better Auth storage. App refs use Better Auth's user ID type; timestamps UTC.

## 2. Target collections
### Account & profile
| Collection | Key fields / rules |
|---|---|
| Better Auth user/session/account/verification | Adapter-owned; never recreate. Role/status exposed only through safe API/Better Auth controls. |
| `userProfiles` | `userId` unique, `fullName`, normalized phone/emergency contact, `preferences`. |
| `accountSecurityEvents` | `userId`, `eventType`, `occurredAt`, minimized IP/user-agent summary, `success`, `reasonCode`, `correlationId`; no secrets/OTP/tokens. |
| `passengerProfiles` (optional) | Saved passenger template: `userId`, `fullName`, `passengerType`, optional age/gender/contact, `isArchived`; no NID/passport by default. |

### Railway master data
| Collection | Key fields / rules |
|---|---|
| `districts` | `nameBn`, `nameEn`, `division`, `isActive`. |
| `stations` | Bilingual names, unique `stationCode`, `districtId`, `division`, `isActive`. |
| `trains` | Unique `trainNumber`, bilingual names, `trainType`, status, description, `isActive`. |
| `trainCoaches` | `trainId`, `coachCode`, `coachClass`, label, `seatCapacity`, `isActive`; unique `(trainId, coachCode)`. |
| `coachSeats` | `coachId`, `seatNumber`, row/column, optional `seatType`, `isActive`; unique `(coachId, seatNumber)` and `(coachId,row,column)`. |
| `routes` | Origin/destination station refs; `stops[{stationId, stopOrder, arrivalTime?, departureTime?, dayOffset, distanceKm?}]`; ≥2 active stations. |
| `schedules` | `trainId`, `routeId`, `journeyDate`, departure/arrival, `assignedCoachIds[]`, `status`, `createdBy`, timestamps; train/route/date compatible. |
| `scheduleCoachInventories` | `scheduleId`, `coachId`, `totalSeats`, `fareRules[]`, `status`; unique `(scheduleId, coachId)`. |

### Booking, payment & ticket
| Collection | Key fields / rules |
|---|---|
| `bookings` | Unique `bookingCode`, `userId`, `scheduleId`, from/to stations + stop orders, immutable `passengers[]` snapshots (sequence, `fullName`, `passengerType`, optional age/gender/contact, fare breakdown), contact snapshot, `passengerCount` 1–8, fare snapshot, `status`, `paymentStatus`, `idempotencyKey`, timestamps. |
| `seatAllocations` | `bookingId`, `passengerSequence`, schedule/coach/seat refs, `fromStopOrder`, `toStopOrder`, `status`, optional `holdExpiresAt`/`confirmedAt`; unique `(bookingId, passengerSequence)`. |
| `seatClaims` | Serialization helper: unique `(scheduleId, coachId, seatId)`, `version`, optional lease owner/until. |
| `payments` | `bookingId`, `provider` (`MOCK`/`MANUAL`), optional provider ref, amount, currency, `status`, verification fields, `idempotencyKey`, safe metadata. |
| `refunds` | `paymentId`, `bookingId`, amount, `reasonCode`, `status`, requested/processed by, timestamps. |
| `tickets` | `bookingId`, unique `ticketNumber`, `issuedAt`, `status`, safe render snapshot; issued only after confirmed booking. |

### Engagement, support & audit
| Collection | Key fields / rules |
|---|---|
| `wishlistItems` | Unique `(userId, targetType, targetId)`; owner-scoped. |
| `savedSearches` | `userId`, stored criteria, timestamps; never reserves seats. |
| `savedBookingRefs` (optional) | Unique `(userId, bookingId)`; reference only, not duplicate booking. |
| `travelPlans` | `userId`, title, optional `bookingId`, journey snapshot, reminder preferences, `status`; not ticket proof. |
| `notifications` | `userId`, event type, template keys, safe payload/ref, channel, `status`, `readAt`/`sentAt`, timestamps. |
| `notificationJobs` | `bookingId`, `scheduleId`, `reminderType`, `runAt`, `status`, `attemptCount`, unique `idempotencyKey`, `lastErrorCode`. |
| `supportTickets` | Requester id/role, category, subject, description, optional related booking, priority, `status`, optional assignee/scope, timestamps. |
| `conversations` / `messages` | Participants/roles, optional ticket link, scope, `lastMessageAt`; `conversationId`, `senderId`, bounded sanitized body, safe attachment metadata, read/delivered times. |
| `reviews` (optional) | User/booking/train refs, rating, bounded text; one per booking per policy. |
| `auditLogs` | Append-only: actor, action, entity type/id, `requestId`, timestamp, safe before/after. |

## 3. Relations & delete rules
- Stops reference station IDs in order; schedules belong to one train + route; allocations reference schedule/coach/seat consistently; payments/refunds are append-oriented history.
- Archive/status flag referenced master/service records. **Never cascade-delete** bookings, snapshots, allocations, payments, refunds, tickets, support records or audit logs. Hard delete only unreferenced test/demo data under explicit admin tooling.

## 4. Indexes & TTL
Verify Better Auth adapter indexes first; build app indexes via migration/startup discipline against existing data.

| Collection | Indexes |
|---|---|
| Profiles/security | `userProfiles.userId` unique; `passengerProfiles` `userId + isArchived + updatedAt desc`; security events `userId + occurredAt desc` |
| Master data | `stations`: `stationCode` unique, `isActive + districtId + nameEn`; `trains`: `trainNumber` unique, `isActive + status + trainType`; `trainCoaches`: `(trainId,coachCode)` unique, `trainId + isActive + coachClass`; `coachSeats`: `(coachId,seatNumber)` unique, `(coachId,row,column)` unique |
| Routes/schedules/inventory | routes origin + destination, `stops.stationId + stops.stopOrder`; schedules `journeyDate + status + trainId`, `routeId + journeyDate + status`; inventory `(scheduleId,coachId)` unique |
| Booking/seat | `bookings`: `bookingCode` unique, `userId + createdAt desc`, `scheduleId + fromStopOrder + toStopOrder + status`, partial unique `userId + idempotencyKey`; allocations: `(bookingId,passengerSequence)` unique, `scheduleId + coachId + seatId + status + holdExpiresAt`, `bookingId + status`; claims: `(scheduleId,coachId,seatId)` unique |
| Payment/ticket | payments `bookingId + createdAt desc`, partial unique provider+reference, unique `idempotencyKey`; refunds `paymentId + createdAt desc`; tickets `ticketNumber` unique, `bookingId` unique if one per booking |
| Saved items | `(userId,targetType,targetId)` unique; `userId + updatedAt desc`; `(userId,bookingId)` unique; `userId + journeyAt` |
| Notifications | `userId + createdAt desc`, `userId + readAt + createdAt desc`; jobs unique `idempotencyKey`, `status + runAt` |
| Support | `requesterId + createdAt desc`, `status + assignedTo + updatedAt desc`; participants + `lastMessageAt desc`; `conversationId + createdAt`; policy unique `bookingId + userId` for reviews |
| Audit | `entityType + entityId + createdAt desc`; `actorUserId + createdAt desc` |

- **TTL:** only disposable/retention-governed records (terminal notification payloads, short-lived challenges). Never TTL-delete bookings, tickets, payments, refunds, audit logs, active allocations or adapter sessions. TTL is asynchronous — expiry must conditionally release seats first.
- Indexes prevent duplicates only; interval overlap needs transactional recheck (or `seatClaims`).

## 5. Concurrency & state flow
- Candidate query: exact `scheduleId`, `coachId`, `seatId`, status `HELD`/`CONFIRMED`; `HELD` requires `holdExpiresAt > now`.
- Overlap predicate (half-open): `fromStopOrder < requestedTo && toStopOrder > requestedFrom`; adjacent segments may share a seat.
- Hold: validate schedule/route/coach/seat/passengers → compute fare → acquire claims → check overlaps → atomically insert booking + snapshots + allocations + payment attempt → release claims.
- Confirm: verify server/manual payment → ensure hold not expired → atomically confirm booking/allocations → issue ticket → enqueue notifications.
- Expiry/cancel/refund: idempotent, audited, inventory released exactly once; expired hold cannot be confirmed.

## 6. Validation checklist
- **Identity:** signup role forced `passengers`; privileged roles admin-only + audited; normalized unique email (phone unique only if phone login enabled); never store plaintext password/OTP/session token/CVV/PIN/full card; no NID/passport by default.
- **Railway:** unique station code/train number/coach per train/seat per coach; stops exist, unique increasing, match route endpoints; schedule train/route compatible, coaches active and belonging to train; capacity never below held/confirmed allocations.
- **Booking:** `passengerCount` 1–8 equals array length; exactly one allocation per passenger; seat belongs to assigned coach/train/schedule; valid segment order; unique booking code/idempotency; no overlapping unexpired `HELD`/`CONFIRMED`; client fare/status/availability/role ignored.
- **Payment/refund:** server-derived immutable amount/currency; unique provider ref where present; verify callback signature/state + idempotency; refund ≤ captured/refundable and cumulative partials checked transactionally.
- **Engagement/support:** unique reminder keys; reminders only for confirmed active bookings, recalculated/cancelled on changes; participant/scope check on every read/write; bounded sanitized messages; private validated attachments; duplicate review policy enforced.

## 7. Order, migration & tests
1. Connection conventions → 2. Better Auth extension (auth live) → 3. profiles/security events → 4. districts/stations → 5. trains/coaches/seats → 6. routes → 7. schedules/inventories → 8. passenger profiles → 9. bookings/claims/allocations → 10. payments/refunds/tickets → 11. wishlist/saved searches/plans → 12. notifications/jobs → 13. support/conversations/reviews → 14. audit/read models.
- Migrations in `apps/api/src/db/migrations`: inspect data → dedupe before unique indexes → batched backfills → staged rollout → never drop fields/collections without verification/approval → seed only labelled demo data.

**Required tests**
- Auth/profile: body role escalation ignored; duplicate email rejected; expired/reused verification/reset rejected; revoked session blocked; cross-user profile/passenger access blocked; no secrets in security events.
- Master data: duplicate station/train/coach/seat rejected; route missing station, duplicate/non-increasing order or wrong endpoints rejected; train/route/coach mismatch rejected; capacity below allocations rejected.
- Search/availability: same station or reverse rejected; inactive/unbookable dates excluded; class/direct filters; A→B + B→C same seat allowed while A→C conflicts; expired `HELD` ignored after release while `CONFIRMED` blocks; `RELEASED`/`EXPIRED` don't block.
- Booking/concurrency: 1–8 accepted, 0/9 rejected; count/array mismatch rejected; one allocation per passenger; duplicate seat rejected; forged userId/amount/role/payment ignored; concurrent overlapping same-seat → at most one hold; adjacent segments may both succeed; idempotent retry returns same booking; expiry race cannot confirm; release exactly once; ticket only after confirmation; cross-user booking/ticket blocked.
- Payment/notifications/support: client cannot mark PAID; invalid callback rejected; duplicate callback idempotent; refund ≤ refundable; no card secrets; confirmation creates one notification (+ email only when configured); reminders created once and updated/cancelled on schedule change/cancellation; mark-read owner-only; user cannot read another conversation; operator cannot see unassigned tickets/admin finance/settings; direct role/URL tests; admin actions audited.
- Run unit tests for interval/fare/state logic, replica-set MongoDB integration tests for transactions/concurrency, Supertest for API auth/validation, Playwright for role journeys. Standalone MongoDB cannot prove transaction semantics.
