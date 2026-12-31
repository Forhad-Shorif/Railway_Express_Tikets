# Frontend 20 — API Client, Data Fetching & State

**Status:** Shared client/session helpers implemented; no dashboard data pages use them yet.

## Implemented modules
- **`lib/api.ts`**: `API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"` (single source, re-exported by `lib/auth-client.ts`). `sendApi<TResponse, TBody>(endpoint, { method, body, token })` fetches `${API_BASE}${endpoint}` with JSON headers, optional Bearer token, `credentials: "include"`, returns `{ ok, data }` after `response.json()`; throws on network/invalid JSON unless caller catches. Not used by live pages yet.
- **`lib/auth-client.ts`**: `createAuthClient({ baseURL: API_BASE, fetchOptions: { credentials: "include" }, plugins: [inferAdditionalFields({ user: { phone, role, coverImage, status, payment } }), emailOTPClient()] })`. Used by auth forms, session-aware Navbar/sidebar/topbar (`useSession`), and sign-out. `Sign-In-Form` also calls `fetch(`${API_BASE}/api/v1/auth/verify-password`)`.
- **`lib/server-auth.ts`**: server-only session helper. `getServerUser()` forwards incoming `cookie` to `GET ${API_BASE}/api/v1/me` (`cache: "no-store"`), validates `{ success, data.user }`, returns `null` on missing cookie/non-ok/network error (fail closed). `requireServerUser()` → `/sign-in`; `requireServerRole(role)` → own dashboard on mismatch; `getRole` normalizes `passenger/passengers`, `operator/operators`, `admin`; `getDashboardPath` → `/dashboard/passengers|operators|admin`, unknown → `/`.

## Contracts & state rules
- API envelopes currently: success `{ success: true, data }`; error `{ success: false, error: { message } }`. `meta`, `error.code`, `error.details` are planned; parse defensively.
- API is the only data source; web never accesses MongoDB or instantiates Better Auth server config. Send cookies only to the configured API origin.
- Server components for safe initial reads where compatible; client components only for interactive controls. URL state for shareable search/filter/page; local state for dialogs/forms; no global server-state store. Refresh explicitly after mutations (`router.refresh()` where used).
- No SWR/React Query/global store yet. Current URL state: `callbackUrl`/email query params.
- Error handling: auth forms show generic/`error.message` toasts; server helper fails closed. Central error normalizer/401 interceptor not built yet. Handle `401`, `403`, `404`, `409`, validation, `429`, network distinctly; never show stack traces/backend internals.
