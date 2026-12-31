# Backend 13 — Authentication, Account Security & RBAC Reference

> Consolidated from the legacy auth feature specification, role-permission notes and current implementation after Step 1/Step 2 auth hardening. Companion to Backend 10 (contracts/file ownership) and Frontend 12/21.

## 1. Current implemented authentication (as built)
### Files
| File | Responsibility |
|---|---|
| `src/config/auth.ts` | Better Auth instance: secret/baseURL/trustedOrigins, email+password with required email verification, `emailVerification.autoSignInAfterVerification`, explicit rate limits, user extension fields, `emailOTP` plugin, `mongodbAdapter(db, { transaction: false })` |
| `src/config/email.ts` | Nodemailer/SMTP OTP delivery. Dev without SMTP → console OTP fallback; production missing/failed SMTP → throw, no OTP/PII logs |
| `src/config/db.ts` | Shared MongoDB client/db handle used by Better Auth |
| `src/modules/authentication/auth.route.ts` | Custom `POST /api/v1/auth/verify-password` (password dry-check, no session) |
| `src/modules/authentication/me.route.ts` | `GET /api/v1/me` protected identity endpoint |
| `src/middleware/authentication/require-auth.ts` | Session check + suspended-account block |
| `src/middleware/authentication/require-role.ts` | Role gate `requireRole(...roles)` |
| `src/middleware/rate-limit.ts` | Reusable in-memory fixed-window limiter (10k bucket cap, cleanup timer, `429` + `Retry-After`) |
| `src/app.ts` | Helmet → exact CORS → Better Auth `/api/auth` raw → JSON 100kb → `/health` → `/api/v1` → 404 → error handler |

### Endpoints live
- Better Auth handler: `/api/auth/*` (sign-up/sign-in/sign-out/get-session/email-OTP send/verify/reset/change-email — exact paths version-defined by Better Auth 1.7.30).
- `POST /api/v1/auth/verify-password` — body `{ email, password }`; rate limit per-IP **20 requests / 10 minutes**; generic `401 Invalid email or password` for missing user, missing credential, wrong password or suspended account; no session created.
- `GET /api/v1/me` — `requireAuth`; returns `{ success: true, data: { user } }`; `401` unauthenticated; `403 Your account has been suspended`.

### User extension fields (DB values)
`phone` (string, optional, input allowed), `role` (string, default `"passengers"`, **input disabled** so public signup cannot escalate), `coverImage` (optional), `status` (string, default `"active"`; `"suspended"` blocks protected routes), `payment` (boolean default `false`).
Current role storage values: `passengers`, `operators`, `admin` (see Backend 10/11 conflict note).

### Current flows
- **Signup:** web → Better Auth `signUp.email` (`name`, `email`, `password`, `phone`) → verification OTP email (override default link verification) → web `/verify-email` → `emailOtp.verifyEmail` → session cookie set automatically (`autoSignInAfterVerification`) → web `/dashboard`. Password is never stored in browser storage.
- **Sign-in (password + OTP):** web step 1 `POST /api/v1/auth/verify-password` (dry-check, no session) → if valid, `emailOtp.sendVerificationOtp({ type: "sign-in" })` → web step 2 `signIn.emailOtp` → session cookie → web `/dashboard` (role redirect). `disableSignUp: true` prevents OTP sign-in from auto-creating accounts.
- **Forgot/reset:** `emailOtp.sendVerificationOtp({ type: "forget-password" })` → `/reset-password` → `emailOtp.resetPassword` → back to sign-in.
- **Change email:** Better Auth `changeEmail` enabled with current-email verification; OTP delivery via same email layer.
- **Sign out:** client `authClient.signOut()` (dialog confirm in web), redirect home.

### OTP and auth security policy (implemented)
- OTP 6 digits; expiry **300s (5 minutes)**; `storeOTP: "hashed"`; plugin rate limit **3 requests / 60s** per IP.
- Better Auth rate limit explicitly **enabled** (not only production default): global **100 / 60s**, custom `/sign-in/email` and `/sign-up/email` **5 / 60s** each.
- Memory store note: custom limiter and Better Auth default memory storage are per-instance; multi-instance deployment needs shared store (DB/Redis) with the same interface.
- OTP never in API responses; prod logs must not contain OTP/email PII; dev console fallback only when `NODE_ENV !== "production"` and SMTP missing/failed.
- Cookies: Better Auth managed; cross-origin web→API requires exact CORS origin + `credentials: true` and matching `trustedOrigins`; production requires HTTPS/Secure cookies and appropriate SameSite config.
- Email verification required before account use (`requireEmailVerification: true`).
- Passwords hashed/verified only by Better Auth (`verifyPassword` from `better-auth/crypto` in dry-check); never logged or returned.

### Known gaps / pending (not implemented yet)
- Signup consent fields (`termsAccepted`, `termsVersion`) and server-side phone format validation (`01[3-9]\d{8}`) — currently only client-side validation; phone is format-check only, not ownership proof.
- Password-reset session revocation policy, account lockout / `accountSecurityEvents` history, phone OTP/SMS, support-based recovery workflow, admin user/role management + audit.
- `PATCH /api/v1/me` profile update, session listing/revocation endpoints, login history endpoints.
- Error envelope `code`/`details` fields; request IDs in logs.
- Automated tests for auth/rate-limit/callback security.

## 2. Authentication target specification (remaining scope)
- **Signup:** name, email, password, phone (BD format `01[3-9]XXXXXXXX`, format check only), required consent; unique normalized email; verification required before active access; public role always passenger/`USER`.
- **Sign-in:** password verification + email OTP second factor before authenticated session is issued. Do not create a full session before OTP succeeds.
- **Forgot/reset:** registered email → reset OTP → verify + new password; revoke existing sessions after reset (policy pending).
- **Change email:** authenticated + recent re-auth, verify current email OTP then new email OTP, update only after new email verified, notify old email where supported.
- **Support-based account recovery:** support ticket with known email/registered phone → staff review evidence → admin approval → controlled recovery/email change → verify new email → revoke sessions + immutable audit. Phone format/claim is never ownership proof. No automatic recovery without staff approval.
- **Out of scope current release:** phone OTP/SMS verification, SMS gateway, phone login, automatic phone recovery. Keep architecture extensible for later.
- **Security acceptance tests:** role escalation attempts via signup/profile/body, expired/reused OTP/reset tokens, brute-force rate limits, disabled/suspended account, reset session revocation, cross-origin/CORS cookie behavior, audit event content (no secrets).

## 3. Role model and permission matrix
Canonical target names: `USER` (Passenger UI label), `OPERATOR`, `ADMIN`. Current implementation uses lowercase keys `passengers`, `operators`, `admin` consistently across DB, API middleware and web (`ROLES` in `src/utils/constants.ts`; web normalizes both `passenger/passengers` and `operator/operators`). Treat this as the active decision until an explicit migration is approved; do not silently mix conventions.

| Capability | USER / passengers | OPERATOR / operators | ADMIN / admin |
|---|---:|---:|---:|
| Search public trains | Yes | Yes | Yes |
| Manage own profile | Yes | Yes | Yes |
| Create own booking | Yes | No by default | No by default |
| View own bookings/tickets | Yes | No by default | No by default |
| Create/edit train, route, schedule | No | Yes (assigned scope) | Yes |
| View operational bookings/passengers | No | Yes (minimum PII, scoped) | Yes |
| Payment verification / refunds | No | Only if explicitly granted (V2) | Yes (MVP manual) |
| Manage user roles/operators | No | No | Yes |
| Manage station/district master | No | Optional/read-only per policy | Yes |
| Reports/audit logs | No | Limited/own scope | Yes |
| Support queue | Own tickets only | Assigned/scoped tickets | Global |

Rules:
- Default deny; least privilege. Staff needing passenger booking use a separate passenger account rather than mixed permissions.
- Public signup always creates passenger role; `role` input disabled in Better Auth config; privileged roles assigned only by admin endpoint (planned) with audit, reason, self-escalation and last-admin lockout protection.
- Suspended accounts: `requireAuth` returns `403`; `verify-password` returns generic `401`.
- API authorization is mandatory; frontend route guards/menu hiding are UX only.
- Endpoint guard pattern: `requireAuth` first (resolves `req.user` from session; blocks missing/suspended), then `requireRole(...roles)` where role-restricted; ownership/scope checks belong in service/route for each resource.
- Planned granular helpers: `requirePermission`, `requireOwnership`, `requireOperatorScope`. None exist yet beyond `requireAuth`/`requireRole`.
- Password dry-check must never create a session; final sign-in happens only through Better Auth OTP verification.
- Never trust client `userId`, role, payment state or booking status; derive identity from session.

## 4. Dashboard routing expectations (backend contract)
- Backend returns safe user via `/api/v1/me` (no password/hash/tokens); web redirects: passenger → `/dashboard/passengers`, operator → `/dashboard/operators`, admin → `/dashboard/admin`; `/dashboard` is a redirect helper, not a security boundary.
- Better Auth session cookie is the only session mechanism; no parallel token/password-check auth system.
- For errors: `401` unauthenticated, `403` forbidden/suspended/insufficient role, `404` missing, `409` conflict, `429` rate limited, generic `400` validation, `500` unexpected without internals.
