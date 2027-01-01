# Backend Documentation

Read in numeric order. Canonical docs roles: `USER`, `OPERATOR`, `ADMIN`; current code/DB uses `passengers`, `operators`, `admin` (documented decision).

## Files
- **01–10 implementation specs:** admin API/collections (01–02), operator API/collections (03–04), passenger booking/collections (05–06), Zod contracts (07), database schema/indexes (08), architecture/flow/packages/folder (09), API contracts/file ownership/implementation order (10).
- **11–13 references:** 11 architecture/security/conventions, 12 database architecture/indexes/integrity/tests, 13 auth/account security/RBAC.

## Current snapshot
- **Live:** Express 5 app factory; Helmet + exact CORS + `x-powered-by` off; 100kb JSON limit; Better Auth `/api/auth/*` mounted before JSON parser; `/health`; `/api/v1` router; JSON 404; central error handler; validated env; shared MongoDB native client; Better Auth email+password + email OTP (hashed, 5-min, 3/60s, `disableSignUp`, auto-sign-in after verify, change-email OTP) with explicit rate limits; Nodemailer SMTP with production fail-fast/no OTP logs; `requireAuth` (suspended block) + `requireRole`; `POST /api/v1/auth/verify-password`; `GET /api/v1/me`.
- **Removed:** public `users/test` dump and dead unsafe train/booking route files.
- **Phase 1 schema:** Mongoose `^9.14.2` + `connectMongoose()` + 9 MVP models with indexes/validators in `src/models/` (`districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`, `bookings`, `tickets`, `auditLogs`) + status enums in `utils/constants.ts`.
- **Pending:** admin/operator/passenger modules/routes, Zod, booking/ticket/payment/refund/support/notification workflows, audit-log writes, session/recovery admin flows, DB integration tests, request IDs, OpenAPI. Extended/V2 collections (`userProfiles`, `trainCoaches`, `coachSeats`, `payments`, `refunds`, `supportTickets`, `notifications`, etc.) not modeled yet.
- **Explicit deviations:** native `mongodb` driver is used only for Better Auth's handle while Mongoose handles app models; error envelope has only `error.message`; roles lowercase in code/DB.
