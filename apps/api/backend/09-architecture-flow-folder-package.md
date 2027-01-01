# Backend 09 — Architecture, Flow & Folder Structure

## Runtime architecture
`apps/web` (Next.js) → HTTP/JSON + Better Auth cookies → `apps/api` (Express) → services → data layer → MongoDB. Web never connects to MongoDB. Modular monolith only: no microservices, Redis, queues or extra infrastructure unless approved.

## Request flow (current)
`x-powered-by off → helmet → cors(exact origin, credentials) → /api/auth/* (Better Auth raw handler) → express.json(100kb) → GET /health → /api/v1 router → notFound JSON 404 → errorHandler`.

- `app.ts` exports `createApp()`; `server.ts` listens and connects MongoDB.
- Helmet uses `crossOriginResourcePolicy: "cross-origin"` for the separate web origin.
- Success envelope `{ success: true, data }`; error `{ success: false, error: { message } }`.
- Malformed JSON → `400`, body > 100kb → `413`, unknown errors → generic `500` (server log only).
- Current admin master-data flow adds Zod validation (`utils/validation.ts`), service layer and audit writes for districts/stations/trains. Planned flow adds request IDs, transactions and remaining module validation/audit.

## Request flow (target modules)
Route → controller (HTTP mapping) → service (business rules/state/transactions) → model/repository (Mongoose) → MongoDB. REST routes stay thin; services own invariants; staff mutations append `auditLogs`.

## Booking flow (target)
```mermaid
flowchart TD
  A[Public train search] --> B[Select schedule and class]
  B --> C{Authenticated USER?}
  C -- No --> D[Sign in or sign up]
  D --> E[Return to selected journey]
  C -- Yes --> E[Enter passenger details]
  E --> F[Server validates schedule, segment and passengers]
  F --> G[Server calculates fare]
  G --> H[Atomic inventory reservation]
  H --> I{Available?}
  I -- No --> J[Return availability conflict]
  I -- Yes --> K[Create booking with idempotency]
  K --> L[Mock/manual payment in MVP]
  L --> M{Confirmed?}
  M -- No --> N[Fail/expire and release once]
  M -- Yes --> O[Confirm booking and issue ticket]
```

## Actual folder structure
```text
apps/api/
  src/
    app.ts
    server.ts
    config/
      env.ts        # fail-fast env validation, exact origin normalization
      db.ts         # native MongoDB client + shared db handle (Better Auth)
      mongoose.ts   # Mongoose connection for app models
      auth.ts       # Better Auth + emailOTP + MongoDB adapter
      email.ts      # SMTP + dev-only OTP fallback
    middleware/
      authentication/require-auth.ts   # session + suspended 403
      authentication/require-role.ts   # requireRole(...roles)
      error-handler.ts
      not-found.ts
      rate-limit.ts
    models/             # Phase 1 Mongoose models + index.ts barrel
      district.model.ts, station.model.ts, train.model.ts, route.model.ts
      schedule.model.ts, seat-inventory.model.ts, booking.model.ts
      ticket.model.ts, audit-log.model.ts
    modules/authentication/
      auth.route.ts   # POST /api/v1/auth/verify-password
      me.route.ts     # GET /api/v1/me
    modules/master-data/
      master-data.route.ts    # ADMIN districts/stations/trains routes
      master-data.schema.ts   # strict Zod schemas
      master-data.service.ts  # CRUD + audit log writes
    routes/index.ts   # mounts /auth, /me, /admin under /api/v1
    types/express.d.ts
    utils/{constants,http-error,response,validation}.ts
  backend/            # these docs
```
Planned but not created: domain modules (`users`, `routes`, `schedules`, `inventory`, `bookings`, `tickets`, remaining `admin`, `operator`, `audit`), schemas for other modules, `request-id.ts`, `tests/`. Schema models live in `src/models/` for now; domain modules import them from there.

## Actual packages & scripts
- Runtime: `express ^5.3.0`, `better-auth ^1.7.30`, `@better-auth/mongo-adapter ^1.7.30`, `mongodb ^7.10.0`, `mongoose ^9.14.2`, `nodemailer ^10.6.6`, `helmet ^9.0.0`, `cors ^2.8.6`, `zod ^4.6.7`.
- Dev: `typescript ^7.0.2`, `tsx ^4.23.15`, `@types/{express,cors,nodemailer,node}`.
- Not installed yet: `express-rate-limit`, `vitest`/`supertest`.
- Scripts: `dev` (tsx watch + env file), `build` (tsc), `start` (node dist/server.js), `typecheck` (tsc --noEmit).

## Actual env keys
`MONGODB_CONNECTION_STRING` (required), `MONGODB_DB_NAME` (code fallback `Railway_Express`), `PORT` (default 8000), `BETTER_AUTH_SECRET` (required, ≥32 chars), `BETTER_AUTH_URL` (required origin), `NEXT_PUBLIC_APP_BASE_URL` (required web origin), `SMTP_HOST/PORT/USER/PASS/FROM` (optional; port default 587). `.env.example` also lists `NEXT_PUBLIC_API_BASE_URL` for shared reference, but API code does not read it. Never read/commit real `.env`.

## Auth flow (current)
Better Auth `/api/auth/*`: email+password with required email verification, email OTP plugin (`overrideDefaultEmailVerification`, `disableSignUp: true`, hashed OTP, 300s expiry, 3/60s limit, change-email OTP), `autoSignInAfterVerification`, explicit core rate limits (100/60s; sign-in/sign-up 5/60s), user fields above. Custom `POST /api/v1/auth/verify-password` dry-checks password (20/10min per IP, no session); `GET /api/v1/me` is protected by `requireAuth`. Better Auth handler is mounted before the JSON parser. Removed legacy `users/test` dump and dead unsafe train/booking routes.
