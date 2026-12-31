# Backend 10 — API Contracts, Folder/File Responsibilities & Implementation Order

## Shared response contract
Success: `{ success: true, data, meta? }`
Failure: `{ success: false, error: { code, message, details? } }`
Use consistent HTTP status codes. Do not leak stack traces or raw database errors.

## File responsibilities
| File/module | Responsibility |
|---|---|
| `app.ts` | Compose middleware, Better Auth handler and REST routers |
| `server.ts` | Start server, handle shutdown |
| `config/env.ts` | Validate environment variables; no secret logging |
| `config/db.ts` | Shared Mongoose connection lifecycle |
| `config/auth.ts` | Better Auth config and supported role extension |
| `middleware/require-auth.ts` | Resolve trusted server-side session |
| `middleware/require-role.ts` | Role authorization |
| `middleware/validate-request.ts` | Zod params/query/body validation |
| `middleware/error-handler.ts` | Normalize errors |
| `modules/*/*.routes.ts` | Route declarations only |
| `modules/*/*.controller.ts` | HTTP input/output mapping |
| `modules/*/*.service.ts` | Business rules and state transitions |
| `modules/*/*.model.ts` | Mongoose schema/model/index |
| `modules/*/*.schema.ts` | Zod request validation |
| `modules/audit/*` | Append-only staff action log |
| `utils/api-response.ts` | Shared envelope |
| `utils/pagination.ts` | Safe bounded pagination |

## API ownership map
- Public: districts, stations, train search, schedule details.
- `USER`: profile, booking create/read, own tickets, optional saved passengers.
- `OPERATOR`: train/route/schedule/inventory and operational booking views within scope.
- `ADMIN`: user/role governance, master-data governance, reports and audit.
- Both staff roles must be checked on the API, not only the frontend.

## Implementation order
A1 foundation → A2 DB/models → A3 Better Auth/RBAC → A4 REST foundation → A5 operator master data → A6 search → A7 booking/ticket → A8 user UI support → A9 admin/operator UI support → A10 QA/release. Keep each phase within its source agent file's scope.

## Source conflicts to preserve explicitly
- Canonical `ARCHITECTURE.md` uses `USER`, `OPERATOR`, `ADMIN`; `authentication.md` describes lowercase `passengers`, `operators`, `admin` and an email-OTP/password-check flow. Current code now uses that lowercase role model and email-OTP/password-check flow (see resolved decisions below); canonical uppercase names remain the documented target label pending an explicit migration.
- A7 says baseline passenger cap is configured; the V2 gap analysis says 1–8. Confirm one cap before implementation.
- MVP payment is mock/manual; Stitch finance/payment screens are UI references, not proof of a real gateway.
- Stitch includes live-train-status, refund, claims and support screens; these are not automatically MVP backend features.

## Current implementation status (as built)
### Actual contracts
- Success: `{ success: true, data }` (`sendOk(res, data, status=200)`).
- Failure: `{ success: false, error: { message } }` (`sendError(res, message, status=500)`). Planned `code`/`details` fields and `meta` pagination are not implemented yet.
- Statuses in use: `200` success, `400` bad/missing input or malformed JSON, `401` unauthenticated/invalid credentials, `403` forbidden/role/suspended, `404` JSON not found, `413` oversized body, `429` rate limited with `Retry-After`, `500` unexpected/managed server error.
- `AppError(message, status)` exists in `utils/http-error.ts`; `errorHandler` maps `AppError`, parser errors and unknown errors without leaking stack traces or DB internals.

### Actual file responsibilities added
| File | Responsibility |
|---|---|
| `routes/index.ts` | `/api/v1` router; currently mounts `/auth` (`verify-password`) and `/me` |
| `modules/authentication/auth.route.ts` | `POST /api/v1/auth/verify-password` dry-check + rate limit |
| `modules/authentication/me.route.ts` | `GET /api/v1/me` behind `requireAuth` |
| `middleware/authentication/require-auth.ts` | Better Auth session lookup via `fromNodeHeaders`, `401` missing, `403` suspended, sets `req.user` |
| `middleware/authentication/require-role.ts` | `requireRole(...roles)` — `401` if no `req.user`, `403` if role not allowed |
| `middleware/rate-limit.ts` | Reusable fixed-window in-memory limiter; `429` + `Retry-After`; 10k bucket cap; single-instance only |
| `middleware/error-handler.ts` | `AppError` → status; JSON parse → `400`; too large → `413`; unknown → generic `500` |
| `middleware/not-found.ts` | JSON `404` for unmatched routes |
| `utils/response.ts` | `sendOk` / `sendError` envelope |
| `utils/http-error.ts` | `AppError` class |
| `utils/constants.ts` | `ROLES = { PASSENGER: "passengers", OPERATOR: "operators", ADMIN: "admin" }` + `Role` type |
| `types/express.d.ts` | `Express.Request.user` augmentation |
| `config/auth.ts` | Better Auth config: required email verification, auto sign-in after verification, explicit rate limit (global 100/60s; `/sign-in/email` + `/sign-up/email` 5/60s), user fields (`phone`, `role`, `coverImage`, `status`, `payment`), emailOTP (`overrideDefaultEmailVerification`, `disableSignUp: true`, `storeOTP: "hashed"`, `expiresIn: 300`, rate limit 3/60s, `changeEmail`), MongoDB adapter (`transaction: false`) |
| `config/email.ts` | SMTP transport; dev-only OTP console fallback; production missing/failed SMTP throws without OTP/PII logs; 5-minute expiry copy |
| `config/env.ts` | Fail-fast env validation + exact origin normalization |
| `config/db.ts` | Native MongoDB shared client/db handle (default DB `Raylway_Express`) |
| `config/auth.ts` | Also exports `SessionUser` type for Express middleware typing |

### Live routes
| Method | Path | Access | Notes |
|---|---|---|---|
| `GET` | `/health` | Public | `{ success: true, service: "railway-api" }` |
| `*` | `/api/auth/*` | Public | Better Auth handler (must stay before `express.json`) |
| `POST` | `/api/v1/auth/verify-password` | Public | Rate-limited 20 req/10 min per IP; generic 401; no session |
| `GET` | `/api/v1/me` | `requireAuth` | Returns current safe user; suspended blocked |

### Implementation order progress
- **A1 foundation / A4 REST foundation:** largely done (Express app factory, middleware chain, env, error/404/response, security headers, rate limiter; request ID/OpenAPI/tests still pending).
- **A2 database:** partial — MongoDB connection + Better Auth adapter live; Mongoose/application models/indexes pending.
- **A3 authentication/RBAC:** core done — Better Auth email/password + OTP, custom dry-check, session endpoint, `requireAuth`, `requireRole`, auto sign-in after verification, hardened OTP/rate limits/prod email rules. Pending: admin role management/audit, account security events, session/recovery APIs, full validation schemas, automated tests.
- **A5–A10:** not started (operator master data, search, booking/ticketing, user dashboard APIs, admin/operator APIs, QA).
- Removed legacy leaks/dead code: public `users/test` dump, unmounted unsafe `trains`/`bookings` route files.

### Conflict decisions now resolved by code
- Roles: current code/DB/web use lowercase `passengers`, `operators`, `admin` (`ROLES` constant; web normalizes singular/plural). Canonical uppercase `USER`/`OPERATOR`/`ADMIN` remains the docs target label; keep this as a documented decision until an explicit migration is approved.
- Auth flow: current implementation uses the legacy-spec flow — email+password dry-check via `POST /api/v1/auth/verify-password` followed by email OTP sign-in via Better Auth `emailOtp` (no session before OTP). Signup verification uses email OTP with auto session. Treat this as the implemented current contract (see Backend 13 / Frontend 12).
- Booking passenger cap: application policy reference 1–8 (Backend 11/12), not yet coded.
- Payment remains mock/manual; Stitch live status/finance/refund/support screens are not MVP backend features.
