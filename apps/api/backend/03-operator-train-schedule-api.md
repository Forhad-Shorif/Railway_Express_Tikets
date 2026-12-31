# Backend 03 — Operator Dashboard & Train Operations API

## Access
Allowed roles: `OPERATOR`, `ADMIN`. An `OPERATOR` can manage only resources within the operator's permitted scope. If the project has no operator-to-resource ownership model yet, define and validate that scope before exposing cross-operator mutations.

## Collections
`districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`, `bookings`, `auditLogs`. `coachSeats` / `trainCoaches` and segment allocations are V2 only if the user approves the V2 seat model.

## API actions
| Area | Endpoint examples | Action |
|---|---|---|
| Dashboard | `GET /api/v1/operator/dashboard/summary` | Own operational summary |
| Trains | `GET/POST /api/v1/operator/trains`, `PATCH/DELETE /:id` | List, create, update, deactivate |
| Routes | `GET/POST /api/v1/operator/routes`, `PATCH /:id` | Ordered station stops |
| Schedules | `GET/POST /api/v1/operator/schedules`, `PATCH /:id` | Create/update date-based service |
| Schedule status | `PATCH /api/v1/operator/schedules/:id/status` | Publish, delay, cancel only supported states |
| Inventory | `GET/PATCH /api/v1/operator/schedules/:id/inventory` | View/update safe capacity and fare |
| Bookings | `GET /api/v1/operator/bookings` | Search operational bookings |
| Passengers | `GET /api/v1/operator/passengers` | View minimum necessary passenger information |
| Support | `GET/PATCH /api/v1/operator/support/:id` | Only if support module is approved |

## Train fields
- `trainNumber` unique, `nameBn`, `nameEn`, `trainType`, `coachTypes[]`, `isActive`.
- Coach type capacity must be a non-negative integer and must not invalidate already reserved/confirmed seats.
- Do not accept arbitrary station names; select valid active `stationId` values.

## Route fields
- `trainId`, `stops[]`: `stationId`, `sequence`, `arrivalTime`, `departureTime`, `dayOffset`, optional `distanceKm`.
- Sequence is unique and strictly increasing; route needs at least two valid stops.
- Validate chronology including overnight `dayOffset`.

## Schedule fields
`trainId`, `routeId`, `serviceDate`, `departureAt`, `arrivalAt`, `status`, fare rules and `createdBy` derived from session. Validate route belongs to train and service date is valid.

## Safety
- Validate every payload with Zod.
- Never accept `createdBy`, role or audit actor from client.
- Do not overwrite sold/held inventory when changing capacity.
- Staff lists are paginated and filtered server-side.
- Every mutation creates an audit event.

## Current implementation status
**Not implemented yet.** No operator module, train/route/schedule/inventory/bookings endpoints or operator scope model exist. `requireAuth` (session + suspended-account block) and `requireRole` are ready to guard future routes; role constants are `ROLES.OPERATOR = "operators"`, `ROLES.ADMIN = "admin"`. Zod and domain models are not installed/created yet; current API mounts only `/api/auth/*`, `/api/v1/auth/verify-password`, `/api/v1/me`.
