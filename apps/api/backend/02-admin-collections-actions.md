# Backend 02 — Admin Collections, Queries & Actions

**Status:** Partial. ADMIN-only districts/stations/trains read/create/update is live via `/api/v1/admin`; mutations append `auditLogs`. Other admin actions and seeded application data are pending; Better Auth adapter records are live.

## Collection ownership
| Collection | Admin read | Admin write | Key fields |
|---|---|---|---|
| Better Auth user records | Safe projection | Role/status via service | `name`, `email`, `role`, `status`, timestamps |
| `districts` / `stations` | Yes | Yes | bilingual names, `stationCode` (unique), `districtId`, `division`, `isActive` |
| `trains` | Yes | Yes | unique `trainNumber`, bilingual names, `trainType`, `coachTypes`, `isActive` |
| `routes` | Yes | Yes | `trainId`, ordered `stops[]` (station refs, sequence) |
| `schedules` | Yes | Yes | `trainId`, `routeId`, `serviceDate`, departure/arrival, status |
| `seatInventories` | Yes | Controlled | schedule + coachType unique; capacity cannot overwrite reserved/confirmed seats |
| `bookings` / `tickets` | Yes | Limited state actions | booking code, owner, journey, passenger snapshots, fare, statuses; unique ticket number |
| `auditLogs` | Yes | Append only | actor, action, entity, timestamp, safe metadata |

## Query patterns
- Lists: projection + allowlisted filters + `createdAt` sort + page/cursor pagination; bounded `limit`.
- Summary: aggregation with selective `$match`/`$group` first; never unbounded scans.
- Booking lookup: exact `bookingCode` or validated `_id`, behind ADMIN middleware.
- Audit: filter actor/action/entity/date, sort `createdAt: -1, _id: -1`, bounded limit.
- Master data: indexed prefix search; avoid regex over every document.
- `$lookup` only after selective `$match` on indexed foreign keys.

## Admin actions
Review/change user role; activate/deactivate operators; maintain district/station master data; maintain train/route/schedule/fare data through shared domain services; inspect booking/payment/ticket state; bounded reports/exports; inspect immutable audit history; manage non-secret settings.

## Audit events
`USER_ROLE_CHANGED`, `OPERATOR_ACTIVATED`, `STATION_CREATED`, `TRAIN_UPDATED`, `ROUTE_UPDATED`, `SCHEDULE_STATUS_CHANGED`, `BOOKING_ADMIN_ACTION`, `SYSTEM_SETTING_UPDATED`.

Each event records `actorUserId`, action, entity type/id, timestamp and safe before/after summary. Never store secrets or full identity values.

## Not in MVP
No real gateway settlement, automatic refunds, live train telemetry or official railway feed. Stitch finance/refund screens must show demo/manual status unless a verified integration is approved.
