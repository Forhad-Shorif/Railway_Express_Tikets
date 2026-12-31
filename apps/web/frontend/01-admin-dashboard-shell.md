# Frontend 01 — Admin Dashboard Shell & Navigation

## Design source
Follow the Stitch `admin_dashboard_world_railway`, `railway_operations_admin_world_railway` and global dashboard screens. Preserve the dark navy/charcoal canvas, cyan/teal primary accents, compact data-dense cards, sidebar navigation, clear active states, restrained status colors and responsive tables/cards. Do not redesign the visual language without approval.

## Route and access
- `/dashboard/admin` — admin overview.
- Admin sub-routes use a shared protected layout and role-aware sidebar.
- Server-side session check and route redirect are UX controls only; API remains authoritative.
- If role is not `ADMIN`, redirect to the correct dashboard or show a clear 403 page.

## Shared layout
- Desktop: fixed/collapsible sidebar + topbar + content region.
- Mobile: compact topbar and accessible sheet/drawer navigation; no horizontal page overflow.
- Reuse page title, breadcrumb, notification area, user menu and content width.
- Keep navigation labels consistent with the Stitch pages.

## Dashboard data
Read from admin summary API: user counts, train/schedule counts, booking status totals and demo/manual payment summaries. Show data timestamp and demo label where relevant. Avoid invented/live metrics.

## UI states
Skeleton loading, empty state with useful action, recoverable error with retry, success toast after mutations, destructive confirmation dialog. Use accessible focus and keyboard behaviour.

## Current implementation status
**Shell + guard only, not functionally built.** Route exists at `/dashboard/admin` with `admin/layout.tsx` calling `requireServerRole("admin")` and the shared `DashboardLayout` (sidebar/topbar + `requireServerUser`). Page content is a placeholder (`sdfsd`-style stub); no admin summary/metrics/API calls, nested admin routes, tables/dialogs or loading/error/empty states exist. Admin sidebar links (users/operators/trains/bookings/finance/reports/settings) point to routes not yet created. Current admin guard requires exact `admin` role (no operator inheritance). See Frontend 27 for target admin features/API scope.
