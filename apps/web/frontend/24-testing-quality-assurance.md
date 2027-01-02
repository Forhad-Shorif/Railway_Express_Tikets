# Frontend 24 — Testing & Quality Assurance

**Last verified (manual pilot verification):**
- `npm run typecheck -w web` and `npm run build -w web` passed (Next.js 16.5.1 Turbopack); route table includes live `/`, `/search`, `/booking/[scheduleId]`, `/booking/confirmation/[bookingId]`, `/dashboard/passengers/bookings`, auth, remaining public/dashboard pages and 404.
- Live browser + local API/MongoDB smoke against seeded pilot data: home catalog loads; search form → `/search` results; `Book` unauthenticated → `/sign-in?callbackUrl=` preserving full booking query; signed-in passenger → checkout → server booking create `201` → confirmation with real booking/ticket/`NOT_REQUIRED`; My Bookings list/ticket dialog; cancel `200` releases seats and marks cancelled; empty state after test bookings cleaned. UI validation (empty passenger names) and cancelled-ticket state checked. No console errors on home/booking/bookings; missing home route images fixed.
- Earlier role-guard smoke (unauthenticated `/dashboard` → `/sign-in`; passenger/operator/admin mismatch redirects; security headers) still applies to redirect helpers.
- Not verified yet: automated unit/component/Playwright tests (none), SMTP delivery, formal accessibility audit, automated cross-viewport/E2E regression, operator/admin workflows, real payment gateway (not implemented). Responsive classes follow existing mobile-first patterns but were not visually audited on real devices.

**Target test layers**
- Unit/component: form validation, status display, role navigation, dialogs.
- Integration: API client error mapping, auth redirect return path, booking flow.
- E2E (Playwright): public search, signup/sign-in, role dashboard routing, booking happy path (no-payment pilot; future payment step), owner-only visibility, operator train/schedule workflow, admin role management.

**Visual/acceptance**
- Compare rendered screens against `Figma_Design` at mobile/tablet/desktop: typography, spacing, colors, states, modal placement, responsive transforms. Do not claim pixel-perfect parity without comparison.
- No broken navigation, console errors, unhandled rejections, inaccessible controls or horizontal overflow; cover loading/empty/error/success states and Bengali rendering.
