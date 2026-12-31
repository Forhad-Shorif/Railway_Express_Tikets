# Backend 08 — Database Schema & Index Plan

## Database choice
Use MongoDB with Mongoose as specified by the architecture docs. Do not mix native-driver collection access and Mongoose models for the same domain. Better Auth uses its supported MongoDB adapter and owns its internal auth schema.

## MVP application collections
| Collection | Key fields | Purpose |
|---|---|---|
| `districts` | `nameBn`, `nameEn`, `division`, `isActive` | District reference |
| `stations` | `nameBn`, `nameEn`, `stationCode`, `districtId`, `division`, `isActive` | Real station master |
| `trains` | `trainNumber`, names, `trainType`, `coachTypes`, `isActive` | Train master |
| `routes` | `trainId`, ordered `stops[]` | Train route and station sequence |
| `schedules` | `trainId`, `routeId`, `serviceDate`, `departureAt`, `arrivalAt`, `status` | Per-date service |
| `seatInventories` | `scheduleId`, `coachType`, capacity, availability, fare, version | MVP class-level availability |
| `bookings` | `bookingCode`, `userId`, schedule/segment, passengers, amount, statuses | Reservation record |
| `tickets` | `bookingId`, `ticketNumber`, `issuedAt`, status | Issued ticket |
| `auditLogs` | actor, action, entity, timestamp, metadata | Staff activity history |

## Better Auth data
Better Auth owns its user/session/account/verification storage. Extend the user schema for role only through the installed version's supported configuration. Never invent Better Auth internal collection fields or duplicate its session system.

## V2 collections (not automatic MVP scope)
`passengerProfiles`/`savedPassengers`, `trainCoaches`, `coachSeats`, `seatAllocations`, `payments`, `refunds`, `notifications`, `supportTickets`, `systemSettings`. Add only after the corresponding feature and lifecycle are approved.

## Index plan
- `stations.stationCode`: unique.
- `trains.trainNumber`: unique.
- `routes.trainId`: query index.
- `schedules.serviceDate + trainId`: compound search index.
- `seatInventories.scheduleId + coachType`: unique.
- `bookings.bookingCode`: unique.
- `bookings.userId + createdAt`: user history.
- `tickets.ticketNumber`: unique.
- `auditLogs.createdAt`, plus actor/entity filters as needed.

## Consistency and timestamps
Persist UTC dates; render in `Asia/Dhaka`. Include `dayOffset` in route stop time modelling for overnight journeys. Use ObjectId references and validate existence/active status. Keep passenger snapshots immutable after booking confirmation.

## Segment-seat V2 note
The gap analysis discusses coach/seat-level segment allocation using `[fromStopOrder, toStopOrder)` intervals. A unique index alone cannot prevent overlapping intervals for the same seat. Do not claim this model is implemented unless transactional overlap checks and concurrency tests exist.

## Current implementation status (as built)
- **No Mongoose models yet**; the database layer currently uses the native `mongodb` driver (`config/db.ts`: shared `MongoClient`, `db = client.db(env.mongoDbName)`, default DB name `Raylway_Express`, startup `connectToMongoDB()` logs failure but does not crash boot).
- Better Auth uses `mongodbAdapter(db, { transaction: false })`; adapter owns `user`/`session`/`account`/`verification` records and their indexes. No custom auth collections are created.
- Live Better Auth `user` extension fields: `phone` (optional string), `role` (string default `"passengers"`, input disabled), `coverImage` (optional), `status` (string default `"active"`), `payment` (boolean default `false`). Adapter creates its own session/account indexes (e.g. session token/userId indexes); do not duplicate them.
- No application collections (`districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`, `bookings`, `tickets`, `auditLogs`, etc.) exist yet. Target schema, relationships, index plan, validation and test cases are consolidated in Backend 12.
