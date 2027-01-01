# Frontend 24 — Testing & Quality Assurance

**Last verified (code unchanged by docs pass):**
- `npm run typecheck` and `npm run build -w web` passed (Next.js 16.5.1 Turbopack, `NEXT_PUBLIC_API_BASE_URL` set); route table included home, auth, dashboard, public pages and 404.
- Public route smoke after build: `/`, `/schedules`, `/train-status`, `/notices`, `/refunds`, `/support`, `/privacy`, `/securtiy`, `/security`, `/terms`, `/routes`, `/routes?to=sylhet`, `/trains` all returned HTTP 200 from the built server.
- Built Next server + mock API `/api/v1/me` (cookie-driven roles) smoke:
  - unauthenticated `/dashboard`, `/dashboard/admin` → `307 /sign-in`;
  - passenger → `/dashboard/admin`, `/dashboard/operators` redirect to `/dashboard/passengers`; `/dashboard/passengers` → `200`;
  - admin → `/dashboard` and `/dashboard/passengers` redirect to `/dashboard/admin`; `/dashboard/admin` → `200`;
  - logged-in passenger on `/sign-in`, `/sign-up` → `/dashboard/passengers`;
  - security headers present, no `x-powered-by`.
- Not verified yet: unit/component tests (none), Playwright E2E (none), real API + live MongoDB signup/OTP/session flow, SMTP delivery, booking/payment/operator/admin journeys, accessibility/viewport/performance audits. Mock-role smoke does not replace E2E.

**Target test layers**
- Unit/component: form validation, status display, role navigation, dialogs.
- Integration: API client error mapping, auth redirect return path, booking flow.
- E2E (Playwright): public search, signup/sign-in, role dashboard routing, booking happy path with mock/manual payment, owner-only visibility, operator train/schedule workflow, admin role management.

**Visual/acceptance**
- Compare rendered screens against `Figma_Design` at mobile/tablet/desktop: typography, spacing, colors, states, modal placement, responsive transforms. Do not claim pixel-perfect parity without comparison.
- No broken navigation, console errors, unhandled rejections, inaccessible controls or horizontal overflow; cover loading/empty/error/success states and Bengali rendering.
