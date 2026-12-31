# Frontend 26 — Architecture, Security & Conventions Reference

> Consolidated from the legacy `Docs/` architecture, maintenance, gap-analysis and role-pack files before `Docs/` removal. This file is the frontend source of truth for architecture boundaries, security rules and conventions; detailed screens remain in Frontend 01–25.

## 1. System architecture and ownership
```mermaid
flowchart LR
  U[Browser] --> W[Next.js Web :3000]
  W -->|JSON REST + cookie/session| A[Express API :8000]
  A --> D[(MongoDB)]
  A --> BA[Better Auth /api/auth/*]
  BA --> D
```
- Monorepo (`apps/web`, `apps/api`). Web and API are separate deployables.
- **API is the single source of truth** for authentication, authorization, roles, business rules, fares, availability and persistence.
- **Web must never connect directly to MongoDB** and must not instantiate Better Auth server config or hold DB/auth secrets. Web only calls API.
- Client auth calls go through `authClient` (`lib/auth-client.ts`) to Better Auth at `${API_BASE}/api/auth/*`.
- Server session resolution goes through API `GET /api/v1/me` using the incoming cookie (`lib/server-auth.ts`), fail-closed on network/API failure.
- Modular monolith; no microservices, Redis/queues/Kubernetes or duplicate state libraries unless separately approved.

## 2. Roles, permissions and routing
Canonical target roles: `USER` (UI label Passenger), `OPERATOR`, `ADMIN`.
Current implementation values in API DB and web comparisons: `passengers`, `operators`, `admin`; web helper normalizes both `passenger/passengers` and `operator/operators` (`getRole`, `getDashboardPath` in `lib/server-auth.ts`). Keep this documented decision until an explicit migration is approved.

| Capability | USER / passengers | OPERATOR / operators | ADMIN / admin |
|---|---:|---:|---:|
| Search public trains | Yes | Yes | Yes |
| Manage own profile | Yes | Yes | Yes |
| Create/view own bookings | Yes | No by default | No by default |
| Manage trains/routes/schedules | No | Yes (assigned scope) | Yes |
| View operational bookings | No | Yes (scoped, minimum PII) | Yes |
| Manage user roles/operators | No | No | Yes |
| Station master management | No | Optional/read-only | Yes |
| Reports/audit logs | No | Limited | Yes |

- Public signup always creates passenger role; privileged roles are assigned only by admin-controlled backend flow.
- Default deny. Frontend guards/nav hiding are UX only; API authorization is mandatory and independent.
- Dashboard access after server session resolution:
  - `/dashboard` → role redirect helper only (not a security boundary)
  - Passenger: `/dashboard/passengers` (+ planned nested routes)
  - Operator: `/dashboard/operators`
  - Admin: `/dashboard/admin`
- Pending feature rolls (from dashboard pack): `/dashboard/passengers` overview/bookings/profile/payments/travel planner/wishlist/saved searches/support/reviews; `/dashboard/operators` train/schedule/booking/passenger/support; `/dashboard/admin` users/operators/train-route/bookings/finance/reports/settings/audit. See Frontend 27 for feature specs and current status.

## 3. API contracts and data fetching conventions
- REST prefix `/api/v1` (plus Better Auth `/api/auth/*`).
- Actual API envelopes as built: success `{ success: true, data }`; error `{ success: false, error: { message } }`. Planned fields (`meta`, `error.code`, `error.details`) are not available yet; client parsing must remain defensive.
- `API_BASE` is centralized in `src/lib/api.ts` from `NEXT_PUBLIC_API_BASE_URL` (fallback `http://localhost:8000`). Never hardcode API URLs across pages.
- Fetch cookies with `credentials: "include"` only to the configured API origin. Server-side helper forwards the incoming `cookie` header and uses `cache: "no-store"`.
- Handle errors distinctly: `401` unauthenticated, `403` forbidden/suspended, `404` missing, `409` conflict, validation (`400`/`422`), `429` rate limited (`Retry-After`), network failure. Never show raw stack traces or backend internals.
- Server components are preferred for safe initial reads where compatible; client components only for interactive controls. URL state for shareable search/filter/pagination where practical; local state for dialogs/temp form values; avoid duplicating server state in multiple global stores.
- Keep explicit cache invalidation/refresh after mutations (`router.refresh()` where used).

## 4. Security rules
- No database access from Next.js; no Better Auth server instance, MongoDB driver or auth secret in `apps/web`.
- Exact CORS origin allowlist with credentials on API; web API URL must match configured API origin.
- Cookies: Better Auth-managed HttpOnly session cookie; never store passwords, session tokens or OTP in `localStorage`/`sessionStorage` or persistent browser storage.
- Prevent open redirects: only allow same-origin internal paths (`isSafeInternalPath` rejects non-`/` start, `//host`, backslash, non-local origin). `callbackUrl` must be validated before `router.push`/redirect.
- Never trust client-supplied role/userId/fare/availability/payment state; render only server-authoritative values. Never show payment success before API confirmation.
- Generic auth error messages to reduce account enumeration; disable duplicate submissions while requests are in flight.
- No secrets, session tokens or full personal identity data in logs/analytics/URLs where avoidable.
- Security headers: `next.config.ts` sets `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. API Helmet headers are separate.
- Public signup form collects name/email/phone/password; phone format check is client-assistive, server validation authoritative.
- Booking/admin/finance mutations require confirmation, reason where specified, and server success before showing success.
- Feature-boundary protection: hide or clearly label demo/unavailable features until their APIs exist.

## 5. Environment and configuration
- Frontend env keys required by code: `NEXT_PUBLIC_API_BASE_URL` (API origin; fallback `http://localhost:8000`) and `NEXT_PUBLIC_APP_BASE_URL` (web origin; also read by API for CORS/trustedOrigins). `apps/web/.env.example` currently also lists legacy keys `NODE_ENV`, `NEXT_PUBLIC_APP_URL`, `RESEND_API_KEY`, `NEXT_PUBLIC_IMGBB_API_KEY`; no web code uses `RESEND_API_KEY`/`NEXT_PUBLIC_APP_URL`, and only an unused stub (`components/test/file.tsx`) references ImgBB. Do not put server secrets in `NEXT_PUBLIC_*` variables.
- `NEXT_PUBLIC_*` values are embedded at build time — set correct origin before `next build`; do not put secrets in public env vars.
- Never read or commit real `.env`. Never expose backend secrets in client bundles.
- API expects `BETTER_AUTH_URL` (API origin, e.g. `http://localhost:8000`), exact `NEXT_PUBLIC_APP_BASE_URL` (web origin, e.g. `http://localhost:3000`), `BETTER_AUTH_SECRET` ≥ 32 chars; CORS + Better Auth `trustedOrigins` use that exact web origin.
- Web dev port 3000, API dev port 8000 (repo scripts: root-level `npm run typecheck`, `npm run build`, workspace builds).

## 6. UX, responsiveness and accessibility standards
- Mobile-first, no horizontal overflow. Tables become cards or controlled horizontal scroll on small screens; touch targets, sticky actions and dialogs work on narrow viewports. Desktop may use persistent sidebar; mobile uses accessible drawer/sheet.
- Semantic HTML/landmarks/headings, labels, descriptive errors, keyboard navigation, visible focus, dialog focus management, contrast, reduced motion, status announcements.
- Friendly Bengali-primary copy; never show raw errors. Loading skeletons, empty states with action, recoverable error with retry, form validation states and success feedback are mandatory for data screens.
- Auth UX: password manager/autofill compatible, accessible labels/focus, duplicate-submit disabled, preserve redirect destination safely, return logged-in users away from auth pages.
- Booking UX (target): keep steps short (journey → passenger details → review → confirmation); show fare/departure/arrival/duration/availability clearly; if logged out, preserve selected journey and return after login; show hold expiry only if server provides it; clear mock/manual payment label.
- Performance: optimize images, avoid unnecessary client components, lazy-load non-critical modules, paginate large lists, debounce search, prevent repeated requests, keep dependency footprint small.
- Admin/operator lists: paginated server-side filtering, bounded tables, allowlisted sort, safe columns (never credentials/identity secrets), show `Asia/Dhaka` times and data freshness/demo labels.

## 7. Product invariants affecting UI
- Persist UTC in API; display business dates/times in `Asia/Dhaka`.
- Booking policy: 1–8 passengers per booking (application policy); one passenger snapshot/seat per passenger; multi-coach split requires explicit user consent; fare/status/ticket number server-derived.
- Booking statuses: `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED`; payment statuses only supported MVP values (`NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `REFUNDED`). MVP payment is mock/manual only — never claim real gateway processing.
- Availability is route-segment aware (not just total seats): A→B and B→C can reuse a seat; A→C conflicts. UI must not invent availability.
- Ticket is shown/issued only after booking confirmation; cancelled/expired/failed states must be explicit. Owner-only data: never render another user's booking/ticket/profile.
- Wishlist vs Saved Search vs Saved Booking vs Confirmed Booking vs Travel Plan are distinct concepts (see Frontend 27); unbooked plan/saved search never implies held seat.
- Notifications/email/reminders: in-app first-party; email only when backend provider configured; do not claim sent email unless delivery confirmed; reminder defaults 24h/4h + optional 1h configurable.
- Support/report lifecycle with participant/scope checks; reports may share support tickets; no unsupported official railway policy/certification claims.

## 8. Feature boundaries (Stitch is UI reference, not backend capability)
- Not implied by designs: live train GPS/status, real payment gateway, automatic refunds, real email delivery, command palette/notifications, support tickets, advanced seat maps, phone OTP/SMS.
- Clearly label demo data/limitations (project is not official Bangladesh Railway service).
- Remaining decisions requiring approval: payment/refund policy, hold duration, notification defaults, provider enablement, verified production railway data source, ticket-per-booking vs per-passenger.

## 9. QA expectations and documentation maintenance
- Test layers: unit/component (validation/status/role nav/dialogs), integration (API client error mapping/auth redirect return/booking flow), E2E Playwright (public search, signup/sign-in, role dashboard routing, booking happy path, owner-only visibility, operator workflow, admin role management).
- Visual checks against Stitch references at mobile/tablet/desktop; no unverified "pixel-perfect" claims.
- Acceptance: no broken navigation, console errors, unhandled rejections, inaccessible controls or horizontal overflow; cover loading/empty/error/success and Bengali rendering; verify role gates with direct URLs.
- Run `npm run typecheck -w web` and `npm run build -w web` (build needs `NEXT_PUBLIC_API_BASE_URL`); report actual commands/results.
- This frontend folder + `apps/api/backend/` replace legacy `Docs/`; update relevant numbered docs when routes, auth flow, env vars or conventions change.
