# Backend 08 — Database Schema & Index Plan

**Status:** Phase 1 MVP Mongoose schema implemented (`src/models/*.model.ts`, `src/config/mongoose.ts`). ADMIN master-data routes/services + Zod schemas are live for districts/stations/trains (audit writes included); public catalog/search + passenger booking services/routes and idempotent seed scripts are live for `bookings`/`tickets`/`seatInventories`/`schedules`. Other routes/services and extended/V2 collections remain pending. Better Auth still uses the native `mongodb` driver (`config/db.ts`).

## Current database layer
- Native `MongoClient` + `db = client.db(env.mongoDbName)`; code fallback DB name `Railway_Express` (override via `MONGODB_DB_NAME`).
- `connectToMongoDB()` runs at startup; failure logs and returns so `/health` can respond.
- `connectMongoose()` (`config/mongoose.ts`) opens the Mongoose connection at startup with same URI/DB name; app models use this connection only.
- Seed: `npm run seed -w api` (`scripts/seed-railway-data.ts` + `seed-data.ts`) idempotently upserts master data and inserts missing dated schedules + class inventories (`totalSeats`/`availableSeats`/`fare`, `version: 0`) for today + 45 days in `Asia/Dhaka`; reruns use `$setOnInsert` and do not reset existing inventory counts.
- Better Auth `mongodbAdapter(db, { transaction: false })` owns `user`/`session`/`account`/`verification` and their indexes.
- Live `user` extensions: `phone` (optional), `role` (default `"passengers"`, input disabled), `coverImage` (optional), `status` (default `"active"`), `payment` (boolean, default `false`).

## Database decision
Use **Mongoose only** for application models; do not mix native-driver and Mongoose access for the same domain. Better Auth owns its auth schema via the adapter — never recreate its collections.

## MVP collections (implemented in `src/models/`)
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
- `stations.stationCode` unique + `isActive + districtId + nameEn`; `trains.trainNumber` unique + `isActive + trainType`.
- `routes.trainId`; `schedules.serviceDate + trainId` + `routeId + serviceDate + status`.
- `seatInventories.scheduleId + coachType` unique.
- `bookings.bookingCode` unique; `userId + createdAt`; `scheduleId + fromStationId + toStationId + status`; `userId + idempotencyKey` unique.
- `tickets.ticketNumber` unique; `bookingId` indexed.
- `auditLogs` `entityType + entityId + createdAt desc` + `actorUserId + createdAt desc`.

## Consistency
- Persist UTC; render/validate `Asia/Dhaka` business dates via `utils/railway.ts`; keep route `dayOffset` for overnight journeys.
- Use ObjectId refs and validate existence/active status.
- Passenger snapshots immutable after booking confirmation; booking/ticket cancellation updates status only (snapshot stays intact).
- Inventory decrement uses conditional atomic `findOneAndUpdate`/`updateOne` on `availableSeats >= passengerCount` with version increment; no overbooking under concurrency. Booking creation is idempotent via unique `(userId, idempotencyKey)`; failed ticket issuance compensates inventory. Standalone MongoDB only, so no multi-document replica-set transaction dependency.
- Current MVP uses class-level inventory + auto seat labels (`coachCode-index`), no coach-seat collection, seat map or segment reuse. Segment-seat V2 uses `[fromStopOrder, toStopOrder)` intervals; unique indexes cannot prevent overlap — requires transactional recheck/claim (not implemented). Full target schema/indexes: Backend 12.
