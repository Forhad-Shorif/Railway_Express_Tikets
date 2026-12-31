# Backend 04 — Operator Collections, Queries & State Changes

## Collection contract
| Collection | Operator actions | Important fields |
|---|---|---|
| `stations` | Read active stations | `stationCode`, bilingual names, district ref |
| `districts` | Read filter options | bilingual names, division |
| `trains` | CRUD within scope | train number, names, type, coach types, active |
| `routes` | CRUD within scope | train ref, ordered stop refs |
| `schedules` | CRUD/status within scope | train/route refs, serviceDate, timestamps, status |
| `seatInventories` | Read/update safe capacity/fare | schedule, coachType, totalSeats, availableSeats, version |
| `bookings` | Read operational list/detail | bookingCode, schedule, segment, passenger snapshot, status |
| `auditLogs` | Append via service; read own scope if allowed | actor/action/entity/timestamp |
| `supportTickets` | Optional, only if module approved | userId, bookingId?, subject, status, messages |

## CRUD rules
- Create train: unique train number, valid coach types, bounded seat counts.
- Update train: validate uniqueness and preserve historical booking references.
- Create route: valid active station IDs, unique sequence, chronological stop times.
- Update route: reject changes that invalidate schedules or historical booking snapshots.
- Create schedule: route belongs to train; service date/time valid; generate inventory records safely.
- Update inventory: use conditional update/version check; never set available seats above capacity minus held/confirmed allocations.
- Change schedule status: validate transition; cancellation must not silently delete bookings.
- View bookings/passengers: minimum necessary personal data; no unrestricted export.

## Useful indexes
- `trains: { trainNumber: 1 } unique`
- `routes: { trainId: 1 }`
- `schedules: { serviceDate: 1, trainId: 1 }`
- `seatInventories: { scheduleId: 1, coachType: 1 } unique`
- `bookings: { scheduleId: 1, createdAt: -1 }`

## Query approach
Use `.find(filter).select(projection).sort(sort).skip/limit` for bounded lists. Use aggregation for dashboard totals and grouped status counts. Always apply scope filters before returning operator data. Use `countDocuments` only with the same validated filter used for the list.

## State handling
Schedule state values must be defined centrally (for example `SCHEDULED`, `DELAYED`, `CANCELLED`, `COMPLETED`) and transitions tested. Do not imply live status without a verified feed; manually entered operational notes are not live tracking.

## Current implementation status
**Not implemented yet.** No operator collections/models/services, indexes, audit events or state enums exist. Current fixed constants live only in `src/utils/constants.ts` (`ROLES`); schedule/booking status enums are pending implementation. Auth user fields available today are listed in Backend 02/13. Full target collection/index/validation reference is in Backend 12.
