# Backend 01 — Admin Dashboard API

**Status:** Partial. ADMIN-only master data for districts, stations and trains is live under `/api/v1/admin` (list/detail/create/update); other admin sections are planned.

## Access
ADMIN only (`ROLES.ADMIN = "admin"`). Every endpoint needs a Better Auth session check plus server-side role authorization.

## Collections
- Better Auth user records (safe projection only; never auth internals).
- `districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`, `bookings`, `tickets`, `auditLogs`.
- Only after separate approval: `payments`, `refunds`, `supportTickets`, `notifications`, `systemSettings`.

## Endpoints (planned)
| Action | Endpoint |
|---|---|
| Summary | `GET /api/v1/admin/reports/summary` |
| Users | `GET /api/v1/admin/users` |
| Change role | `PATCH /api/v1/admin/users/:id/role` |
| Operators | `GET/POST/PATCH /api/v1/admin/operators` |
| Stations / districts | `GET/POST /api/v1/admin/districts`, `/stations`; `GET/PATCH /:id` — live |
| Trains / routes / schedules | `GET/POST/PATCH /api/v1/admin/trains` live; routes/schedules pending |
| Bookings / audit | `GET /api/v1/admin/bookings`, `/audit-logs` |
| Settings | `GET/PATCH /api/v1/admin/settings` |

## Rules
- Zod validates params/query/body; parse ObjectIds before DB use.
- Never trust client role, amount, ownership, payment state or audit actor.
- Role changes need allowed transition, reason and audit event; block removing the last active admin and self-escalation.
- Bounded pagination; allowlisted sort; shared response envelope.
- Audit logs are append-only; never store passwords, tokens, OTPs or full identity numbers.
- `401` no session, `403` insufficient role, `404` missing, `409` conflict; no raw Mongo errors.

## UI dependency
Stitch screens: Admin Dashboard, User Management, Operator Management, Train & Route Management, Booking Management, Finance, Payments Summary, Reports, System Settings, Refunds & Claims and edit dialogs. Payments stay demo/manual until a gateway is approved.
