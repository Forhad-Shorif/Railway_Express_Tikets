# Frontend 24 — Testing & Quality Assurance

## Test layers
- Unit/component: form validation, status display, role navigation, dialog behaviour.
- Integration: API client error mapping, auth redirect return path, booking flow.
- E2E Playwright: public search, signup/sign-in, role dashboard routing, booking happy path with mock/manual payment, owner-only booking visibility, operator train/schedule workflow, admin role management.

## Visual checks
Compare rendered pages against Stitch screen references at mobile/tablet/desktop sizes. Check typography, spacing, colors, component states, modal placement and responsive transformations. Do not claim pixel-perfect parity without comparison.

## Acceptance
No broken navigation, console errors, unhandled promise rejections, inaccessible controls or horizontal overflow. Cover loading/empty/error/success states and Bengali text rendering.

## Current implementation status (verified so far)
- `npm run typecheck` / `npm run typecheck -w web` — passed after auth backend migration.
- `npm run build -w web` (with `NEXT_PUBLIC_API_BASE_URL` set) — passed (Next.js 16.5.1 Turbopack); route table included `/`, dashboard routes, auth routes, service placeholders, 404.
- Runtime smoke with built Next server + mock API `/api/v1/me` (cookie-driven roles):
  - unauthenticated `/dashboard`, `/dashboard/admin` → `307 /sign-in`;
  - passenger → `/dashboard/admin`, `/dashboard/operators` → `307 /dashboard/passengers`; `/dashboard/passengers` → `200`;
  - admin → `/dashboard` and `/dashboard/passengers` → `307 /dashboard/admin`; `/dashboard/admin` → `200`;
  - logged-in passenger → `/sign-in`, `/sign-up` → `307 /dashboard/passengers`;
  - security headers present on responses, no `x-powered-by`.
- **Not verified yet:** unit/component tests (none exist), Playwright E2E (none configured), real API + live MongoDB end-to-end signup/OTP/session flow, SMTP delivery, booking/payment/operator/admin journeys, accessibility/viewport/performance audits, hooking live API auth flow. Mock-role runtime check is not a substitute for full E2E; report actual runs only.
