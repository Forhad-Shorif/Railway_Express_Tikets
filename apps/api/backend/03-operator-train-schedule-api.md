# Backend 03 — Operator Dashboard & Train Operations API

**Status:** Not implemented. `requireAuth` + `requireRole` and Phase 1 train/route/schedule/inventory models are ready; no operator routes/services exist.

## Access
`OPERATOR` and `ADMIN`. Operator actions must be limited to assigned/permitted resources; no cross-operator mutation until scope validation exists.

## Collections
`districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`, `bookings`, `auditLogs`. `trainCoaches`/`coachSeats`/segment allocations are V2 only after approval.

## Endpoints (planned)
| Area | Endpoint examples |
|---|---|
| Summary | `GET /api/v1/operator/dashboard/summary` |
| Trains | `GET/POST /api/v1/operator/trains`, `PATCH/DELETE /:id` |
| Routes | `GET/POST /api/v1/operator/routes`, `PATCH /:id` |
| Schedules | `GET/POST /api/v1/operator/schedules`, `PATCH /:id` |
| Schedule status | `PATCH /api/v1/operator/schedules/:id/status` |
| Inventory | `GET/PATCH /api/v1/operator/schedules/:id/inventory` |
| Bookings / passengers | `GET /api/v1/operator/bookings`, `/passengers` |
| Support | `GET/PATCH /api/v1/operator/support/:id` (only if approved) |

## Field rules
- **Train:** unique `trainNumber`, `nameBn`/`nameEn`, `trainType`, `coachTypes[]`, `isActive`; capacity non-negative and never below reserved seats.
- **Route:** `trainId`, stops with `stationId`, unique strictly increasing `sequence`, arrival/departure, `dayOffset`, optional `distanceKm`; at least two valid active stations; validate overnight chronology.
- **Schedule:** `trainId`, `routeId`, `serviceDate`, `departureAt`, `arrivalAt`, `status`, fares; route must belong to train; `createdBy` from session.

## Rules
- Zod validate every payload; never accept `createdBy`, role or audit actor from client.
- Do not overwrite sold/held inventory on capacity change.
- Staff lists are server-filtered, paginated; every mutation writes an audit event.

## UI dependency
Stitch screens: Operator Dashboard, Train Management, Schedule Management, Train Schedules, Booking & Passenger Management, Support, Service Notices. See Frontend 06–10.
