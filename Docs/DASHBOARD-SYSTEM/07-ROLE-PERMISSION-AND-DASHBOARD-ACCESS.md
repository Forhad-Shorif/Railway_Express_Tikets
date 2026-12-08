# 07 — Role, Permission & Dashboard Access

## Roles
`USER`, `OPERATOR`, `ADMIN`. Use role-based access plus resource ownership and operator scope checks. Default deny and least privilege.

## Permission matrix (summary)
- USER: own profile/preferences, own bookings/tickets/payments/refunds, own wishlist/search/travel plan, own notifications/messages/support/reviews.
- OPERATOR: assigned train/coach/route/schedule operations, operational bookings/passenger information, availability, explicitly granted payment verification, scoped support and own account.
- ADMIN: user/operator management, all railway master data, bookings, finance/refunds, reports, settings, role/permission management and audit logs.

## Dashboard routing
After server session resolution: USER → `/dashboard/user`; OPERATOR → `/operator`; ADMIN → `/admin`. `/dashboard` is a redirect only, not a security boundary. Unknown/disabled role receives safe denial/account state. Public signup always USER. Role changes are Admin-only, audited and protected against self-escalation and last-admin lockout.

## Enforcement
- `requireAuth` verifies Better Auth session from secure cookies.
- `requireRole` checks coarse role.
- `requirePermission` checks granular capability.
- `requireOwnership` checks resource owner.
- `requireOperatorScope` checks assigned train/route/schedule/ticket scope.
- Apply checks in every API handler/service and server-side page data loader. Frontend menu visibility is only UX.

## Security controls
Exact CORS allowlist; secure HttpOnly cookies; CSRF protections appropriate to cookie-authenticated mutations; Zod validation; rate limits; safe DTOs; no role/userId trust from body; audit privileged actions; 401 unauthenticated, 403 unauthorized, 404 for inaccessible resources where disclosure risk warrants; tests for direct URL/API access and IDOR.
