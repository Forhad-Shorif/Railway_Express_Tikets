# Frontend 12 — Passenger Authentication Screens

## Stitch references
`login_world_railway`, `sign_up_world_railway`, `verify_email_sign_up_world_railway`, `forgot_password_world_railway`, `reset_password_world_railway`, `logout_world_railway`.

## Auth contract
Use Better Auth client and server session APIs supported by the installed version. Canonical public signup role is `USER`. Do not implement a parallel password/session system.

## Actions
Sign up, sign in, sign out, verify email if configured by the selected Better Auth setup, request password reset and set a new password through supported Better Auth flow. Do not assume the older `authentication.md` emailOTP + `/verify-password` flow is current; that document is a legacy reference requiring explicit migration confirmation.

## UX
Preserve redirect destination safely (same-origin allowlist), show generic auth errors, disable duplicate submissions, support password manager/autofill, and provide accessible labels/focus. Never store credentials or OTP in persistent browser storage.

## Current implementation status (as built)
**Implemented auth screens (Figma/Stitch direction):**
| Route | Component | Behavior |
|---|---|---|
| `/sign-up` | `Sign-Up-Form.tsx` | `authClient.signUp.email({ name, email, password, phone })`; validates email/BD phone/password client-side; on success → `/verify-email?email=...`; **no password/sessionStorage storage** |
| `/verify-email` | `Verify-Email-View.tsx` | `authClient.emailOtp.verifyEmail({ email, otp })`; success → `/dashboard` (API `autoSignInAfterVerification` sets session cookie); includes 30s resend cooldown |
| `/sign-in` | `Sign-In-Form.tsx` | Step 1: client validation → `POST ${API_BASE}/api/v1/auth/verify-password` (no session) → `authClient.emailOtp.sendVerificationOtp({ type: "sign-in" })`; Step 2: `authClient.signIn.emailOtp` → safe `callbackUrl` or `/dashboard`; includes resend/back |
| `/forgot-password` | `Forgot-Password-View.tsx` | Validates email → `emailOtp.sendVerificationOtp({ type: "forget-password" })` → `/reset-password?email=...` |
| `/reset-password` | `Reset-Password.tsx` | 6-digit OTP + new password (≥8, confirm match) → `emailOtp.resetPassword` → success state → `/sign-in`; handles missing email/`state=expired`; resend support |
| sign-out | `Sign-Out.tsx` | `SignOutProvider` + `useSignOutConfirm` + `SignOutButton` dialog in root layout → `authClient.signOut()` → toast → `/` |

**Session/routing integration:**
- Auth layout (`app/(authentication)/layout.tsx`) calls `getServerUser()`; logged-in user is redirected via `getDashboardPath(user.role)`.
- `lib/server-auth.ts` resolves session server-side by forwarding incoming `cookie` to `GET ${API_BASE}/api/v1/me` (`cache: "no-store"`), fail-closed null; web has **no direct MongoDB/Better Auth server code** (`lib/auth.ts` and `Server-Side.tsx` removed, `@better-auth/mongo-adapter` removed from web).
- `lib/auth-client.ts`: `createAuthClient({ baseURL: API_BASE, fetchOptions: { credentials: "include" }, plugins: [inferAdditionalFields(local user schema), emailOTPClient()] })`; re-exports `API_BASE`.
- `callbackUrl`: `isSafeInternalPath()` in `lib/validators.ts` rejects non-`/` starts, `//host`, backslash, non-local origin; default `/dashboard` (role redirect handles destination).
- Password field is never persisted; OTP verification response cookies are handled by Better Auth client.
- Current API contract: `/api/v1/auth/verify-password` is per-IP rate-limited (20/10min, generic 401, no session, suspended account blocked); Better Auth rate limits/OTP policy are documented in Backend 13.
- Legacy note resolution: the older `authentication.md` email-OTP + `/verify-password` flow is now the **implemented current flow** (signup OTP verify + password dry-check then sign-in OTP). Canonical roles remain documented as USER/OPERATOR/ADMIN while current code/DB uses lowercase `passengers`/`operators`/`admin`; web normalizes both.
- Known gaps: no server-enforced phone-format validation yet (client only), no signup consent fields, no account security events/session management UI, no support-recovery UI; backend Better Auth `changeEmail` + OTP config is enabled but there is no web change-email UI yet.
