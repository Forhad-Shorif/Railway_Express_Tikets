# 03 — Admin Dashboard Features

## Navigation
Sidebar: Overview, User Management, Operator Management, Train & Route Management, Booking Management, Finance, Reports, System Settings. Topbar: Notifications, Messages, Admin Profile, Quick Actions.

## Modules and operations
- Overview: users, operators, trains, bookings, revenue, pending payments, refund requests and recent activities.
- User Management: search/list/detail, activate/deactivate, own booking history view, user reports. Role changes are controlled and audited.
- Operator Management: create/update operator, assign scoped permissions and review activity.
- Train & Route Management: station/train/coach/seat/route/schedule CRUD or safe archive/status transitions.
- Booking Management: all bookings, details, status, cancellation administration.
- Finance: transactions, authorized payment verification, refund workflow and revenue reports.
- Reports: booking, revenue, user, operator and system activity reports.
- System Settings: roles/permissions, notification templates, safe configuration and audit logs.

## APIs
`/api/v1/admin/users`, `/operators`, `/stations`, `/trains`, `/coaches`, `/seats`, `/routes`, `/schedules`, `/bookings`, `/finance/transactions`, `/payments/verify`, `/refunds`, `/reports/*`, `/settings/*`, `/audit-logs`. Define GET/POST/PATCH/archive operations per resource; destructive deletes are blocked for referenced records. Every endpoint requires ADMIN and field-level permission where appropriate.

## Data
Reuse canonical application collections. `auditLogs` records actor, action, entity, before/after safe diff, request ID and timestamp; never include passwords, tokens, OTP or full card/identity data.

## Security and workflow
Admin login → overview → module → filtered list → detail/form → server validation → confirmation → audit. Protect last active admin from accidental demotion/deactivation. Refund/payment actions require explicit permission and idempotency. Sensitive exports require authorization, purpose and audit. System settings are allowlisted; never expose secrets in UI.
