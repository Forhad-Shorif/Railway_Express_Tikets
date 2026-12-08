# A6 — Train Search & Availability

Read docs and inspect existing train/schedule services. Implement public search and schedule details.

## Goal
Users can search direct trains by origin, destination, journey date and passenger count.

## Search inputs
- `fromStationId` (required)
- `toStationId` (required, must differ)
- `date` (required, not in past)
- `passengers` (integer >= 1)
- optional `coachType`
- optional district/division filter as a discovery filter only

## Matching logic
A train matches only when both stations exist in the same ordered route and origin sequence is before destination sequence. Return schedules for requested service date with active status and available inventory.

## Result fields
Train name/number, origin departure, destination arrival, duration, coach type, fare, available seats, schedule status. Add sort by departure, duration or fare.

## Tasks
1. Implement `GET /api/v1/trains/search`.
2. Implement `GET /api/v1/schedules/:id`.
3. Validate all query values and cap passenger count to a reasonable configured limit.
4. Return empty results gracefully; do not invent connecting trains.
5. Ensure district filters resolve to actual station records.
6. Add tests for route direction, date, same-station rejection, coach filter and availability.

## UX support
Document exact query parameters and example response in `docs/API.md`.

## Constraints
No booking reservation in this phase. Search availability is informational and may change before booking; UI must say seats are rechecked at booking time.

## Acceptance
Search returns only valid direct route matches and clear empty states. Report next prompt A7.


## V2 integration note (additive)
Use `ARCHITECTURE-MODULES/04-TRAIN-SEARCH-AND-SEAT-AVAILABILITY.md`. Search accepts optional direct-train filter and class; passenger count is 1–8. Return coach-wise total/available seats and estimated passenger fare. Availability must be calculated from active seat allocations using route stop-order intervals, not simple booking counts. Search is advisory; booking must recheck and atomically hold seats.
