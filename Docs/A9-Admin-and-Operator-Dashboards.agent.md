# A9 — Admin & Operator Dashboards

Read docs and inspect role middleware and API endpoints. Implement staff-facing dashboards.

## Routes
- `/operator` overview
- `/operator/trains`
- `/operator/trains/new`
- `/operator/routes`
- `/operator/schedules`
- `/operator/bookings`
- `/admin` overview
- `/admin/users`
- `/admin/stations`
- `/admin/audit-logs`
- `/admin/reports`

## Role rules
- OPERATOR and ADMIN can access operator tools.
- Only ADMIN can access user role management, station master management, audit logs and system reports.
- USER must be redirected to user dashboard or receive a clear forbidden page.
- Enforce roles on API and server-side page data access, not just navigation.

## Operator workflows
- Create/edit train details.
- Add route stops by selecting stations and setting stop order/times.
- Create dated schedule, fares and coach inventory.
- View schedule and booking summary.
- Update allowed operational status with confirmation and audit entry.

## Admin workflows
- View users and assign only `USER`/`OPERATOR` roles as appropriate; protect last admin account from accidental demotion.
- Manage station/district master data.
- View audit log and simple summary counts.
- Confirm destructive actions and show success/error feedback.

## UX
Use tables with search, filters, pagination, clear forms and validation. On mobile, convert dense tables into readable cards or horizontal-scroll regions. Show empty/loading/error states.

## Constraints
No complex analytics or charting platform. Keep reports simple counts and date filters. Do not expose passenger sensitive data unnecessarily.

## Acceptance
Permission tests pass; operator cannot access admin-only actions; staff can complete train/schedule workflow through UI. Report next prompt A10.


## V2 integration note (additive)
Use the six `DASHBOARD-SYSTEM` specification files (covering all seven dashboard topics) and RBAC document. Keep original staff route behavior while expanding the concise Operator and Admin menus. Operator permissions are scoped and never inherit all Admin permissions. Implement finance, reports, system settings, messaging/support and operator management only behind explicit Admin permissions.
