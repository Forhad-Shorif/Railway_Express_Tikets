# 01 — Authentication & Account Security Module

## Scope
Registration, login, account verification, password recovery, session security and account-risk controls for Next.js + Express + MongoDB + Better Auth.

## Forms and flows
### Registration
Fields: `name/fullName` (required, trimmed, bounded length), `email` (required, normalized lowercase, unique per Better Auth), `phone` (required if phone login is enabled; normalized E.164; unique if policy requires), `password` and `confirmPassword` (client confirmation only; password rules enforced by Better Auth), `termsAccepted` and `termsVersion` (required consent record). Public registration always creates `USER`; reject or ignore client-supplied role.

### Login
Email or phone identifier + password + remember-me. Better Auth native email/password sign-in remains the password authority. If phone login is not natively supported in the installed Better Auth version, resolve a verified normalized phone to the associated Better Auth user server-side, then invoke a supported sign-in flow; do not implement custom password hashing. Remember-me maps to supported session expiry options, not a second session system.

### Verification and recovery
- Email verification via Better Auth verification capability and configured mail adapter.
- Phone OTP via a verified SMS provider adapter only if enabled; never log or persist plaintext OTP.
- Password reset via Better Auth's supported reset flow.
- Rate-limit verification/resend/reset endpoints and enforce short expiry, single use and attempt limits.

## Better Auth data ownership
Better Auth manages its native user, session, account and verification records using its MongoDB adapter. Exact collection names and fields are version/configuration dependent. Do not manually create parallel `users`, `sessions`, `verificationTokens` or `passwordResetTokens` collections if those duplicate adapter-owned records. Extend the Better Auth user schema with `role` (enum, default `USER`) and only required custom fields using the installed version's documented schema extension. Keep app-specific profile data in `userProfiles` keyed by Better Auth user ID.

## Application security records
Optional `accountSecurityEvents` collection: `_id`, `userId`, `eventType`, `occurredAt`, `ipHash` or minimized IP metadata, `userAgentSummary`, `success`, `reasonCode`, `correlationId`. Never store passwords, raw OTP, session token or full secrets. Failed-attempt counters should be atomic and rate-limited; account lock is time-bounded and recoverable. Prefer Better Auth/plugin-supported session revocation and verification storage.

## Role model
`ADMIN | OPERATOR | USER`. Public signup creates USER only. Privileged role assignment is Admin-only, audited, protected against self-escalation and last-admin lockout. Role is not accepted from profile update endpoints.

## API surface
Better Auth handler at `/api/auth/*` (exact endpoints are version-defined). App endpoints: `GET /api/v1/me`, `PATCH /api/v1/me`, `POST /api/v1/account/phone/verification/start`, `POST /api/v1/account/phone/verification/confirm`, `GET /api/v1/account/sessions`, `DELETE /api/v1/account/sessions/:sessionId`, `GET /api/v1/account/login-history`. Only expose app routes if supported implementation is actually added; never claim Better Auth endpoint names without checking installed version.

## Frontend pages
`/sign-up`, `/sign-in`, `/forgot-password`, `/reset-password`, `/verify-email`, optional phone verification page, `/dashboard/.../profile/security`. Forms use Zod-compatible schemas, accessible errors, loading/disabled states and CSRF/session-safe redirects.

## Security acceptance
Server verifies sessions from cookies; exact CORS allowlist; HttpOnly/Secure/SameSite cookies appropriate to deployment; rate limits; generic auth errors to reduce account enumeration; safe output shaping; session revocation; audit security events; tests for role escalation, lockout, expired/reused verification, reset token reuse and cross-origin behavior.
