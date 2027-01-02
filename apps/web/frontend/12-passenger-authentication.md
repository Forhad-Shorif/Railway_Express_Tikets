# Frontend 12 — Passenger Authentication Screens

**Status:** Implemented (password dry-check + email OTP flow; no direct DB/Better Auth server code in web).

**Figma:** `login_world_railway`, `login_visual_express_night_terminal`, `sign_up_world_railway`, `sign_up_visual_first_class_cabin`, `verify_email_sign_up_world_railway`, `verify_visual_smart_boarding_gates`, `forgot_password_world_railway`, `forgot_password_visual_signal_viaduct`, `reset_password_world_railway`, `reset_password_visual_high_speed_tunnel`, `logout_world_railway`, `logout_visual_night_platform`.

## Live screens
| Route | Component | Behavior |
|---|---|---|
| `/sign-up` | `Sign-Up-Form.tsx` | `authClient.signUp.email({ name, email, password, phone })`; client validation (email/BD phone/password); → `/verify-email?email=...`; never stores password in browser storage. |
| `/verify-email` | `Verify-Email-View.tsx` | `emailOtp.verifyEmail({ email, otp })`; success → role dashboard via `getDashboardPathForRole(data.user.role)` (API `autoSignInAfterVerification` sets cookie); 30s resend cooldown. |
| `/sign-in` | `Sign-In-Form.tsx` | Step 1: validate → `POST ${API_BASE}/api/v1/auth/verify-password` (no session) → `emailOtp.sendVerificationOtp({ type: "sign-in" })`. Step 2: `signIn.emailOtp` → safe `callbackUrl` or role dashboard via `getDashboardPathForRole(data.user.role)`; resend/back supported. |
| `/forgot-password` | `Forgot-Password-View.tsx` | Email → `emailOtp.sendVerificationOtp({ type: "forget-password" })` → `/reset-password?email=...`. |
| `/reset-password` | `Reset-Password.tsx` | 6-digit OTP + new password (≥8, confirm match) → `emailOtp.resetPassword` → success state → `/sign-in`; handles missing email / `state=expired`; resend supported. |
| sign-out | `Sign-Out.tsx` | `SignOutProvider` + `useSignOutConfirm` + `SignOutButton` dialog in root layout → `authClient.signOut()` → toast → `/`. |

## Session & routing
- `lib/auth-client.ts`: `createAuthClient({ baseURL: API_BASE, fetchOptions: { credentials: "include" }, plugins: [inferAdditionalFields(local user schema), emailOTPClient()] })`; re-exports `API_BASE`; exports `getDashboardPathForRole(role)` → `/dashboard/passengers`, `/dashboard/operators`, `/dashboard/admin` or `/` for unknown role.
- `lib/server-auth.ts`: server session via incoming `cookie` → `GET ${API_BASE}/api/v1/me` (`cache: "no-store"`), fail-closed `null`; web has no MongoDB or Better Auth server code.
- `(authentication)/layout.tsx`: logged-in user redirected via `getDashboardPath(user.role)` to role dashboard.
- `callbackUrl`: `isSafeInternalPath()` rejects non-`/` starts, `//host`, backslash, non-local origin; without a safe callback the client lands on the role dashboard from the sign-in/verify response.

## Rules & gaps
- Generic auth errors, duplicate-submit disabled, accessible labels/focus, password-manager/autofill friendly; never store credentials/OTP/session tokens in browser storage.
- Current API contract: `/api/v1/auth/verify-password` is per-IP rate-limited (20/10 min, generic `401`, no session); Better Auth/OTP policy in Backend 13.
- Roles: canonical `USER`/`OPERATOR`/`ADMIN`; current API DB values `passengers`/`operators`/`admin`, web normalizes both.
- Gaps: server-side phone validation, signup consent fields, security events/session management UI, support recovery UI. Backend `changeEmail` + OTP is enabled, but there is no web change-email UI yet.
