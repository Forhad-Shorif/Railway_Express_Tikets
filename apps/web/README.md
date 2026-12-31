# World Railway — Backend & Frontend Documentation Pack

This pack contains **10 backend implementation MD files + 3 backend reference docs** (`apps/api/backend/`) and **25 frontend implementation MD files + 2 frontend reference docs** (`apps/web/frontend/`). It was prepared from the 14 supplied Markdown source files and the supplied Stitch design ZIP (59 screen folders with `code.html` and `screen.png` references). The legacy `Docs/` folder was consolidated into the reference docs (Backend 11–13, Frontend 26–27) and can be removed.

## Source-of-truth notes
- The architecture docs define the target roles as `USER`, `OPERATOR`, `ADMIN`; passenger is the UI label for `USER`.
- The legacy email-OTP + password dry-check flow is now the implemented auth flow (see Backend 13, Frontend 12); role names remain a documented discrepancy: canonical target is `USER`/`OPERATOR`/`ADMIN`, current code/DB uses lowercase `passengers`/`operators`/`admin` (see Backend 10/11/13, Frontend 21/26).
- MVP payment is mock/manual only. Stitch payment/finance screens do not imply a live gateway.
- Live train status, refunds, notifications, email delivery, support and advanced seat allocation are conditional features until their backend data/API integrations are approved.
- Mongoose is the target ODM for application models per architecture; it is not installed yet — current DB usage is native `mongodb` driver for Better Auth's adapter only. Better Auth owns its own auth storage.
- No `.env` file or secret values are included.

## Counts
- `backend/`: 10 numbered implementation MD files + 3 reference docs (11–13) + README index.
- `frontend/`: 25 numbered implementation MD files + 2 reference docs (26–27) + README index.

## Current implementation snapshot
- **Implemented:** API foundation (Express 5, Helmet, exact CORS, 100kb JSON limit, error/404 handling, env validation, MongoDB native client), Better Auth auth + email OTP hardening, rate limits, `POST /api/v1/auth/verify-password`, `GET /api/v1/me`, `requireAuth`/`requireRole`; web auth screens, server session helper via API `/api/v1/me`, dashboard role guards/redirects, sign-out confirm, home page UI, security headers, custom 404.
- **Not implemented yet:** application Mongo models (Mongoose), Zod schemas, booking/ticket/payment/refund/support/notification modules, search/schedules, operator/admin/passenger dashboard pages beyond placeholders, tests/lint/OpenAPI.
- See `apps/api/backend/README.md` and `apps/web/frontend/README.md` for detailed status notes.
