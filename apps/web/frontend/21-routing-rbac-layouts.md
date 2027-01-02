# Frontend 21 — Routing, Role Guards & Layouts

**Status:** Public/auth routes, server guards, role dashboards and security headers implemented.

## Actual route map (`src/app`)
| Group/route | State |
|---|---|
| Root `layout.tsx` | Fonts, Bengali-first metadata, theme script, `ToastContainer`, `SignOutProvider`. |
| `(home)/` → `/` | Home page with Navbar/Footer. |
| `(authentication)/` → `/sign-in`, `/sign-up`, `/verify-email`, `/forgot-password`, `/reset-password` | Live; layout redirects logged-in users to role dashboard. |
| `(Service)/layout.tsx` + routes | Shared Navbar/Footer layout; `/schedules`, `/train-status`, `/notices`, `/refunds`, `/support`, `/privacy`, `/securtiy` (+ `/security` alias), `/terms`, `/routes` (`?to=` filter), `/trains` implemented with labelled demo data. |
| `dashboard/layout.tsx` | Shared sidebar/topbar shell + `requireServerUser()`. |
| `/dashboard` | Server redirect to role dashboard (auth forms redirect directly to the role dashboard). |
| `/dashboard/passengers` | `requireServerRole("passengers")`; overview + nested `/bookings`, `/invoices`, `/saved`, `/travelers`, `/planner`, `/support`, `/profile` demo pages with labelled sample data (`lib/passenger-data.ts`); mutations local-only except live Better Auth password update on `/profile`. |
| `/profile` | `requireServerUser()`; redirects passengers → `/dashboard/passengers/profile`, other roles → own dashboard home. |
| `/dashboard/operators` | `requireServerRole("operators")` + shared shell; overview + nested `/trains`, `/schedules`, `/bookings`, `/passengers`, `/support` demo pages using labelled sample data (no APIs). |
| `/dashboard/admin` | `requireServerRole("admin")` + placeholder page. |
| `not-found.tsx` | Custom 404. No 403/500 pages, `/trains/search`, `/railway-rules`, or nested passenger/admin dashboard pages yet. |

## Guards and redirects
- Roles: canonical docs `USER` (Passenger), `OPERATOR`, `ADMIN`; actual API DB/web values `passenger(s)`/`operator(s)`/`admin`; paths use **plural** `/dashboard/passengers`, `/dashboard/operators`, `/dashboard/admin` (not old `/dashboard/passenger/*`, `/operator`, `/admin` examples). Web normalizes singular/plural defensively.
- `lib/server-auth.ts` → API `/api/v1/me` with forwarded cookie; fail closed. `requireServerUser()` → `/sign-in`; `requireServerRole(role)` → own dashboard on mismatch; unknown role → `/`.
- `dashboard/page.tsx` requires user then redirects by role. `(authentication)/layout.tsx` redirects logged-in users via `getDashboardPath`. No `/Unauthorized` route remains.
- Client `useSession()` is UI-only (navbar/profile/sidebar/topbar); never authorization. Routing guards are UX only; API `requireAuth`/`requireRole` are authoritative.
- Open redirect guard: `isSafeInternalPath` validates `callbackUrl`; sign-in fallback goes to the role dashboard via `getDashboardPathForRole`.
- `next.config.ts` headers: `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

## Target
Nested role routes per Frontend 27 and dedicated 403/500 pages for unhandled states; do not add links before target pages exist.
