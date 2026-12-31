# Frontend 01 — Admin Dashboard Shell

**Status:** Guard + placeholder only. `/dashboard/admin` renders a stub inside `admin/layout.tsx` (`requireServerRole("admin")` + shared `DashboardLayout`). No summary API, admin pages or data calls exist; sidebar links point to missing routes.

**Figma:** `admin_dashboard_world_railway`, `railway_operations_admin_world_railway`.

**Target**
- Admin overview with user/train/schedule/booking counts and mock/manual payment summary; show timestamp and demo label.
- Shared protected shell: desktop sidebar + topbar; mobile topbar + accessible sheet/drawer; breadcrumbs, page title, notifications, user menu.
- Loading skeleton, empty state with action, retryable error, success toast, destructive confirmation.

**Rules**
- Keep Figma visual language: dark navy/charcoal surfaces, cyan/teal accents, compact data-dense cards, restrained status colors. No redesign without approval.
- Role guards are UX only; API authorization is authoritative. Non-admin users redirect to their own dashboard (current admin guard does not include operator access).
