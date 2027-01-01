# Backend 10 — API Contracts, File Ownership & Implementation Order

## Response contract (as built)
- Success: `{ success: true, data }` via `sendOk(res, data, status = 200)`.
- Error: `{ success: false, error: { message } }` via `sendError(res, message, status = 500)`.
- Planned: `error.code`, `error.details`, pagination `meta`.
- Status codes in use: `200`, `201` created, `400` input/malformed JSON, `401` unauthenticated/invalid credentials, `403` forbidden/role/suspended, `404` JSON not found, `409` duplicate unique value, `413` oversized body, `429` rate limited (`Retry-After`), `500` unexpected/managed error.
- `AppError(message, status)` + central `errorHandler`; no stack traces or DB internals leak to clients.

## Live routes
| Method | Path | Access | Notes |
|---|---|---|---|
| `GET` | `/health` | Public | `{ success: true, service: "railway-api" }` |
| `*` | `/api/auth/*` | Public | Better Auth raw handler; must stay before `express.json` |
| `POST` | `/api/v1/auth/verify-password` | Public | 20 req/10min per IP; generic `401`; no session |
| `GET` | `/api/v1/me` | `requireAuth` | Safe current user; suspended → `403` |
| `GET/POST` | `/api/v1/admin/{districts,stations,trains}` | `requireAuth` + `ADMIN` | Bounded list (page/limit/search/isActive) / create (`201`, audit log) |
| `GET/PATCH` | `/api/v1/admin/{districts,stations,trains}/:id` | `requireAuth` + `ADMIN` | Detail / partial update (audit log); deactivate via `PATCH { isActive: false }` |

## File ownership (actual)
| File | Responsibility |
|---|---|
| `routes/index.ts` | `/api/v1` router; mounts `/auth`, `/me`, `/admin` |
| `modules/master-data/*` | ADMIN districts/stations/trains routes, strict Zod schemas, CRUD service + audit writes |
| `utils/validation.ts` | `parseInput(schema, input)` → normalized data or safe `400` AppError |
| `modules/authentication/auth.route.ts` | Password dry-check + rate limit |
| `modules/authentication/me.route.ts` | Current session user |
| `middleware/authentication/require-auth.ts` | Session lookup via `fromNodeHeaders`; `401` missing; `403` suspended; sets `req.user` |
| `middleware/authentication/require-role.ts` | `requireRole(...roles)`; `401` no user, `403` wrong role |
| `middleware/rate-limit.ts` | In-memory fixed window; 10k buckets; `429` + `Retry-After`; single-instance only |
| `middleware/error-handler.ts` | `AppError` → status; JSON parse → `400`; too large → `413`; unknown → `500` |
| `middleware/not-found.ts` | JSON `404` |
| `utils/response.ts` / `http-error.ts` | Envelope + `AppError` |
| `utils/constants.ts` | `ROLES`, schedule/booking/payment/ticket status enums + types |
| `types/express.d.ts` | `Express.Request.user` |
| `config/auth.ts` | Better Auth: secret/baseURL/trustedOrigins, email verification required, auto sign-in, rate limits, user fields, emailOTP, MongoDB adapter (`transaction: false`); exports `SessionUser` |
| `config/email.ts` | SMTP; dev console fallback; production missing/failed SMTP throws without OTP/PII logs |
| `config/env.ts` | Fail-fast env validation + exact origin normalization |
| `config/db.ts` | Native MongoDB shared client/db handle |
| `config/mongoose.ts` | Mongoose connection for app models (`connectMongoose`, called at startup) |
| `models/*.model.ts` + `models/index.ts` | Phase 1 Mongoose schemas/validators/indexes: districts, stations, trains, routes, schedules, seatInventories, bookings, tickets, auditLogs |

## Planned ownership
`modules/*/*.controller.ts` (HTTP mapping), `*.service.ts` (rules/state), `*.schema.ts` (Zod) for remaining domains, `modules/audit/*`, `utils/pagination.ts`, `middleware/request-id.ts`. Mongoose models and master-data module already exist. Public: districts/stations/train search/schedules. `USER`: profile/bookings/tickets. `OPERATOR`: scoped train/route/schedule/inventory/operational bookings. `ADMIN`: role governance, remaining master data, reports, audit.

## Implementation progress
- Done: A1 foundation + A4 REST foundation (app factory, middleware, env, errors/404/response, rate limiter; request ID/OpenAPI/tests pending).
- Partial: A2 DB (native + Mongoose connections, Better Auth adapter, MVP 9 models/indexes/validators; pending DB integration/index tests, extended/V2 models); A3 auth/RBAC (Better Auth + OTP, dry-check, `/me`, `requireAuth`, `requireRole`; pending role admin/audit, security events, sessions/recovery, tests); A5 admin master data (districts/stations/trains CRUD + Zod + audit; operator routes, routes/schedules, V2 coach/seat models pending).
- Not started: remaining A5–A10 (operator/scoped modules, search, booking/ticketing, remaining dashboards, QA).
- Decisions: DB values/web use lowercase `passengers`/`operators`/`admin` (canonical docs label `USER`/`OPERATOR`/`ADMIN`; explicit migration not approved). Auth flow is implemented: password dry-check → sign-in email OTP; signup email OTP → auto session. Passenger cap 1–8 reference; payment mock/manual; Stitch live/finance/refund/support screens are not MVP backend features by default.
