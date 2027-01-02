# Frontend Documentation

Read in numeric order. Visual source of truth: `Figma_Design/` (70 folders mapped in doc 25). Follow approved shadcn/ui + Tailwind tokens; do not drift from the Figma visual language.

## Files
- **01–05 Admin screens**
- **06–10 Operator screens**
- **11–17 Passenger & public screens**
- **18–25 Shared/platform:** 18 design system, 19 forms/dialogs, 20 API/state, 21 routing/guards, 22 accessibility/responsive, 23 notifications/errors, 24 testing/QA, 25 Figma inventory + implementation map.
- **26–27 References:** 26 architecture/security/conventions, 27 dashboard features/role access.
- Docs 26–27 consolidate the essential legacy `Docs/` decisions so this folder is self-contained.

## Current snapshot (as built)
- **Auth live:** `/sign-up` → `/verify-email` (auto-session after OTP) → dashboard; `/sign-in` email+password dry-check → email OTP → session; `/forgot-password` → `/reset-password`; sign-out confirm dialog. Client via `lib/auth-client.ts` → API `/api/auth/*`; dry-check `POST /api/v1/auth/verify-password`. No credentials/OTP in browser storage.
- **Server session/guards live:** `lib/server-auth.ts` calls API `GET /api/v1/me` forwarding cookie (fail-closed). `dashboard/layout.tsx` requires login; `/dashboard` redirects by role; role layouts guard `/dashboard/passengers`, `/dashboard/operators`, `/dashboard/admin`; `(authentication)/layout.tsx` redirects logged-in users to their dashboard. Web has no MongoDB/Better Auth server code.
- **Home/public:** `/` live with hero/search UI/popular sections + Figma-style sticky Navbar/Footer; search not wired. Public pages built under `(Service)` with shared layout: `/schedules`, `/train-status`, `/notices`, `/refunds`, `/support`, `/privacy`, `/securtiy` (+ `/security` alias), `/terms`, `/routes` (with `?to=` filter), `/trains`. They use clearly labelled static demo data (`lib/public-data.ts`); no live schedules/status/refund/support APIs.
- **Dashboards:** shared shell (sidebar/topbar) + role guards. Operator overview + nested `/trains`, `/schedules`, `/bookings`, `/passengers`, `/support` pages built with labelled sample data (`lib/operator-data.ts`) and local-only demo actions. Passenger overview + nested `/bookings`, `/invoices`, `/saved`, `/travelers`, `/planner`, `/support`, `/profile` pages built with labelled sample data (`lib/passenger-data.ts`) and local-only demo actions, except live Better Auth password update on `/profile`; shared `/profile` redirects to the role profile. Auth redirects land directly on the role dashboard. No dashboard data APIs, passenger booking/checkout/admin workflows yet; admin nested sidebar links still 404.
- **Shared:** `lib/api.ts` (`API_BASE`, `sendApi`), `lib/validators.ts`, shadcn primitives in `components/ui/*`, public components in `components/Public/*`, one react-toastify toast host, theme toggle, custom 404. No 403/500 pages, real notifications, support or command palette.
- **Headers:** `next.config.ts` disables `x-powered-by` and sets `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
- **Env in use:** `NEXT_PUBLIC_API_BASE_URL` (web/API origin), `NEXT_PUBLIC_APP_BASE_URL` (web origin, also read by API CORS). `.env.example` still lists unused legacy keys `NODE_ENV`, `NEXT_PUBLIC_APP_URL`, `RESEND_API_KEY`, `NEXT_PUBLIC_IMGBB_API_KEY`. Never read/commit real `.env`.

## Decisions / deviations to keep explicit
- Roles: canonical docs `USER`/`OPERATOR`/`ADMIN`; current API DB/web values `passengers`/`operators`/`admin`; web normalizes singular/plural.
- Dashboard URLs are plural `/dashboard/passengers`, `/dashboard/operators`, `/dashboard/admin` (not older `/dashboard/passenger/*`, `/dashboard/user`, `/operator`, `/admin` examples).
- Auth flow is password dry-check + email OTP (not the older link-verification-only assumption).
- Figma screens are UI references, not proof of backend capability; live status, real payments, automatic refunds, email/notifications, support, advanced seat maps stay hidden/labelled demo until APIs exist.
