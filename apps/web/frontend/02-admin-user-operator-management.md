# Frontend 02 — Admin User & Operator Management

**Status:** Not implemented. No pages, tables, dialogs or APIs exist; only the `/dashboard/admin` shell placeholder.

**Figma:** `admin_user_management_world_railway`, `admin_operator_management_world_railway`, `edit_user_train_pnr_dialog_shadcn_world_railway`.

**Target**
- User table: search, role/status filters, pagination, safe columns, detail view.
- User edit dialog: approved profile fields only; never expose credentials.
- Role action: assign approved role (`passengers`/`operators`/`admin`, canonical `USER`/`OPERATOR`/`ADMIN`) with reason + confirmation when required.
- Operator list/invite/deactivate/reactivate with status, contact metadata and scope where supported.

**Rules**
- Use Better Auth user records via safe API projection; never create a duplicate auth `users` collection.
- Public signup can never select a staff role. Show success only after server response; role changes are audited and protected against self-escalation/last-admin lockout.
- Keep filters/pagination in URL where practical; debounce search; optimistic updates only when rollback is safe.

**Backend:** Admin user/operator endpoints + audit pending (Backend 01/02).
