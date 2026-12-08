# A4 — REST API Foundation

Read all project docs and inspect completed phases. Implement the Express REST API foundation only.

## Goal
Create a consistent, validated, documented API structure for `/api/v1`.

## Tasks
1. Organize `modules`, `middleware`, `config`, `utils` with thin route/controller files and service layer.
2. Add centralized async error handler, 404 handler, request ID logging and consistent success/error response helpers.
3. Add Zod validation middleware for params/query/body.
4. Add Helmet, sensible JSON body limit and rate limiting (especially auth and booking paths).
5. Add `/api/v1/health` and public `GET /api/v1/districts`, `GET /api/v1/stations` with pagination/search/filter if model data exists.
6. Add OpenAPI documentation in `docs/API.md` (or a generated OpenAPI spec) for implemented endpoints.
7. Add Supertest integration tests for status codes, validation and response shape.

## Constraints
Do not add business logic for train CRUD or bookings. Keep auth handler mounting order intact. Avoid logging cookies, tokens or personal data.

## Acceptance
API boots on port 8000, public station/district endpoints work with seed data, invalid input returns 422, unknown route returns 404. Report next prompt A5.


## V2 integration note (additive)
Keep the modular-monolith structure and existing response envelope. Register domain modules for profiles/passengers, railway master data, search, bookings/seat allocations, payments/refunds, saved travel, notifications, support and admin reports as later phases implement them. All new endpoints require Zod validation, ownership checks and server-side RBAC.
