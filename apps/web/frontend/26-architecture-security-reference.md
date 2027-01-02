# Frontend 26 — Architecture, Security & Conventions

> Frontend quick reference. Screens: 01–25. Dashboard/role features: 27. Guards/routes: 21. API helpers: 20. Backend rules: `apps/api/backend/11–13`.

## 1. Architecture
```mermaid
flowchart LR
  B[Browser] --> W[Next.js Web :3000]
  W -->|REST + cookie| A[Express API :8000]
  A --> BA[Better Auth /api/auth/*]
  A --> DB[(MongoDB)]
```
- Monorepo (`apps/web`, `apps/api`), separate deployables; modular monolith only (no microservices/Redis/queues/extra state libraries without approval).
- **API is the single source of truth** for auth, roles, fares, availability, rules and data. **Web never touches MongoDB, DB/auth secrets or Better Auth server config.**
- Client auth uses `authClient` to `${API_BASE}/api/auth/*`; server session uses API `GET /api/v1/me` with forwarded cookie (`lib/server-auth.ts`), fail-closed.

## 2. Roles & routes
Canonical docs: `USER` (Passenger), `OPERATOR`, `ADMIN`. Current API DB/web values: `passengers`/`operators`/`admin`; `getRole` normalizes singular/plural. Keep until explicit migration.

| Area | Passenger | Operator | Admin |
|---|---:|---:|---:|
| Search/public + own profile | Yes | Yes | Yes |
| Own bookings | Yes | No by default | No by default |
| Trains/routes/schedules | No | Yes (assigned scope) | Yes |
| Operational bookings/passengers | No | Yes (scoped, min PII) | Yes |
| Roles/operators/station master/reports | No | Optional read-only/limited | Yes |

- Public signup always passenger; privileged roles admin-assigned via backend only. Default deny; frontend guards/nav hiding are UX only, API authorization is mandatory.
- Current routes: `/` + `/search` use the seeded catalog API; `/booking/[scheduleId]` and `/booking/confirmation/[bookingId]` are passenger-auth pilot booking pages; `/dashboard/passengers/bookings` is live. `/dashboard` role redirect; `/dashboard/operators` has overview + nested demo pages with labelled sample data and local-only actions (no APIs); other passenger pages are labelled demo and `/dashboard/admin` is a guard placeholder. Admin guard requires exact `admin`. Planned features: 27.

## 3. API & data
- Envelopes as built: success `{ success: true, data }`; error `{ success: false, error: { message } }`. Planned `meta`, `error.code`, `error.details` are unavailable; parse defensively.
- `API_BASE` in `src/lib/api.ts` from `NEXT_PUBLIC_API_BASE_URL` (fallback `http://localhost:8000`); no hardcoded URLs in pages.
- Cookies only to configured API origin (`credentials: "include"`); server helper forwards cookie with `cache: "no-store"`.
- Handle `401`/`403`/`404`/`409`/validation/`429`/network distinctly; never render stack traces or backend internals.
- Server components for safe initial reads, client components for interaction; URL state for shareable filters/search/page, local state for dialogs/forms; no duplicated server state across global stores; refresh after mutations.

## 4. Security
- No MongoDB driver, Better Auth server setup or `@better-auth/mongo-adapter` in web.
- Better Auth-managed HttpOnly cookie; never store passwords, session tokens or OTP in `localStorage`/`sessionStorage`/persistent browser storage.
- Validate `callbackUrl` with `isSafeInternalPath` (reject non-`/` start, `//host`, backslash, non-local origin); sign-in default `/dashboard`.
- Never trust client role/userId/fare/availability/payment state; render server values only; show payment/booking success only after API confirms.
- Generic auth errors, duplicate-submit disabled, autofill/password-manager friendly. No secrets in `NEXT_PUBLIC_*` (embedded at build time); no tokens/full identity in logs or URLs.
- `next.config.ts`: `poweredByHeader: false`, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

## 5. Environment
- Code reads `NEXT_PUBLIC_API_BASE_URL` (API origin) and `NEXT_PUBLIC_APP_BASE_URL` (web origin; also read by API CORS/trustedOrigins). `.env.example` still lists unused legacy keys `NODE_ENV`, `NEXT_PUBLIC_APP_URL`, `RESEND_API_KEY`, `NEXT_PUBLIC_IMGBB_API_KEY` (ImgBB only in unused stub `components/test/file.tsx`).
- API expects `BETTER_AUTH_URL` (API origin), exact `NEXT_PUBLIC_APP_BASE_URL`, `BETTER_AUTH_SECRET` ≥32 chars. Set `NEXT_PUBLIC_*` before `next build`; never read/commit real `.env`. Dev ports: web 3000, API 8000.

## 6. UX, accessibility & performance
- Mobile-first, no horizontal overflow; tables become cards/controlled-scroll; touch targets, sticky actions and dialogs work on narrow screens; desktop persistent sidebar, mobile accessible drawer/sheet.
- Semantic landmarks/headings, labels, descriptive errors, keyboard navigation, visible focus, dialog focus management, contrast, reduced motion, status announcements.
- Bengali-primary friendly copy; never raw errors. Data screens need skeleton, empty state with action, retryable error, validation and success feedback.
- Booking UX: short steps (journey → passengers → review → confirm); clear fare/time/duration/availability; preserve journey across sign-in; hold expiry only when server provides it; label no-payment pilot (`NOT_REQUIRED`) until a gateway is connected.
- Lists: server-side pagination/filtering, bounded tables, allowlisted sort, safe columns, `Asia/Dhaka` display, freshness/demo labels.
- Performance: optimize images, avoid unnecessary client components, lazy-load non-critical modules, paginate large tables, debounce search, prevent duplicate requests, lean dependencies.

## 7. Product invariants
- API stores UTC, UI displays `Asia/Dhaka`; overnight routes use `dayOffset`.
- Booking: 1–8 passengers; one snapshot + one seat assignment per passenger; fare/status/ticket number server-derived. Current checkout creates `CONFIRMED` + `NOT_REQUIRED` immediately (no online payment); cancellation releases inventory once and marks the ticket cancelled.
- Booking states `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED`; payment states `NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `REFUNDED`. Current pilot uses `NOT_REQUIRED` only; no payment gateway.
- Current MVP availability is class-level per schedule/coach with auto-assigned seat references (`coachCode-index`), not segment reuse. Target segment-aware rule: A→B + B→C may reuse a seat; A→C conflicts. Ticket shown/issued only after confirmation; explicit cancelled/expired/failed states; owner-only data.
- Wishlist ≠ saved search ≠ saved booking ref ≠ confirmed booking ≠ travel plan; unbooked items never imply held seats (27).
- Notifications in-app first-party; email only when backend provider configured and delivery confirmed. Reminders default 24h/4h (+ optional 1h). Support/report access participant/scope checked. No unsupported official railway/certification claims.

## 8. Boundaries & QA
- Figma screens imply no live GPS/status, real payment gateway, automatic refunds, booking email, notifications, command palette, support tickets, advanced seat maps or phone OTP/SMS; hide, label demo, or approve with backend first.
- Open decisions: payment/refund policy, hold duration, notification defaults, provider enablement, verified railway data source, ticket-per-booking vs per-passenger.
- Verify unit/component, integration and Playwright E2E (search, signup/sign-in, role routing, booking happy path, owner-only visibility, operator/admin workflows); compare against Figma at mobile/tablet/desktop; cover Bengali loading/empty/error/success states. Run `npm run typecheck -w web` + `npm run build -w web`; report only executed checks. Update docs when routes/auth/env/conventions change.
