# Frontend 21 — Routing, Role Guards & Dashboard Layouts

## Route map
- Public: `/`, `/trains`, `/trains/search`, `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`.
- Shared authenticated: `/dashboard` role redirect.
- USER: `/dashboard/passenger/*` (UI label Passenger).
- OPERATOR: `/dashboard/operator/*`.
- ADMIN: `/dashboard/admin/*`.

## Role policy
Canonical roles are `USER`, `OPERATOR`, `ADMIN`. Do not use lowercase legacy values from `authentication.md` without an explicit migration decision. Signup always creates `USER`; privileged roles are assigned through admin-controlled backend flow.

## Guards
Use server-side session/role checks for navigation and page access. API authorization is mandatory and independent. Prevent open redirects and avoid trusting role data from client storage.

## Layout
Share shell primitives while keeping role navigation and allowed pages distinct. Mobile nav must remain usable without a separate mobile home experience.

## Current implementation status (as built)
### Actual route map (App Router `src/app`)
- Root `layout.tsx` (fonts, metadata, theme script, toast host, `SignOutProvider`).
- `(home)` group: `/` (home page with Navbar/Footer).
- `(authentication)` group (guard: logged-in → role dashboard): `/sign-in`, `/sign-up`, `/verify-email`, `/forgot-password`, `/reset-password`.
- `(Service)` group: `/terms`, `/support`, `/securtiy` (placeholder pages; typo path currently live).
- `dashboard/`: `layout.tsx` (shared sidebar/topbar shell + `requireServerUser()`), `page.tsx` (`/dashboard` role redirect), `passengers/layout.tsx` (`requireServerRole("passengers")`) + placeholder page, `operators/layout.tsx` (`requireServerRole("operators")`) + placeholder page, `admin/layout.tsx` (`requireServerRole("admin")`) + placeholder page.
- Custom `not-found.tsx` (404). No 403/500 pages, no `/trains`, `/trains/search`, `/schedules`, nested dashboard pages yet.

### Guards and redirects
- Server session helper: `lib/server-auth.ts` → API `/api/v1/me` with forwarded cookie, fail-closed `null`.
- `requireServerUser()`: no user → `redirect("/sign-in")`.
- `requireServerRole(role)`: user role normalized via `getRole`; mismatch → `redirect(getDashboardPath(user.role))`; unknown role → `/`.
- `(authentication)/layout.tsx`: logged-in user → `getDashboardPath(user.role)`; no broken `/Unauthorized` redirect remains.
- `dashboard/page.tsx`: requires user → redirects to role dashboard.
- Actual role values/paths are lowercase plural (`passengers`/`operators`/`admin`; `/dashboard/passengers`, `/dashboard/operators`, `/dashboard/admin`) rather than older doc examples (`/dashboard/passenger/*`, `/dashboard/operator/*`, `/dashboard/user`, `/operator`, `/admin`). Canonical `USER/OPERATOR/ADMIN` wording stays in docs; web normalizes singular/plural role values defensively in `server-auth.ts`, Navbar and sidebar/topbar mappings.
- Client-side session UI uses `authClient.useSession()` for navbar/profile/sidebar/topbar only; never used as authorization. Role checks for routing are server-side only.
- Open redirect guard: `isSafeInternalPath` validates `callbackUrl` on sign-in; default destination `/dashboard`; logged-in auth layout redirect always uses server-derived role path.
- API enforcement: API `requireAuth` returns `401` unauthenticated / `403` suspended, `requireRole` enforces roles server-side; frontend redirects are UX only.
- Security headers configured in `next.config.ts` (`poweredByHeader: false`, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`).
