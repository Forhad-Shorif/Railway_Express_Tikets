# A5 — Operator Train, Route & Schedule Management

Read docs and inspect API foundation. Implement operator/admin management of train data.

## Goal
Allow authorized staff to create and maintain train master data, routes, stops, schedules and coach inventory.

## Train fields
- unique train number/code
- Bangla and English name
- project-defined train type
- active flag
- coach types and seat capacity per coach type

## Route fields
- train reference
- ordered stop list: stationId, sequence, arrival/departure time, dayOffset, optional distance
- origin/destination must be valid and sequence must increase
- no duplicate station sequence

## Schedule fields
- trainId, routeId, serviceDate or weekday rule, departureAt, arrivalAt, status
- fare per coach type / supported origin-destination segment
- seat inventory rows for schedule + coach type

## Tasks
1. Implement CRUD endpoints under `/api/v1/operator/*`.
2. Allow `OPERATOR` and `ADMIN`; all other roles receive 403.
3. Validate referenced stations/trains and route chronology.
4. Create/update inventory safely; do not overwrite booked/reserved counts when editing capacity.
5. Add pagination and filters for staff lists.
6. Record staff create/update/status changes in audit logs.
7. Add tests for permissions, invalid route order, duplicate train number and capacity validation.

## Constraints
Do not add a complex recurring schedule engine. Support a simple service date first; recurring weekdays can be a basic optional field. No real government schedule imports.

## Acceptance
Operator can create a demo train, route and dated schedule; USER cannot. Report next prompt A6.


## V2 integration note (additive)
Use `ARCHITECTURE-MODULES/03-RAILWAY-DATA-MANAGEMENT.md`. Keep train master data separate from dated schedules. Add station bilingual names/division/district, train status/description, `trainCoaches`, `coachSeats`, ordered route stops and schedule-specific coach assignment. Validate unique stop order, valid active station references, route direction and chronology. Admin owns station master; OPERATOR can manage only assigned operational records. Do not overwrite held/confirmed allocations when changing coach capacity.
