# Frontend 20 — API Client, Data Fetching & State

## API client
One shared API client module. Base URL comes from validated public configuration; no hardcoded URL scattered across pages. Send credentials/cookies only to configured API origin. Normalize response envelopes and errors.

## Data ownership
Server data is fetched from Express API; frontend does not access MongoDB. Use server components for safe initial reads where compatible and client components only for interactive controls. Keep cache invalidation explicit after mutations.

## State
URL state for shareable search/filter/page where practical; local component state for dialogs and temporary form values; server cache for remote data. Do not duplicate server state in multiple global stores.

## Failure handling
Handle 401, 403, 404, 409, validation and network errors distinctly. Never display raw stack traces or backend internals.

## Current implementation status (as built)
- **`lib/api.ts`**: `API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"` (single source, re-exported by `lib/auth-client.ts`); `sendApi<TResponse, TBody>(endpoint, { method, body, token })` fetches `${API_BASE}${endpoint}` with JSON headers, optional Bearer token, `credentials: "include"`, returns `{ ok, data }` after `response.json()` (throws on network/invalid JSON unless caller catches). Currently available but not used by live pages.
- **`lib/auth-client.ts`**: Better Auth React client `createAuthClient({ baseURL: API_BASE, fetchOptions: { credentials: "include" }, plugins: [inferAdditionalFields({ user: { phone, role, coverImage, status, payment } }), emailOTPClient()] })`. Used by Navbar/ProfileMenu/sidebar/topbar/session-aware components (`authClient.useSession()`), auth forms (`signUp.email`, `signIn.emailOtp`, `emailOtp.sendVerificationOtp/verifyEmail/resetPassword`, `signOut`), and direct `fetch(`${API_BASE}/api/v1/auth/verify-password`)` in `Sign-In-Form`.
- **`lib/server-auth.ts`**: Server Components only. `getServerUser()` reads incoming `cookie` via `next/headers`, fetches `${API_BASE}/api/v1/me` with `{ headers: { cookie }, cache: "no-store" }`, validates `{ success, data.user }`, returns `null` on missing cookie/non-ok/network error (fail closed). `requireServerUser()` redirects `/sign-in`; `requireServerRole(role)` redirects to `getDashboardPath(user.role)` on mismatch; `getRole` normalizes `passenger/passengers`, `operator/operators`, `admin`; `getDashboardPath` maps to `/dashboard/passengers|operators|admin`, unknown → `/`.
- **API contract as built:** success `{ success: true, data }`; error `{ success: false, error: { message } }` (no `meta`/`code`/`details` yet). Client code reads `error.message` defensively.
- **No DB/auth server access in web:** `lib/auth.ts`/`Server-Side.tsx` removed; `@better-auth/mongo-adapter` removed from web dependencies. No direct MongoDB code anywhere in `apps/web`.
- **State/caching:** local React state for forms/dialogs; no global store; `router.push`/`router.refresh` after auth mutations; no SWR/React Query; URL state for callbackUrl/email query params only.
- **Error handling:** auth forms catch and show generic/`error.message` toasts; server auth helper fails closed. No central fetch error normalizer/401 interceptor yet.
