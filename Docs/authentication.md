# Authentication — File List & Status

**Status: ✅ complete.** Update korle ei file-o rakhho.

## Backend — `apps/api/src`
| File | Ki kore |
|---|---|
| `config/auth.ts` | Better Auth config — secret/origin, role default `passengers`, phone field, **emailOTP plugin** (OTP) |
| `config/email.ts` | OTP email — Nodemailer SMTP; SMTP na hole console-e OTP (fallback) |
| `config/db.ts` | MongoDB connection (DB `Raylway_Express`) |
| `modules/auth/routes.ts` | **`POST /verify-password`** — login step-1 password check (session na, generic 401) |
| `app.ts` | CORS → `/api/auth/*` (Better Auth) → `/verify-password` (root) → `/api/v1/*` |
| `middleware/require-auth.ts` | Session check (protected API) |
| `middleware/require-role.ts` | Role gate: `passengers`/`operators`/`admin` |

## Web — `apps/web/src`
| File | Ki kore |
|---|---|
| `lib/api.ts` | **`API_BASE`** (project-wide base, `NEXT_PUBLIC_API_BASE_URL`) + `sendApi` helper |
| `lib/auth-client.ts` | `authClient` (Better Auth client) + `API_BASE` re-export |
| `lib/utils/toast.ts` | `showToast.error/success` — sob page-er ekmatro toast (container `app/layout.tsx`-e) |
| `lib/validators.ts` | `isValidOtp` helper |
| `(authentication)/*/page.tsx` | 5 route — shudhu wrapper |
| `Authentication/Sign-In-Form.tsx` | Login 2-step: password check + OTP → `signIn.emailOtp` → dashboard |
| `Authentication/Sign-Up-Form.tsx` | Signup → credential sessionStorage → `/verify-email` |
| `Authentication/Verify-Email-View.tsx` | OTP verify → auto-login → **dashboard** |
| `Authentication/Forgot-Password-View.tsx` | Email → OTP → `/reset-password` |
| `Authentication/Reset-Password.tsx` | OTP + password → `/sign-in` |

## Flow
```
Signup:  /sign-up → OTP email → verify → auto-login → /dashboard/passengers
Login:   /sign-in → email+password (verify-password) → OTP email → /dashboard/passengers
Forgot:  /forgot-password → OTP email → /reset-password → /sign-in
```

## Key rules
- Base URL: **sob jaygay `${API_BASE}/path`** (`lib/api.ts` theke) — hardcoded URL na.
- Backend auth endpoint: Better Auth nijer `/api/auth/*` + amader ekmatro custom `/verify-password`.
- Role DB-te lowercase `passengers`; signup-e shobshomoy passengers.
- OTP: SMTP email, TTL 5 min. Toast: `showToast.error(...)` na `react-toastify` direct.
- Env key: `NEXT_PUBLIC_API_BASE_URL`, `BETTER_AUTH_*`, `SMTP_*`, `WEB_ORIGIN` (`.env` NEVER read).
- Test user: `e2e-1797131068469@example.com` / `NewPass123`.
