# World Railway — Backend & Frontend Documentation Pack

This pack contains **10 backend implementation MD files + 3 backend reference docs** (`apps/api/backend/`) and **25 frontend implementation MD files + 2 frontend reference docs** (`apps/web/frontend/`). The legacy `Docs/` content was consolidated into the reference docs (Backend 11–13, Frontend 26–27); the supplied Stitch/Figma design has **70 screen folders** mapped in Frontend 25 (`code.html` + `screen.png` references).

## Source-of-truth notes
- The architecture docs define the target roles as `USER`, `OPERATOR`, `ADMIN`; passenger is the UI label for `USER`.
- The legacy email-OTP + password dry-check flow is now the implemented auth flow (see Backend 13, Frontend 12); role names remain a documented discrepancy: canonical target is `USER`/`OPERATOR`/`ADMIN`, current code/DB uses lowercase `passengers`/`operators`/`admin` (see Backend 10/11/13, Frontend 21/26).
- MVP pilot collects no online payment: booking API records `paymentStatus: NOT_REQUIRED` and UI labels the gateway as not connected. Stitch payment/finance screens do not imply a live gateway.
- Live train status, refunds, notifications, email delivery, support and advanced seat allocation are conditional features until their backend data/API integrations are approved.
- Mongoose is installed for Phase 1 application models (`apps/api/src/models/`); Better Auth still uses its native `mongodb` adapter and owns its own auth storage.
- No `.env` file or secret values are included.

## Counts
- `backend/`: 10 numbered implementation MD files + 3 reference docs (11–13) + README index.
- `frontend/`: 25 numbered implementation MD files + 2 reference docs (26–27) + README index.

## Current implementation snapshot
- **Implemented:** API foundation (Express 5, Helmet, exact CORS, 100kb JSON limit, error/404 handling, env validation, MongoDB native client), Better Auth auth + email OTP hardening, rate limits, `POST /api/v1/auth/verify-password`, `GET /api/v1/me`, `requireAuth`/`requireRole`; Zod-validated ADMIN master-data API for districts/stations/trains (+ audit logs); seeded pilot catalog/search/availability API and passenger booking create/list/detail/cancel API (server fares/availability, idempotency, atomic inventory, auto seats, `NOT_REQUIRED` no-payment pilot); web auth screens, server session helper via API `/api/v1/me`, dashboard role guards/redirects, sign-out confirm, live home/search/checkout/confirmation, live passenger My Bookings wallet; remaining public pages (`/schedules`, `/train-status`, `/notices`, `/refunds`, `/support`, `/privacy`, `/securtiy` + `/security`, `/terms`, `/routes`, `/trains`) and other dashboards with labelled demo data; security headers, custom 404.
- **Schema implemented:** Mongoose connection + 9 MVP models (`districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`, `bookings`, `tickets`, `auditLogs`) with indexes/validators; idempotent seed (`npm run seed -w api`) populates pilot master data + 46 days of schedules/inventories.
- **Not implemented yet:** payment gateway/refund/support/notification/operator modules and APIs, dedicated public schedule/status/notice read APIs, saved passengers/profile updates, extended/V2 models, automated tests/lint/OpenAPI.
- See `apps/api/backend/README.md` and `apps/web/frontend/README.md` for detailed status notes.
