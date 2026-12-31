# Backend documentation

Read in numeric order. Canonical target role model: `USER` (Passenger UI label), `OPERATOR`, `ADMIN`. Current implementation stores/compares lowercase values `passengers`, `operators`, `admin` (documented decision — see docs 10, 11, 13).

## Implementation documents (01–10)
1. Admin dashboard API
2. Admin collections/actions
3. Operator train/schedule API
4. Operator collections/actions
5. Passenger booking API
6. Passenger collections/lifecycle
7. Zod validation
8. Database schema/indexes
9. Architecture/flow/packages/folder structure
10. API contracts/file ownership/implementation order

## Reference documents (11–13)
11. System architecture, security & conventions reference
12. Database architecture & integrity reference
13. Authentication, account security & RBAC reference

Docs 11–13 consolidate the essential content of the legacy `Docs/` pack (architecture, maintenance/security rules, gap-analysis decisions, database rules, auth/RBAC specifications) so this folder is self-contained after `Docs/` removal.

## Current implementation snapshot (as built)
- **Done:** Express 5 app factory, Helmet + exact-origin CORS + `x-powered-by` off, 100kb JSON limit, Better Auth `/api/auth/*` mounted before JSON parser, `/health`, `/api/v1` router, JSON 404, central error handler (AppError + malformed/oversized JSON handling), validated env config (`config/env.ts`), shared MongoDB native client (`config/db.ts`), Better Auth with MongoDB adapter + email OTP (`overrideDefaultEmailVerification`, `disableSignUp: true`, `storeOTP: "hashed"`, 300s expiry, `autoSignInAfterVerification`), explicit Better Auth rate limits + custom in-memory rate limiter, Nodemailer/SMTP OTP delivery with production fail-fast/no OTP logging, `requireAuth` (suspended block) + `requireRole`, `POST /api/v1/auth/verify-password` (rate-limited, generic 401, no session), `GET /api/v1/me`.
- **Removed security debt:** public `GET /api/v1/users/test` dump and dead unsafe train/booking route files are gone; only `/auth` and `/me` are mounted under `/api/v1`.
- **Not implemented yet:** admin/operator/passenger domain modules and routes, application collections/models (no Mongoose yet), Zod schemas, booking/ticket/payment/refund/support/notification workflows, audit logs, session/account recovery admin flows, automated test suite, request IDs, OpenAPI spec.
- **Known deviations to keep explicit:** native `mongodb` driver is currently used for the Better Auth DB handle (Mongoose target decision still pending); error envelope currently has `error.message` only (no `code`/`details`); roles are lowercase in code/DB.
