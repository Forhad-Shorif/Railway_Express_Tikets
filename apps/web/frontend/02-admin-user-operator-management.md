# Frontend 02 — Admin User & Operator Management

## Stitch references
`admin_user_management_world_railway`, `admin_operator_management_world_railway`, `edit_user_train_pnr_dialog_shadcn_world_railway`.

## Screens and actions
- User table: search, role/status filters, pagination, safe columns and detail view.
- User detail/edit dialog: edit only approved profile fields; never expose credentials.
- Role action: assign `USER` or `OPERATOR` according to backend policy; show reason field if required; confirm sensitive change.
- Operator list: active/inactive status, contact metadata and assigned scope where supported.
- Invite/create operator: use approved account workflow; do not let public signup select staff role.
- Deactivate/reactivate operator with confirmation and audit explanation.

## Data
Better Auth user records via safe API projection. Do not create a duplicate `users` auth collection. Optional operator profile fields require an explicitly defined extension/model.

## UX
Keep filters in URL where practical, preserve pagination, debounce search, show optimistic state only when rollback is safe. All role changes require server response before success is shown.

## Current implementation status
**Not implemented yet.** No user/operator management pages, tables, dialogs or API calls exist; only the admin dashboard shell/guard and placeholder `/dashboard/admin` page are live. Admin user/role endpoints and audit backend are pending (Backend 01/02).
