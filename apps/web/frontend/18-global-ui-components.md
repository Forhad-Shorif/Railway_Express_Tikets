# Frontend 18 — Global UI Components & Design System

## Design source
Use Stitch screens as visual source of truth. Build with the approved shadcn/ui primitives and project Tailwind tokens. Preserve dark navy surfaces, cyan/teal highlights, typography hierarchy, compact cards, table density, border radii and status treatments.

## Reusable components
- `AppShell`, `DashboardSidebar`, `MobileNavSheet`, `Topbar`, `Breadcrumbs`.
- `PageHeader`, `StatCard`, `DataTable`, `MobileDataCard`, `StatusBadge`.
- `SearchField`, `StationCombobox`, `DatePicker`, `FilterBar`, `Pagination`.
- `FormField`, `ConfirmDialog`, `EditDialog`, `EmptyState`, `ErrorState`, `Skeleton`.
- `ToastProvider` / one toast system only.

## Rules
Use semantic HTML, accessible shadcn components, consistent focus rings and keyboard operation. Avoid duplicate component libraries and one-off styling. No global style drift from Stitch references.

## Current implementation status
**Partially implemented (foundation).**
- Shared UI primitives present in `components/ui/*`: `avatar`, `badge`, `button`, `card`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `table`, `tabs`, `textarea`, `tooltip` (shadcn-style, `@base-ui/react`).
- Shared layout/branding: root layout (Bengali-first metadata, Geist/Inter/Source Code Pro + Material Symbols fonts, theme persistence script, `ToastContainer`, `SignOutProvider`); `(home)` Navbar/Footer (`components/Sheare/*`) with theme toggle, profile menu, mobile menu; dashboard `DashboardSidebar` (`app/components/Dashboards-Side-Bar.tsx`) with role-based sections and `DashboardTopbar` (`Dashboard-Top-Bar.tsx`) with role chip/notifications/messages/theme/profile dropdown.
- Toasts: `lib/utils/toast.ts` (`showToast.error/success`) wrapping react-toastify; only one toast host.
- Pending planned components: `AppShell`, `MobileNavSheet` naming, `Breadcrumbs`, `PageHeader`, `StatCard`, `DataTable`, `MobileDataCard`, `StatusBadge`, `SearchField`, `StationCombobox`, `DatePicker`, `FilterBar`, `Pagination`, `FormField`, `ConfirmDialog` (generic), `EditDialog`, empty/error state/loading patterns beyond primitives. Existing test/stub file `components/test/file.tsx` is not part of the design system.
