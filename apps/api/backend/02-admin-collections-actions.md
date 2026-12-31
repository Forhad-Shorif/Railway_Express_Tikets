# Backend 02 — Admin Collections, Queries & Actions

## Collection ownership
| Collection | Admin read | Admin write | Main fields / constraints |
|---|---:|---:|---|
| Better Auth user records | Yes, safe projection | Role/status via supported service | `name`, `email`, approved `role`, timestamps; do not expose auth internals |
| `districts` | Yes | Yes | `nameBn`, `nameEn`, `division`, `isActive` |
| `stations` | Yes | Yes | `nameBn`, `nameEn`, unique `stationCode`, `districtId`, `division`, `isActive` |
| `trains` | Yes | Yes | unique `trainNumber`, bilingual names, `trainType`, coach types, `isActive` |
| `routes` | Yes | Yes | `trainId`, ordered `stops[]` with station refs and sequence |
| `schedules` | Yes | Yes | train/route refs, service date, departure/arrival, status |
| `seatInventories` | Yes | Controlled | schedule + coach type unique; capacity changes cannot overwrite reserved/confirmed seats |
| `bookings` | Yes | Limited state actions | booking code, owner, journey, passenger snapshots, amount, booking/payment status |
| `tickets` | Yes | Controlled issue/void | unique ticket number, booking ref, issuedAt, status |
| `auditLogs` | Yes | Append only | actor, action, entity, timestamp, safe metadata |

## Query patterns
- User list: projection + allowlisted filters + `createdAt` sort + cursor/page pagination.
- Summary: aggregation `$match` date/status first, then `$group`; never scan unbounded data.
- Booking lookup: exact `bookingCode` or validated `_id`; owner-independent access is allowed only behind ADMIN middleware.
- Audit: `$match` actor/action/entity/date, `$sort: { createdAt: -1, _id: -1 }`, bounded `$limit`.
- Station/trains: indexed prefix/search fields; avoid regex over every document.
- For aggregation joins, `$lookup` only after selective `$match` and use indexed foreign keys.

## Admin action catalogue
1. Review and change user role.
2. Activate/deactivate operator access.
3. Maintain district/station master data.
4. Maintain train, route, schedule and fare data through shared domain services.
5. Inspect booking/payment/ticket state.
6. Export/report only fields authorized for admin and only within bounded date ranges.
7. Inspect immutable audit history.
8. Manage non-secret system settings.

## Audit event examples
`USER_ROLE_CHANGED`, `OPERATOR_ACTIVATED`, `STATION_CREATED`, `TRAIN_UPDATED`, `ROUTE_UPDATED`, `SCHEDULE_STATUS_CHANGED`, `BOOKING_ADMIN_ACTION`, `SYSTEM_SETTING_UPDATED`.

Every event records `actorUserId`, action, entity type/id, timestamp and safe before/after summary where useful. Never store secrets or full identity values.

## Not in MVP
No real gateway settlement, automatic refunds, live train telemetry or official railway operational feed. Stitch finance/refund pages must display demo/manual status unless a separately verified integration is approved.

## Current implementation status
**Not implemented yet.** None of `districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`, `bookings`, `tickets` or `auditLogs` collections/models exist. The only user data live is Better Auth's own user extension in `config/auth.ts`: `phone`, `role` (default `"passengers"`, `input: false`), `coverImage`, `status` (default `"active"`, `"suspended"` enforced by middleware), `payment` (default `false`). No admin query/aggregation/index/audit code exists. See Backend 12 for the full target schema/index reference.
