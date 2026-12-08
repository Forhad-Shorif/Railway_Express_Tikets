# 01 — Final Database Architecture

## Database decisions
MongoDB + Mongoose is the sole application ODM. Better Auth's MongoDB adapter owns native authentication storage. Its exact internal collection names/schema depend on installed Better Auth version and adapter configuration; inspect generated/official schema before deployment. Do not create duplicate custom `users`, `sessions`, `verificationTokens` or `passwordResetTokens` if these duplicate adapter-managed records.

## Canonical collections
### Better Auth-managed (adapter-owned)
- Auth user record with supported `role` extension (`USER` default), verified email and adapter-required fields.
- Session records.
- Account/credential records.
- Verification records for email/password reset as supported by Better Auth.

### Application-owned
1. `userProfiles` — app profile/preferences/emergency contact, keyed by Better Auth user ID.
2. `accountSecurityEvents` — minimized login/security event history and lockout audit (no secrets/OTP).
3. `passengerProfiles` — optional saved passenger profiles owned by a user.
4. `districts` — district metadata, not a station substitute.
5. `stations` — station master.
6. `trains` — stable train master.
7. `trainCoaches` — coach master/configuration per train.
8. `coachSeats` — stable seat layout per coach.
9. `routes` — route master with ordered station stops.
10. `schedules` — dated service instance and assigned coaches.
11. `scheduleCoachInventories` — schedule-specific coach seat capacity/status/fare snapshot if needed; avoid storing a competing availability truth.
12. `seatClaims` — atomic per schedule/coach/seat serialization/version document (implementation mechanism).
13. `bookings` — booking header, contact, passenger snapshots, fare snapshot and state.
14. `seatAllocations` — one passenger-seat allocation with schedule/coach/seat/segment/status/hold expiry.
15. `payments` — payment attempt/verification event summary; no card credentials.
16. `refunds` — refund request/decision/settlement lifecycle.
17. `tickets` — issued ticket references only after booking confirmation.
18. `wishlistItems` — favorites.
19. `savedSearches` — reusable criteria.
20. `savedBookingRefs` — optional user pin/reference to existing booking, not a booking duplicate.
21. `travelPlans` — user itinerary/planning records.
22. `notifications` — in-app notification inbox.
23. `notificationJobs` — persisted reminder/delivery jobs and retry state.
24. `supportTickets` — support/report lifecycle; report types can share this collection.
25. `conversations` — participants/scope.
26. `messages` — conversation messages.
27. `reviews` — post-journey review records if enabled.
28. `auditLogs` — privileged and sensitive state transitions.

## Key schema field groups
Field types below use Mongoose conventions: ObjectId refs, String, Number, Boolean, Date, Mixed only for tightly bounded safe metadata, and embedded subdocuments. Every schema uses timestamps where lifecycle tracking matters, strict mode, explicit enums, max lengths and DTO output shaping.

### User profile
`userProfiles`: `userId:ObjectId/String ref BetterAuthUser` required unique; `fullName:String` required; `phone:String` optional/normalized if auth does not own it; `emergencyContact:{name:String,phone:String,relationship:String?}` optional; `preferences:{locale:String,notificationChannels:String[],reminders:{24h:Boolean,4h:Boolean,1h:Boolean}}`; `createdAt/updatedAt:Date`.

### Passenger profile
`passengerProfiles`: `userId` required; `fullName` required; `passengerType` enum required; `age:Number` optional policy-driven; `gender:String` optional policy-driven; `contact:{phone,email}` optional; `isArchived:Boolean=false`. No NID/passport by default.

### Railway master data
`stations`: `stationCode` unique required, `nameBn/nameEn` required, `division` required if defined by master data, `districtId` optional ref, `isActive=true`.
`trains`: `trainNumber` unique required, `nameBn/nameEn`, `trainType` enum, `status`, `description`, `isActive`.
`trainCoaches`: `trainId` ref, `coachCode`, `coachClass`, `coachLabel`, `seatCapacity:Number`, `isActive`; unique `(trainId,coachCode)`.
`coachSeats`: `coachId`, `seatNumber`, `row`, `column`, `seatType?`, `isActive`; unique `(coachId,seatNumber)` and `(coachId,row,column)`.
`routes`: `routeName`, `originStationId`, `destinationStationId`, `stops:[{stationId,stopOrder,arrivalTime?,departureTime?,dayOffset,distanceKm?}]`; strict increasing order.
`schedules`: `trainId`, `routeId`, `journeyDate`, `departureAt`, `arrivalAt`, `assignedCoachIds[]`, `status`, `createdBy`, timestamps.
`scheduleCoachInventories`: `scheduleId`, `coachId`, `totalSeats`, `fareRules[]`, `status`; unique `(scheduleId,coachId)`. Availability is derived from allocations, not trusted counter alone.

### Booking and allocation
`bookings`: `bookingCode` unique; `userId`; `scheduleId`; `fromStationId`, `toStationId`, `fromStopOrder`, `toStopOrder`; `passengers:[{sequence,fullName,passengerType,age?,gender?,contactSnapshot?,seatAllocationId?,fareBreakdown}]`; `contactSnapshot`; `passengerCount`; `fareSnapshot:{currency,baseFare,serviceFee,discount,total}`; `status`; `paymentStatus`; `idempotencyKey`; timestamps. Enforce 1–8 and passenger count equals array length.
`seatAllocations`: `bookingId`, `passengerSequence`, `scheduleId`, `coachId`, `seatId`, `fromStopOrder`, `toStopOrder`, `status`, `holdExpiresAt?`, `confirmedAt?`, timestamps. Unique `(bookingId,passengerSequence)`; interval conflict requires transactional logic beyond indexes.
`seatClaims`: unique `(scheduleId,coachId,seatId)`, `version`, optional `leaseOwner`, `leaseUntil`; use only as concurrency serialization primitive, not business reservation truth.

### Payment and ticket
`payments`: `bookingId`, `provider` (MVP `MOCK`/`MANUAL`), `providerReference?`, `amount`, `currency`, `status`, `verifiedAt?`, `verifiedBy?`, `idempotencyKey`, safe metadata. `refunds`: `paymentId`, `bookingId`, `amount`, `reasonCode`, `status`, `requestedBy`, `processedBy?`, timestamps. `tickets`: `bookingId`, `ticketNumber` unique, `issuedAt`, `status`, safe render snapshot/reference.

### Other features
Wishlist/saved search/travel plan records are owner-scoped. Notifications and jobs include event/channel/status/idempotency. Support tickets/conversations/messages enforce participants and operator scope. Reviews reference confirmed completed booking and user. Audit logs store safe before/after diffs and actor/request IDs.

## Relationships
See `02-COLLECTION-RELATIONSHIPS.md`. Do not cascade-delete historical bookings, allocations, payments, refunds, tickets or audit logs when master records are archived.

## Data integrity and transaction boundary
Booking create/hold: validate schedule/route/coach/seat and passenger count; calculate fare; acquire per-seat claims; query overlapping HELD/CONFIRMED allocations; insert booking + passenger snapshots + allocations + payment attempt in transaction; release claim locks. Confirmation: verify trusted payment result; ensure hold has not expired; transition booking and allocations atomically; issue ticket; enqueue notifications. Expiry/cancel/refund flows are idempotent and audited.
