# Backend 11 — System Architecture, Security & Conventions Reference

> Consolidated reference moved from the legacy `Docs/` pack before its removal. This file is the backend source of truth for architecture, security rules, conventions and product boundaries.

## 1. Purpose and scope
Bangladesh Railway-inspired e-ticketing demo/learning system. It is **not** an official Bangladesh Railway service and must not claim official schedules, fares, availability or payment processing. Seed/demo data must be clearly labelled; never present unverified station/route/timetable data as official.

## 2. Runtime architecture
```mermaid
flowchart LR
  U[Browser / User] --> W[Next.js Web :3000]
  W -->|JSON REST + cookie/session| A[Express API :8000]
  A --> B[Route / Controller / Service]
  B --> D[(MongoDB)]
  A --> BA[Better Auth handler /api/auth/*]
  BA --> D
```

- Monorepo (`apps/web`, `apps/api`). Separate deployable web and API apps.
- **API is the single source of truth** for business rules, auth, roles and data access.
- Web calls API only (via `NEXT_PUBLIC_API_BASE_URL`); **web never connects to MongoDB**.
- Better Auth is hosted by Express at `/api/auth/*` and owns its auth records through its MongoDB adapter.
- Modular monolith first: no microservices, Redis, message broker, Kubernetes, GraphQL, event sourcing or complex CQRS unless separately approved.

## 3. Roles and modules
Canonical role model in the original architecture: `USER` (UI label Passenger), `OPERATOR`, `ADMIN`.
Current implementation storage values (see Backend 10/13): `passengers`, `operators`, `admin` — kept lowercase for existing web/DB compatibility, documented as the current decision.

Main modules: auth & access control, users/profiles, districts/stations, trains/coaches, routes/stops, schedules, seat inventory/availability, bookings/passengers, tickets, admin/operator management, audit logs.

## 4. Implemented runtime flow (as built)
Middleware order in `src/app.ts`:

1. `x-powered-by` disabled.
2. `helmet()` security headers (`crossOriginResourcePolicy: "cross-origin"` so the web origin can consume API responses).
3. `cors({ origin: env.webOrigin, credentials: true })` — exact origin, never wildcard.
4. Better Auth catch-all handler mounted at `/api/auth` **before** `express.json()` (raw body required).
5. `express.json({ limit: "100kb" })`.
6. `GET /health` liveness probe.
7. `/api/v1` router (`routes/index.ts`) — currently `/auth` and `/me`.
8. `notFound` JSON 404 middleware, then centralized `errorHandler`.

- Request errors: `AppError(message, status)` for managed errors; malformed JSON → `400 Invalid JSON body`; oversized body → `413 Request body too large`; unknown errors → generic `500 Internal server error` (details only in server logs, never stack traces to client).
- Response envelope currently: success `{ success: true, data }`; error `{ success: false, error: { message } }`. Planned extension: error `code` and `details` fields (see Backend 07/10).
- CORS + Better Auth `trustedOrigins` both use `env.webOrigin` (exact origin must match or production cookie flow breaks).

## 5. Technology stack (target vs current)
| Layer | Target | Current code |
|---|---|---|
| Runtime | Node.js, Express | Express 5 (`^5.3.0`) |
| Auth | Better Auth | `better-auth ^1.7.30` + `@better-auth/mongo-adapter` |
| Database | MongoDB + Mongoose | MongoDB native driver (`mongodb ^7.10.0`) + Better Auth adapter; Mongoose not installed yet |
| Validation | Zod | Not installed yet; manual checks in `auth.route.ts` and `config/env.ts` |
| Security | Helmet, CORS, rate limiting | `helmet ^9`, `cors ^2.8.6`, custom in-memory `rateLimit` middleware (`express-rate-limit` not installed) |
| Email | Nodemailer + SMTP | `nodemailer ^10.6.6` (`config/email.ts`) |
| Language/build | TypeScript, tsx | TypeScript `^7.0.2`, `tsx ^4.23.15` |
| Testing | Vitest/Jest + Supertest | Not set up yet |

Database library decision: original gap analysis chooses **Mongoose only** for application models; current auth work uses the native driver only for the shared Better Auth DB handle. Before adding application models, either introduce Mongoose for app collections or record an explicit decision to stay native-driver. Do not mix both patterns for the same domain.

## 6. Environment and secrets
- Keys documented only in `apps/api/src/.env.example`: `MONGODB_CONNECTION_STRING`, `MONGODB_DB_NAME` (optional), `PORT` (optional), `NEXT_PUBLIC_APP_BASE_URL`, `NEXT_PUBLIC_API_BASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.
- `config/env.ts` actually reads: `MONGODB_CONNECTION_STRING` (required), `MONGODB_DB_NAME` (default `Raylway_Express`), `PORT` (default `8000`), `BETTER_AUTH_SECRET` (required, ≥ 32 chars), `BETTER_AUTH_URL` (required origin), `NEXT_PUBLIC_APP_BASE_URL` (required web origin), `SMTP_*` (optional; port default 587). `NEXT_PUBLIC_API_BASE_URL` is listed in the example for the web workspace but is not read by API code.
- `config/env.ts` validates at module load: required vars non-empty; `BETTER_AUTH_SECRET` ≥ 32 chars; `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_BASE_URL` must be valid `http(s)` origins without path/query/hash and wildcard `*` is rejected; trailing slash normalized to origin.
- Defaults: API port `8000`, DB name `Raylway_Express` (spelling kept for existing data), SMTP port `587`.
- Never read/commit real `.env`; never log secrets, tokens, OTPs or full personal identity data. `config/email.ts` logs OTP only in non-production dev fallback; in production missing/failed SMTP throws and does not print OTP/PII.

## 7. API conventions
- REST prefix `/api/v1`; JSON only for application endpoints.
- Validate params/query/body (Zod planned). Never trust client `userId`, role, fare, amount, seat availability, booking/payment status, `createdBy` or audit actor.
- Pagination: `page`, `limit` with bounded max (e.g. 50); allowlisted sort fields.
- ISO 8601 UTC timestamps persisted; business dates/UI display use `Asia/Dhaka`.
- Status codes: `401` unauthenticated, `403` forbidden/suspended, `404` missing, `409` conflict, `422`/`400` validation, `429` rate limited, `500` unexpected. Stable error codes planned; no raw DB errors.
- Auth endpoints: Better Auth-defined paths under `/api/auth/*` plus the custom app endpoint `POST /api/v1/auth/verify-password`.
- Add request ID to logs (planned, not implemented yet).

## 8. Security checklist (non-negotiable)
- Server-side RBAC middleware on every protected route; default deny.
- Public sign-up always creates the passenger/`USER` role (implemented: `role` field has `input: false`, default `passengers`).
- Admin role changes are ADMIN-only, audited, protected from self-escalation and last-admin lockout (planned).
- Secure HttpOnly cookies with correct `SameSite`/`Secure` settings; exact CORS allowlist with credentials; never `*` origin.
- Helmet headers, rate limits on auth/booking endpoints, request body size limit.
- Zod validation and output shaping; passwords handled only by Better Auth.
- No secrets, session tokens, OTPs or personal identity data in logs/responses/audit metadata.
- Atomic seat reservation + idempotency on booking creation; owner checks on every user resource; prevent IDOR on bookings/tickets/profiles.
- Suspended accounts blocked on protected routes (`requireAuth` returns `403`) and password dry-check (`verify-password` returns generic `401`).

## 9. Domain invariants and product decisions
- **Identity:** user ID/ownership comes from verified session; role never accepted from profile update or signup body.
- **Profile vs passenger:** account profile is separate from saved passenger profiles; booking passenger snapshots are immutable after confirmation and stay valid even if saved profiles change.
- **Railway master data:** trains/coaches/seats/routes are stable master data; dated schedules hold date-specific service state. No free-text station names — reference valid active station records; validate stop order/chronology and train-route-coach compatibility.
- **Search (planned):** query accepts `fromStationId`, `toStationId`, journey `date`, `passengerCount` 1–8, optional `coachClass`, optional `directOnly` (MVP direct routes only; no fabricated connections). Origin ≠ destination; date not in the past in `Asia/Dhaka` context. A schedule matches only when both stations are on its route, `fromStopOrder < toStopOrder`, schedule date matches and status is bookable. Results return selected-stop departure/arrival, duration, train number/name, coach classes, per-coach total/available counts, per-passenger fare and estimated total. Planned endpoints: `GET /api/v1/trains/search` and `GET /api/v1/schedules/:id/availability`; search results are advisory and booking revalidates inside the write path. Never fabricate stations/routes for districts without verified data.
- **Availability:** route-segment aware. A seat allocation covers `[fromStopOrder, toStopOrder)`; overlapping intervals for same schedule/coach/seat conflict; non-overlapping segments (e.g. A→B and B→C) may both be held. Simple total-seats-minus-bookings is not sufficient for V2 seat/segment model. Only unexpired `HELD` and `CONFIRMED` allocations block a seat; `RELEASED`, `EXPIRED`, `CANCELLED` do not. Availability is derived by checking indexed candidate allocations with the exact overlap predicate (`a.from < b.to && b.from < a.to`); never cache seat counts as booking truth.
- **Concurrency:** recheck and claim at hold/booking time; use MongoDB transactions on a replica set plus per-seat atomic claim/serialization for overlapping intervals. Unique indexes alone do not prevent interval overlap. Standalone MongoDB fallback needs explicit documented weaker guarantees and tested atomic claim/compensation (`mongodbAdapter(db, { transaction: false })` is current auth setting).
- **Bookings:** application policy 1–8 passengers per booking, one passenger snapshot + one seat allocation per passenger; multi-coach split needs explicit consent. Fare/identity/status server-derived. Lifecycle: `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED`; payment statuses only `NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `REFUNDED` where implemented. Ticket issued only after confirmed booking; cancellation/expiry/release idempotent (release once).
- **Payments:** MVP mock/manual only; clearly labelled; never trust client payment state; no card number/CVV/PIN/OTP storage; no official gateway claims.
- **Notifications/support:** in-app first-party; email only when provider configured; persisted reminder jobs with unique idempotency keys (no ephemeral timers for durable scheduling); support/report lifecycle with participant/scope checks; reports may be a `supportTickets` subtype.
- **Time:** persist UTC; display `Asia/Dhaka`; keep route `dayOffset` for overnight journeys.
- **Audit:** append-only `auditLogs` for staff mutations with actor, action, entity, timestamp and safe before/after metadata; never secrets.
- **Data minimization:** NID/passport/identity fields not required by default; mask sensitive values.

## 10. Feature boundaries (do not invent)
- MVP payment is mock/manual; Stitch finance/refund screens do not imply real gateway.
- Live train status/GPS requires verified source; otherwise omit or clearly label demo/unavailable.
- Email delivery/notifications require configured provider/backend module; do not claim sent unless delivery confirmed.
- Phone OTP/SMS, automatic phone recovery, live railway feed, advanced seat maps are out of scope until separately approved.
- Remaining product decisions requiring explicit approval: SMTP/provider enablement, phone-login behavior, hold duration, cancellation/refund policy, fare rules, ticket-per-booking vs per-passenger, notification defaults, attachment policy, verified production railway data source.

## 11. QA and definition of done
- Run typecheck/build (and lint/tests when available). Use a MongoDB replica set for transaction/concurrency tests; standalone MongoDB cannot prove transaction semantics.
- Cover API RBAC/ownership/IDOR, validation boundaries, rate limits, expired/reused OTP/reset, booking overlap/concurrency/idempotency, payment callback idempotency, notifications dedupe, admin audit.
- Report actual commands/results; never claim tests passed unless run.
- Per-task report: files changed, commands/tests run, known limitations, next step. Docs updated when commands/routes/schema/security behavior change.

## 12. Documentation maintenance
This backend folder plus `apps/web/frontend/` replaces the legacy `Docs/` pack. Update the relevant numbered document whenever routes, schema, auth flow, roles or conventions change.
