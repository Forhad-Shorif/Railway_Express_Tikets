# Backend 13 — Authentication, Account Security & RBAC

> Auth as built + target RBAC. Routes/files: Backend 10. Collections: Backend 12. Web screens/guards: Frontend 12/21.

## 1. Implemented auth
| File | Role |
|---|---|
| `config/auth.ts` | Better Auth: secret/baseURL/trustedOrigins; email+password with required verification; `autoSignInAfterVerification`; rate limits; user fields; emailOTP; MongoDB adapter `{ transaction: false }`. |
| `config/email.ts` | SMTP OTP mail; dev console fallback; production missing/failed SMTP throws without OTP/PII logs. |
| `middleware/authentication/require-auth.ts` | Session via `fromNodeHeaders`; `401` missing; `403` suspended; sets `req.user`. |
| `middleware/authentication/require-role.ts` | `requireRole(...roles)`; `401` no user, `403` wrong role. |
| `middleware/rate-limit.ts` | In-memory fixed window, 10k buckets, cleanup timer, `429` + `Retry-After`; single-instance only. |
| `modules/authentication/auth.route.ts` | `POST /api/v1/auth/verify-password` dry-check; per-IP 20 req/10 min; generic `401`; no session. |
| `modules/authentication/me.route.ts` | `GET /api/v1/me` protected safe user. |

**Endpoints**
- `/api/auth/*`: Better Auth (signup, sign-in, sign-out, get-session, email-OTP send/verify/reset, change-email per installed `1.7.30`).
- `GET /api/v1/me`: `{ success: true, data: { user } }`; `401` unauthenticated, `403 Your account has been suspended`.
- User fields: `phone` (optional), `role` (`"passengers"` default, **input disabled**), `coverImage` (optional), `status` (`"active"` default; `"suspended"` blocks protected routes), `payment` (boolean default `false`). Roles: `passengers`, `operators`, `admin`.

**Flows**
- Signup: web `signUp.email` → email OTP → `/verify-email` → `emailOtp.verifyEmail` → cookie auto-set (`autoSignInAfterVerification`) → dashboard; no browser password storage.
- Sign-in: `POST /api/v1/auth/verify-password` dry-check (no session) → `emailOtp.sendVerificationOtp({ type: "sign-in" })` → `signIn.emailOtp` → cookie → role dashboard. `disableSignUp: true` prevents OTP auto-creating accounts.
- Forgot/reset: `sendVerificationOtp({ type: "forget-password" })` → `/reset-password` → `emailOtp.resetPassword` → sign-in.
- Change email: Better Auth `changeEmail` + current-email verification enabled; no web UI yet. Sign out: `authClient.signOut()`.

**Security policy**
- OTP: 6 digits, expiry 300s, `storeOTP: "hashed"`, plugin limit 3 req/60s per IP. Better Auth rate limit: global 100/60s; `/sign-in/email` + `/sign-up/email` 5/60s. Memory stores are per-instance; multi-instance needs shared store with same interface.
- OTP never in API responses; no OTP/PII in production logs; dev console fallback only when `NODE_ENV !== "production"`.
- Better Auth-managed cookies; exact CORS origin + `credentials: true` + matching `trustedOrigins`; production HTTPS/Secure/SameSite. Passwords only via Better Auth (`verifyPassword` dry-check), never logged/returned.

**Pending gaps:** server phone validation (`01[3-9]\d{8}`), signup consent fields, password-reset session revocation, lockout/`accountSecurityEvents`, phone OTP/SMS, support recovery, admin role management + audit, `PATCH /api/v1/me`, session list/revoke, login history, structured errors, request IDs, auth/rate-limit/callback tests.

## 2. Target account rules (remaining)
- Signup: name/email/password/BD phone (`01[3-9]XXXXXXXX`, format only not ownership proof), required consent; unique normalized email; verification before access; role always passenger.
- Sign-in: password + email OTP second factor before session. Reset: registered email → reset OTP → new password → revoke sessions (policy pending).
- Change email: authenticated + recent re-auth, verify old then new OTP, notify old email where possible.
- Support recovery: known email/phone → staff evidence review → admin approval → controlled recovery → verify new email → revoke sessions + immutable audit. No automatic recovery; phone is never ownership proof.
- Out of scope: phone OTP/SMS, SMS gateway, phone login, automatic phone recovery.

## 3. RBAC matrix
Canonical docs: `USER` (Passenger), `OPERATOR`, `ADMIN`. Current DB/API/web keys: `passengers`, `operators`, `admin` (`ROLES` in `src/utils/constants.ts`; web normalizes singular/plural). Keep until explicit migration.

| Capability | Passenger | Operator | Admin |
|---|---:|---:|---:|
| Search public trains, manage own profile | Yes | Yes | Yes |
| Create/view own bookings/tickets | Yes | No by default | No by default |
| Create/edit train/route/schedule | No | Yes (assigned scope) | Yes |
| Operational bookings/passengers | No | Yes (scoped, min PII) | Yes |
| Payment verification/refunds | No | If granted (V2) | Yes (MVP manual) |
| Manage roles/operators | No | No | Yes |
| Station/district master | No | Optional/read-only | Yes |
| Reports/audit logs | No | Limited/own scope | Yes |
| Support queue | Own tickets | Assigned/scoped | Global |

- Default deny/least privilege; staff needing passenger features use a separate passenger account.
- Public signup always passenger; privileged roles admin-assigned (planned) with audit, reason, anti-self-escalation and last-admin protection.
- Suspended: `requireAuth` `403`; `verify-password` generic `401`. API authorization is mandatory; frontend guards are UX only.
- Pattern: `requireAuth` → `requireRole(...)` → service ownership/scope check. Planned: `requirePermission`, `requireOwnership`, `requireOperatorScope`.
- Never trust client `userId`/role/payment/booking status; dry-check never creates a session; final auth only via Better Auth OTP.

## 4. Contract
- `/api/v1/me` returns safe user (no password/hash/tokens). Web redirects passenger → `/dashboard/passengers`, operator → `/dashboard/operators`, admin → `/dashboard/admin`; `/dashboard` is redirect UX only.
- Better Auth session cookie is the only session mechanism.
- Errors: `401` unauthenticated, `403` forbidden/suspended/role, `404` missing, `409` conflict, `429` rate limit, `400` validation, `500` unexpected without internals.
