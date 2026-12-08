# A2 — MongoDB Connection & Data Models

Read architecture and maintenance docs. Inspect A1 implementation. Implement only database foundation and application models.

## Goal
Connect `apps/api` to MongoDB and define maintainable models/collections for stations, districts, trains, routes, schedules, seat inventories, bookings, tickets and audit logs.

## Tasks
1. Use one database access approach only: MongoDB Node driver or Mongoose. Choose the simpler fit and document it.
2. Add validated environment config and a reusable DB connection module.
3. Define typed model interfaces and collection/model access.
4. Add required unique and query indexes described in `ARCHITECTURE.md`.
5. Keep Better Auth-managed collections separate; do not handcraft its internal schema.
6. Add a seed script with a small clearly labeled demo dataset: a few districts, actual known station names only where confident, sample trains/routes/schedules. Mark all sample schedules as DEMO.
7. Add tests for config validation and key model/index assumptions where feasible.

## Data rules
- A district is not automatically a station. Do not invent a station for every district.
- Use station IDs in routes; do not store route stops as unvalidated free text.
- Store timestamps consistently; display in Asia/Dhaka.
- Minimize passenger personal data.

## Constraints
No API CRUD, auth, booking logic or UI work yet. No production railway data claims.

## Acceptance
DB connection succeeds with valid `MONGODB_URI`; invalid/missing config fails clearly. Index creation/seed behavior is documented and repeatable. Report files, tests, limitations and next prompt A3.


## V2 integration note (additive)
V2 fixes the application ODM to **Mongoose**; do not leave the ODM choice open and do not add a second ODM. Implement the canonical application collections in `DATABASE-DOCUMENTATION/01-FINAL-DATABASE-ARCHITECTURE.md`. Better Auth native collections remain adapter-managed and must not be duplicated. Add application profile/passenger snapshots, coach/seat layout, schedule coach assignment, segment-aware `seatAllocations`, payment/refund, saved travel, notifications, support and audit collections in the phased order documented in `05-DATABASE-IMPLEMENTATION-ORDER.md`. Do not build all business behavior in A2; establish schemas/indexes only when their phase is reached.
