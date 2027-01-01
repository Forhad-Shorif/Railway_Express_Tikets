# Frontend 18 — Global UI Components & Design System

**Status:** Foundation implemented; data-screen components pending.

**Figma:** Visual source of truth is the `Figma_Design/*` screens (see Frontend 25 inventory). Do not redesign or drift from their visual language.

**Visual tokens**
- Dark navy/charcoal surfaces, cyan/teal highlights, compact data-dense cards, readable typography hierarchy, consistent border radii/status treatments, restrained status colors.
- Approved primitives: shadcn/ui + project Tailwind tokens; no duplicate component libraries or one-off styling.

**Current components**
- `components/ui/*`: avatar, badge, button, card, dialog, dropdown-menu, input, label, select, separator, sheet, sidebar, skeleton, table, tabs, textarea, tooltip (shadcn-style, `@base-ui/react`).
- Root layout: Bengali-first metadata, fonts, theme persistence, `ToastContainer`, `SignOutProvider`.
- Public Navbar/Footer (`components/Sheare/*`): Figma sticky glass header, theme-aware profile/auth menu, mobile drawer, floating Support link.
- Public page components (`components/Public/*`): `PageHeader`, `DemoBanner`, `TrustShell`, schedule/status/notice/fleet/refund/support/privacy/safety widgets using Figma tokens.
- Dashboard: `DashboardSidebar` (`app/components/Dashboards-Side-Bar.tsx`, role-based sections) + `DashboardTopbar` (`Dashboard-Top-Bar.tsx`: role chip, notifications/messages placeholders, theme, profile menu).
- Toast: `lib/utils/toast.ts` (`showToast.error/success`) wrapping react-toastify; one host only.
- Custom 404 (`app/not-found.tsx`).

**Pending planned**
`AppShell`, `MobileNavSheet` naming, `Breadcrumbs`, `StatCard`, `DataTable`, `MobileDataCard`, `StatusBadge`, `SearchField`, `StationCombobox`, `DatePicker`, `FilterBar`, `Pagination`, `FormField`, generic `ConfirmDialog`/`EditDialog`, shared empty/error/loading-state components. `components/test/file.tsx` is a stub, not part of the design system.

**Rules:** semantic HTML, accessible shadcn primitives, consistent focus rings, keyboard operation, no horizontal overflow.
