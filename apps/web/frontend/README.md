# Frontend documentation

Read in numeric order. Follow the approved shadcn implementation and preserve the supplied Stitch visual direction.

## Implementation documents (01–25)
- 01–05 Admin
- 06–10 Operator
- 11–15 Passenger
- 16–25 Shared/public/platform concerns

## Reference documents (26–27)
26. Architecture, security & conventions reference
27. Dashboard feature & role access reference

Docs 26–27 consolidate the essential content of the legacy `Docs/` pack (architecture, maintenance/security rules, gap-analysis decisions, role permission matrix, dashboard feature specs, wishlist/saved-search/travel-planner, notifications/reminders/support) so this folder is self-contained after `Docs/` removal.

## Current implementation snapshot (as built)
- **Auth screens live:** `/sign-in` (email+password dry-check → email OTP → session), `/sign-up` (→ email OTP verify → auto session), `/verify-email`, `/forgot-password`, `/reset-password`, sign-out confirm dialog (`SignOutProvider`/`SignOutButton`). Client uses `lib/auth-client.ts` → API Better Auth `/api/auth/*`; password check uses `POST ${API_BASE}/api/v1/auth/verify-password`. No credentials/OTP stored in browser storage.
- **Server session/guards:** web has no direct MongoDB/Better Auth server instance. `lib/server-auth.ts` calls API `GET /api/v1/me` forwarding the cookie (`getServerUser`, `requireServerUser`, `requireServerRole`, `getRole`, `getDashboardPath`), fail-closed. `dashboard/layout.tsx` requires login; `/dashboard` redirects by role; role layouts guard `passengers`/`operators`/`admin`; `(authentication)/layout.tsx` redirects logged-in users to their dashboard.
- **Home/public:** `/` home page with hero/search form/popular sections, Navbar/Footer; many links point to routes not yet created (`/schedules`, `/dashboard/passengers/bookings`, etc.). Placeholder pages `/terms`, `/support`, `/securtiy` (typo path currently live).
- **Dashboard pages:** shell (sidebar/topbar) + role guards + placeholder page content only for `/dashboard/passengers`, `/dashboard/operators`, `/dashboard/admin`. Sidebar links to nested routes are not yet implemented (404 until pages are added). No dashboard/booking/operator/admin data APIs are wired.
- **API client:** `lib/api.ts` (`API_BASE` from `NEXT_PUBLIC_API_BASE_URL`, `sendApi`), `lib/auth-client.ts` (Better Auth React client + `inferAdditionalFields` local user schema + `emailOTPClient`), `lib/server-auth.ts`. `lib/validators.ts` has email/BD phone/OTP/password helpers + `isSafeInternalPath` open-redirect guard.
- **Branding/UI:** root layout Bengali-first metadata, fonts, theme persistence script, `ToastContainer` (react-toastify) + `showToast` helper, `SignOutProvider`. Shared shadcn/ui primitives in `components/ui/*`; `not-found.tsx` custom 404. No 403/500 pages, notifications, support, booking, operator/admin workflows yet.
- **Headers:** `next.config.ts` disables `x-powered-by` and sets `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
- **Known deviations/decisions:** actual role/DB values are lowercase `passengers`/`operators`/`admin` (web normalizes singular/plural); actual dashboard URLs are `/dashboard/passengers`, `/dashboard/operators`, `/dashboard/admin` (not `/dashboard/passenger/*` etc. in older docs); auth flow is password dry-check + email OTP; `apps/web/.env.example` no longer lists `MONGODB_CONNECTION_STRING`/`BETTER_AUTH_*` but still contains unused legacy keys (`NODE_ENV`, `NEXT_PUBLIC_APP_URL`, `RESEND_API_KEY`, `NEXT_PUBLIC_IMGBB_API_KEY`) alongside `NEXT_PUBLIC_API_BASE_URL`/`NEXT_PUBLIC_APP_BASE_URL`; `.env` never read.
