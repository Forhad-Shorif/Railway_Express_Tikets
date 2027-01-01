# Backend 04 — Operator Collections, Queries & State Changes

**Status:** Not implemented. Phase 1 models/indexes and status constants exist, but no operator routes/services or V2 coach/seat models exist.

## Collection contract
| Collection | Operator actions | Key fields |
|---|---|---|
| `districts` / `stations` | Read active | bilingual names, `stationCode`, `districtId`, `division`, `isActive` |
| `trains` | CRUD within scope | `trainNumber`, names, `trainType`, `coachTypes`, `isActive` |
| `routes` | CRUD within scope | `trainId`, ordered stop refs |
| `schedules` | CRUD/status within scope | train/route refs, `serviceDate`, timestamps, status |
| `seatInventories` | Safe capacity/fare update | schedule, `coachType`, `totalSeats`, `availableSeats`, `version` |
| `bookings` | Read operational list/detail | booking code, schedule, segment, passenger snapshot, status |
| `auditLogs` | Append via service; scoped read if allowed | actor/action/entity/timestamp |
| `supportTickets` | Optional after approval | requester, booking?, subject, status, messages |

## Rules
- Create/update train: unique number, valid coach types, bounded seat counts; preserve historical booking refs.
- Route: valid active stations, unique increasing sequence, chronological stop times; reject changes that break schedules/snapshots.
- Schedule: route belongs to train; valid service date/time; generate inventory safely.
- Inventory: conditional/version update; never exceed capacity minus held/confirmed allocations.
- Status transitions must be explicit; cancellation must not silently delete bookings.
- Booking/passenger access: minimum necessary PII; no unrestricted export; scope filter before returning data.

## Indexes (planned)
- `trains: { trainNumber: 1 }` unique
- `routes: { trainId: 1 }`
- `schedules: { serviceDate: 1, trainId: 1 }`
- `seatInventories: { scheduleId: 1, coachType: 1 }` unique
- `bookings: { scheduleId: 1, createdAt: -1 }`

## Queries & states
Use bounded `.find(filter).select(projection).sort().skip/limit`; aggregate only for summaries/grouped counts; apply scope filters first. Schedule states (e.g. `SCHEDULED`, `DELAYED`, `CANCELLED`, `COMPLETED`) need one central enum and tested transitions. Manual notes must not imply live tracking.
