# Backend 08 — Database Schema & Index Plan

**Status:** No Mongoose models or application collections yet. Better Auth uses the native `mongodb` driver (`config/db.ts`).

## Current database layer
- Shared `MongoClient` + `db = client.db(env.mongoDbName)`; default DB name `Raylway_Express`.
- `connectToMongoDB()` runs at startup; failure logs and returns so `/health` can respond.
- Better Auth `mongodbAdapter(db, { transaction: false })` owns `user`/`session`/`account`/`verification` and their indexes.
- Live `user` extensions: `phone` (optional), `role` (default `"passengers"`, input disabled), `coverImage` (optional), `status` (default `"active"`), `payment` (boolean, default `false`).

## Database decision
Target architecture uses **Mongoose only** for application models; do not mix native-driver and Mongoose access for the same domain. Better Auth owns its auth schema via the adapter — never recreate its collections.

## MVP collections (target)
| Collection | Key fields | Purpose |
|---|---|---|
| `districts` | `nameBn`, `nameEn`, `division`, `isActive` | District reference |
| `stations` | `nameBn`, `nameEn`, `stationCode`, `districtId`, `division`, `isActive` | Station master |
| `trains` | `trainNumber`, names, `trainType`, `coachTypes`, `isActive` | Train master |
| `routes` | `trainId`, ordered `stops[]` | Route/stop sequence |
| `schedules` | `trainId`, `routeId`, `serviceDate`, `departureAt`, `arrivalAt`, `status` | Per-date service |
| `seatInventories` | `scheduleId`, `coachType`, capacity, availability, fare, `version` | MVP class-level availability |
| `bookings` | `bookingCode`, `userId`, schedule/segment, passengers, amount, statuses | Reservation |
| `tickets` | `bookingId`, `ticketNumber`, `issuedAt`, `status` | Issued ticket |
| `auditLogs` | actor, action, entity, timestamp, metadata | Staff activity |

V2 only after approval: `passengerProfiles`/`savedPassengers`, `trainCoaches`, `coachSeats`, `seatAllocations`, `payments`, `refunds`, `notifications`, `supportTickets`, `systemSettings`.

## Index plan (MVP)
- `stations.stationCode` unique.
- `trains.trainNumber` unique.
- `routes.trainId`.
- `schedules.serviceDate + trainId`.
- `seatInventories.scheduleId + coachType` unique.
- `bookings.bookingCode` unique; `bookings.userId + createdAt`.
- `tickets.ticketNumber` unique.
- `auditLogs.createdAt` + actor/entity filters as needed.

## Consistency
- Persist UTC; render `Asia/Dhaka`; keep route `dayOffset` for overnight journeys.
- Use ObjectId refs and validate existence/active status.
- Passenger snapshots immutable after booking confirmation.
- Segment-seat V2 uses `[fromStopOrder, toStopOrder)` intervals; unique indexes cannot prevent overlap — requires transactional recheck/claim (not implemented). Full target schema/indexes: Backend 12.
