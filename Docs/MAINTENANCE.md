# Maintenance, Technology & Development Rules

## 1. Simple project rules
1. TypeScript end-to-end.
2. Keep API business logic in service files; route/controller files stay thin.
3. Keep UI components reusable but do not build a giant design system.
4. One source of truth for roles, status enums, validation schemas and API response shape.
5. No database access from Next.js.
6. Never trust role/userId/fare/availability supplied by browser.
7. Do not add dependencies unless they solve a real requirement.
8. No premature microservices, Redis, queues, Kubernetes or complex abstractions.

## 2. Suggested folder layout

```text
railway-e-ticket/
  apps/
    api/
      src/
        config/
        db/
        middleware/
        modules/
          auth/
          stations/
          trains/
          schedules/
          bookings/
          users/
          admin/
        utils/
        app.ts
        server.ts
      tests/
      package.json
      tsconfig.json
    web/
      src/
        app/
          (public)/
          (auth)/
          dashboard/
          operator/
          admin/
        components/
        features/
        lib/
        hooks/
      public/
      package.json
      tsconfig.json
  docs/
    ARCHITECTURE.md
    API.md
    decisions.md
  package.json
  .env.example
  README.md
```

## 3. Environment variables

Root or app-specific env files; never commit real secrets.

```env
# API
PORT=8000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/railway_ticketing
BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters
BETTER_AUTH_URL=http://localhost:8000
WEB_ORIGIN=http://localhost:3000

# Web
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

If Better Auth is served by Express, its base URL must point to API origin and the web client must call that API origin. Confirm the installed Better Auth version's Express integration and cookie/CORS requirements. Use a replica-set MongoDB in environments requiring transactions; MongoDB standalone does not support multi-document transactions.

## 4. Role matrix

| Capability | USER | OPERATOR | ADMIN |
|---|---:|---:|---:|
| Search public trains | Yes | Yes | Yes |
| Manage own profile | Yes | Yes | Yes |
| Create own booking | Yes | No by default | No by default |
| View own bookings | Yes | No by default | No by default |
| Create/edit train & schedule | No | Yes | Yes |
| View operational bookings | No | Yes | Yes |
| Manage user roles | No | No | Yes |
| Manage station master | No | Optional | Yes |
| View audit logs/reports | No | Limited | Yes |

Default deny. If staff also needs passenger booking, use a separate USER account rather than quietly mixing permissions.

## 5. API conventions
- Prefix: `/api/v1`.
- JSON only for application endpoints.
- Validate params, query and body with Zod.
- Pagination: `page`, `limit`; enforce max limit (e.g. 50).
- Use ISO 8601 timestamps.
- Use stable error codes, not raw database errors.
- `401` unauthenticated, `403` forbidden, `404` missing, `409` conflict, `422` validation, `500` unexpected.
- Add request ID to logs.
- OpenAPI document lives in `docs/API.md` or generated spec.

## 6. Frontend UX rules
- Mobile-first; primary search visible immediately.
- Search requires only origin, destination, date and passenger count.
- Show clear fare, departure, arrival, duration and seat availability.
- Keep booking steps short: journey → passenger details → review → confirmation.
- If user is logged out, redirect to login and return to the selected journey after login.
- Use friendly Bengali copy; never show raw stack traces.
- Include skeleton/loading, no-results, API-error, form-validation and success states.
- Accessible labels, focus states, keyboard support, sufficient contrast.
- Dashboard nav changes by role; hiding a button is not authorization.

## 7. Security checklist
- Server-side RBAC middleware on every protected route.
- Public sign-up always creates USER.
- Admin role change endpoint is ADMIN-only and audited.
- Secure, HttpOnly cookies; correct SameSite/Secure settings.
- Exact CORS origin allowlist and credentials.
- Helmet, rate limits, request body limits.
- Zod validation and output shaping.
- Passwords handled only by Better Auth.
- No secrets, session tokens or personal identity data in logs.
- Atomic seat reservation; idempotency on booking creation.
- Prevent users from reading another user's booking/ticket by ID guessing.

## 8. Local development commands (suggested)
Exact scripts may be adjusted once package files are created:
- `npm install`
- `npm run dev` — run web and API concurrently
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

Expected ports: Next.js 3000, Express 8000.

## 9. Definition of done for every phase
- App starts without errors.
- Lint and typecheck pass.
- Tests for changed business rules pass.
- No unrelated files changed.
- README/docs updated if commands, routes or schema changed.
- Agent reports files changed, commands run, test output, known limitations and next phase.
