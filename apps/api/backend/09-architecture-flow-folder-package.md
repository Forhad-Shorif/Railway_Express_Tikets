# Backend 09 — Architecture, Flowchart, Packages & Folder Structure

## Runtime architecture
`apps/web` (Next.js) → HTTP/JSON + Better Auth cookies → `apps/api` (Express) → domain services → Mongoose models → MongoDB. Web must never connect directly to MongoDB. Use a modular monolith; no microservices, Redis, queues or unnecessary infrastructure.

## Request flow
1. Express request ID / security headers / CORS.
2. Better Auth handler mounted at `/api/auth/*` in the order required by installed Better Auth + Express versions.
3. REST middleware: parse request, authenticate session, authorize role, validate Zod schema.
4. Route → controller → service → model/repository.
5. Service enforces business invariants and transaction/conditional update.
6. Centralized response/error handler.
7. Audit event for staff mutations.

## Booking flowchart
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
  H --> I{Reservation succeeds?}
  I -- No --> J[Return availability conflict]
  I -- Yes --> K[Create booking with idempotency]
  K --> L[Mock/manual payment in MVP]
  L --> M{Confirmed by supported flow?}
  M -- No --> N[Fail/expire and release once]
  M -- Yes --> O[Confirm booking and issue ticket]
```

## Suggested API folder structure
```text
apps/api/
  src/
    app.ts
    server.ts
    config/
      env.ts
      db.ts
      auth.ts
    middleware/
      require-auth.ts
      require-role.ts
      validate-request.ts
      error-handler.ts
      not-found.ts
      request-id.ts
    modules/
      auth/
      users/
      districts/
      stations/
      trains/
      routes/
      schedules/
      inventory/
      bookings/
      tickets/
      admin/
      operator/
      audit/
    utils/
      api-response.ts
      app-error.ts
      object-id.ts
      pagination.ts
    tests/
  package.json
```

## Package baseline
- Runtime: `express`, `mongoose`, `better-auth`, `zod`, `helmet`, `cors`, `express-rate-limit`.
- Development: `typescript`, `tsx`, `vitest` (or one agreed test runner), `supertest`, `@types/*`, lint tooling.
- Use exact versions compatible with Node.js and the selected Better Auth/Express major versions; verify official package docs during implementation.
- Do not install duplicate validation, ORM or test stacks.

## Environment and secrets
Use validated environment config and `.env.example` placeholders only. Never read, print, commit or place real `.env` values in docs.

## Current implementation (as built)
### Actual folder structure
```text
apps/api/
  src/
    app.ts
    server.ts
    config/
      env.ts        # required-key + origin/secret validation
      db.ts         # native MongoDB client + shared db handle
      auth.ts       # Better Auth + emailOTP + MongoDB adapter
      email.ts      # Nodemailer SMTP + dev-only OTP fallback
    middleware/
      authentication/
        require-auth.ts   # session + suspended (403) check
        require-role.ts   # requireRole(...roles)
      error-handler.ts
      not-found.ts
      rate-limit.ts       # reusable in-memory fixed-window limiter
    modules/
      authentication/
        auth.route.ts     # POST /api/v1/auth/verify-password
        me.route.ts       # GET /api/v1/me
    routes/
      index.ts            # mounts /auth, /me under /api/v1
    types/
      express.d.ts        # Express.Request.user augmentation
    utils/
      constants.ts        # ROLES (passengers/operators/admin)
      http-error.ts       # AppError
      response.ts         # sendOk/sendError envelope
  backend/                # these docs
  package.json
  tsconfig.json
```
Planned directories not yet created: `modules/{users,districts,stations,trains,routes,schedules,inventory,bookings,tickets,admin,operator,audit}`, `validate-request.ts`, `request-id.ts`, `tests/`.

### Actual request flow
`helmet → cors(exact origin, credentials) → /api/auth/* (Better Auth raw handler) → express.json(100kb) → GET /health → /api/v1 router → notFound(404 JSON) → errorHandler`.
- `app.ts` exports `createApp()` (importable for tests); `server.ts` starts listening and connects MongoDB.
- `x-powered-by` disabled; Helmet `crossOriginResourcePolicy: "cross-origin"` so web origin can fetch API responses.
- Error contract as built: success `{ success: true, data }`; error `{ success: false, error: { message } }`; malformed JSON → `400`, body > 100kb → `413`, unknown → generic `500` logged server-side only.
- Auth flow: Better Auth owns `/api/auth/*` (email+password, email verification required, email OTP plugin with hashed OTP/5-min expiry/`disableSignUp` for sign-in OTP, `autoSignInAfterVerification`, change-email OTP) + custom `POST /api/v1/auth/verify-password` password dry-check with per-IP rate limiting; `GET /api/v1/me` behind `requireAuth`.
- Removed: public `users/test` dump, dead unsafe `trains/routes.ts` and `bookings/chech.ts` routes.

### Actual package baseline
- Runtime: `express ^5.3.0`, `better-auth ^1.7.30`, `@better-auth/mongo-adapter ^1.7.30`, `mongodb ^7.10.0`, `nodemailer ^10.6.6`, `helmet ^9.0.0`, `cors ^2.8.6`.
- Dev: `typescript ^7.0.2`, `tsx ^4.23.15`, `@types/express`, `@types/cors`, `@types/nodemailer`, `@types/node`.
- Not installed yet: `mongoose`, `zod`, `express-rate-limit` (custom middleware instead), `vitest`/`supertest`.
- Scripts: `dev` (`tsx watch --env-file-if-exists=src/.env src/server.ts`), `build` (`tsc`), `start` (`node dist/server.js`), `typecheck` (`tsc --noEmit`).

### Actual env keys (see `src/.env.example`)
`MONGODB_CONNECTION_STRING`, `NEXT_PUBLIC_APP_BASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SMTP_HOST`, `SMTP_PORT` (default 587), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`; optional runtime `PORT` (default 8000), `MONGODB_DB_NAME` (default `Raylway_Express`). `src/.env.example` also lists `NEXT_PUBLIC_API_BASE_URL` for shared reference, but `config/env.ts` does not read it (web uses it). Env shape/validation is in `config/env.ts`: required strings non-empty; `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_BASE_URL` exact http(s) origins (wildcard/path/query/hash rejected, trailing slash normalized); `BETTER_AUTH_SECRET` ≥ 32 chars; SMTP optional with dev console fallback / production fail-fast in `config/email.ts`. Never read/commit real `.env`.
