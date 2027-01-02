# Backend 11 — Architecture, Security & Conventions

> Backend quick reference. Collections: Backend 08/12. Auth/RBAC: Backend 13. Screens: Frontend 01–27.

## 1. Architecture
```mermaid
flowchart LR
  B[Browser] --> W[Next.js Web :3000]
  W -->|REST + cookie| A[Express API :8000]
  A --> BA[Better Auth /api/auth/*]
  A --> S[Routes → Services → Models]
  BA --> DB[(MongoDB)]
  S --> DB
```
- Monorepo (`apps/web`, `apps/api`), separate deployables; modular monolith only (no microservices/Redis/queues without approval).
- **API is the single source of truth** for auth, roles, fares, availability, bookings, rules. **Web never connects to MongoDB.**
- Better Auth runs inside Express and owns its adapter-managed auth collections.
- Product is a Bangladesh Railway-inspired demo; never claim official schedules, fares, availability or real payment processing.

## 2. Stack
| Area | Current | Target |
|---|---|---|
| Runtime | Express 5 `^5.3.0`, TS `^7.0.2`, `tsx` | Same |
| Auth | Better Auth `^1.7.30` + `@better-auth/mongo-adapter` | Same |
| Database | Native `mongodb ^7.10.0` (Better Auth) + Mongoose `^9.14.2` (MVP app models) | Mongoose for app models; never mix both in one domain |
| Validation | Zod `^4.6.7` for admin master data, catalog and booking inputs; manual checks (`env.ts`, `auth.route.ts`) | Zod schemas + shared helper for all inputs |
| Security | Helmet `^9`, CORS `^2.8.6`, in-memory rate limiter | Shared limiter store, request IDs |
| Email | Nodemailer `^10.6.6` SMTP | Same |
| Tests | Not set up | Vitest + Supertest + replica-set integration |

## 3. Runtime & env
- Flow: `x-powered-by` off → Helmet (`crossOriginResourcePolicy: "cross-origin"`) → exact CORS with credentials → Better Auth raw `/api/auth/*` → `express.json({ limit: "100kb" })` → `GET /health` → `/api/v1` router → JSON 404 → error handler.
- Env read by API: `MONGODB_CONNECTION_STRING` (required), `MONGODB_DB_NAME` (code fallback `Railway_Express`), `PORT` (default 8000), `BETTER_AUTH_SECRET` (required, ≥32 chars), `BETTER_AUTH_URL` + `NEXT_PUBLIC_APP_BASE_URL` (exact `http(s)` origins, no path/query/hash/wildcard), `SMTP_HOST/PORT/USER/PASS/FROM` (optional, 587). `NEXT_PUBLIC_API_BASE_URL` is web-only. Never read/commit real `.env`.
- CORS and Better Auth `trustedOrigins` share exact `env.webOrigin`.
- Live routes: `GET /health`, `/api/auth/*`, `POST /api/v1/auth/verify-password`, `GET /api/v1/me`, ADMIN `GET/POST/PATCH /api/v1/admin/{districts,stations,trains}` (+ `/:id` detail/PATCH); public `GET /api/v1/public/catalog`, `/api/v1/trains/search`, `/api/v1/schedules/:id/availability`; passenger `POST/GET /api/v1/bookings`, `GET /api/v1/bookings/:id`, `POST /api/v1/bookings/:id/cancel`. Catalog/booking routers are mounted in `app.ts` before `routes/index.ts`.
- Envelopes: success `{ success: true, data }`; error `{ success: false, error: { message } }` (`code`/`details`/`meta` planned).
- Codes: `400` validation/malformed JSON, `401` unauthenticated, `403` forbidden/suspended, `404` missing, `409` conflict, `413` too large, `429` rate limited (`Retry-After`), `500` unexpected. Never leak stack traces/DB errors.
- Never log secrets, tokens, OTPs or full identity data. Dev OTP console fallback only when `NODE_ENV !== "production"`; production SMTP failure throws without OTP/PII logs.

## 4. Roles & security
- Canonical docs roles: `USER` (Passenger), `OPERATOR`, `ADMIN`; current code/DB/web values: `passengers`, `operators`, `admin` (`ROLES` in `src/utils/constants.ts`). Keep until explicit migration.
- Default deny. Protected route = `requireAuth` → `requireRole(...)` → ownership/scope check in service/resource. Planned: `requirePermission`, `requireOwnership`, `requireOperatorScope`.
- Public signup always passenger (`role` input disabled). Admin role changes audited, block self-escalation + last-admin lockout (planned). Suspended: `requireAuth` `403`; `verify-password` generic `401`.
- Better Auth alone handles passwords; dry-check via `verifyPassword`, never creates a session.
- Parse/validate ObjectIds before DB use. Never trust client `userId`, role, fare, amount, availability, status, `createdBy`, payment state or audit actor.
- UTC storage, `Asia/Dhaka` business dates/UI, `dayOffset` for overnight routes. Bounded pagination (`limit` ≤~50) + allowlisted sort.
- HttpOnly Better Auth cookies; exact CORS allowlist + credentials, never `*`; HTTPS/Secure cookies in production.

## 5. Domain modules & invariants (target)
| Module | Key rules |
|---|---|
| Identity/profile | Ownership from verified session; profile separate from saved passengers (optional); booking snapshots immutable after confirmation; no NID/passport by default. |
| Railway data | districts → stations (unique `stationCode`) → trains (unique `trainNumber`) → coaches/seats → routes (unique increasing stops, active stations) → dated schedules (compatible train/route, valid chronology/`dayOffset`). Archive referenced records; never hard-delete history. |
| Search | Live `GET /api/v1/trains/search`, `GET /api/v1/schedules/:id/availability`, `GET /api/v1/public/catalog` against seeded pilot data. Direct MVP; origin ≠ destination; date not past (`Asia/Dhaka`); 1–8 passengers; optional coach class. Search advisory; booking revalidates. Never fabricate data. |
| Availability | Current MVP: class-level `seatInventories` per `(scheduleId, coachType)` with atomic conditional decrement; auto seat refs skip labels held by active bookings; no seat map/segment reuse. Target segment-aware `[fromStopOrder, toStopOrder)` overlap (`a.from < b.to && b.from < a.to`) is not implemented. Counts never truth; recheck at booking. |
| Booking | Live pilot: 1–8 passengers; immutable passenger snapshot; auto seat assignments; server calculates segment fare. Create immediately issues `CONFIRMED` booking + ticket with `paymentStatus: NOT_REQUIRED` (no online payment); idempotent by unique `(userId, idempotencyKey)`; cancel releases inventory once and marks ticket cancelled. States enum `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED` (pilot uses `CONFIRMED`/`CANCELLED`). |
| Concurrency | Current standalone MongoDB: conditional atomic inventory update (`availableSeats >= count`) + version bump, unique `(userId, idempotencyKey)`, and compensating increment if ticket issuance fails after reservation. Target replica-set transactions + `seatClaims` for segment-based V2. |
| Payment/refund | MVP currently collects no payment; bookings use `paymentStatus: NOT_REQUIRED` and UI labels it. Server-derived immutable amount; never trust client payment state; no PAN/CVV/PIN/OTP storage. Payment gateway/refunds remain deferred; future MVP mock/manual must stay clearly labelled. |
| Engagement | Wishlist/saved search/travel plan ≠ booking or seat hold. In-app notifications first; email only when provider configured; reminder jobs persisted with unique idempotency keys. Support tickets/conversations enforce participant/scope checks; reports may be a ticket subtype. |
| Audit/privacy | Append-only `auditLogs` (actor, action, entity, requestId, timestamp, safe before/after); never secrets/tokens/OTPs/full identity values. |

## 6. Boundaries & QA
- Figma/Stitch screens are UI references, not backend capability. Live GPS/status, real gateway, auto refunds, booking emails, notifications, command palette, support, SMS/phone OTP, advanced seat maps need approval/integration.
- Open decisions: SMTP/provider, phone login, hold duration, cancellation/refund policy, fare rules, ticket-per-booking vs per-passenger, notification defaults, attachments, verified railway data source.
- QA: run typecheck/build/lint/tests; replica-set MongoDB for transactions; cover RBAC/ownership/IDOR, validation, rate limits, OTP expiry/reuse, segment overlap/concurrency/idempotency, payment callback idempotency, notification dedupe, admin audit. Report only executed checks; update docs on route/schema/auth/role changes.
