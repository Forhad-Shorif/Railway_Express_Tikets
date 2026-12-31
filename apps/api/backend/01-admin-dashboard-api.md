# Backend 01 — Admin Dashboard API

## Purpose and access
Admin-only application APIs. Canonical role: `ADMIN`. `ADMIN` may use operator management capabilities where explicitly allowed, but admin-only governance endpoints remain separate. Every endpoint must verify the Better Auth session server-side and enforce role authorization in Express.

## Collections and read models
- Better Auth-managed user/session/account/verification data: accessed through supported Better Auth APIs/schema extensions; never recreate internal auth collections.
- `users` (Better Auth user records with approved role extension): list safe fields only; never return credential/session secrets.
- `districts`, `stations`: railway master data.
- `trains`, `routes`, `schedules`, `seatInventories`: operational data.
- `bookings`, `tickets`: booking and ticket data.
- `auditLogs`: immutable staff-action history.
- Optional V2 modules only when separately approved: `payments`, `refunds`, `supportTickets`, `notifications`, `systemSettings`.

## API actions
| Action | Suggested endpoint | Data/action |
|---|---|---|
| Dashboard summary | `GET /api/v1/admin/reports/summary` | Aggregate users, active trains, schedules, bookings and demo payment totals; clearly label mock/manual figures |
| List users | `GET /api/v1/admin/users` | Paginated, filtered safe user fields |
| Change role | `PATCH /api/v1/admin/users/:id/role` | Assign `USER` or `OPERATOR`; protect final admin governance and prevent self-escalation |
| Manage operators | `GET/POST/PATCH /api/v1/admin/operators` | Create/invite or update operator access using approved account workflow |
| Manage stations/districts | `/api/v1/admin/stations`, `/districts` | CRUD master data with reference checks |
| Manage trains/routes/schedules | `/api/v1/admin/*` | Admin governance; reuse operator services and validation |
| Booking oversight | `GET /api/v1/admin/bookings` | Search and inspect booking state; no silent mutation |
| Audit history | `GET /api/v1/admin/audit-logs` | Filter by actor/action/entity/date |
| System configuration | `GET/PATCH /api/v1/admin/settings` | Only approved non-secret project settings |

## Validation and invariants
- Zod validates params, query and body; ObjectIds are parsed before database access.
- Never accept role, amount, ownership, payment state or audit actor from the browser as trusted values.
- Role changes require explicit allowed transition, reason, actor identity and audit event.
- Block disabling/removing the only active admin; implement a deliberate governance flow.
- Pagination has bounded `limit`; sorting fields are allowlisted.
- Audit records are append-only and must not contain passwords, tokens, OTPs or full identity numbers.

## Response and errors
Use the shared response envelope from Backend 04. Return 401 for no session, 403 for insufficient role, 404 for missing target and 409 for state/uniqueness conflicts. Do not expose raw Mongo errors.

## UI dependencies
Follow Stitch screens: Admin Dashboard, User Management, Operator Management, Train & Route Management, Booking Management, Finance, Payments Summary, Reports, System Settings, Refunds & Claims, and the edit dialogs. The frontend must not invent live metrics or real payment status.

## Current implementation status
**Not implemented yet.** No `/api/v1/admin/*` endpoints, report aggregation, admin services or audit writers exist. Foundation available for building it: `requireAuth` + `requireRole(ROLES.ADMIN)` (`ROLES.ADMIN = "admin"`), shared response helpers (`sendOk`/`sendError`), `AppError`/central error handling and rate-limit middleware. Currently only Better Auth `/api/auth/*`, `POST /api/v1/auth/verify-password` and `GET /api/v1/me` are live. Implement admin routes after domain models/services and RBAC/audit foundations (see Backend 12/13).
