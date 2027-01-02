# Frontend 20 — API Client, Data Fetching & State

**Status:** Shared client/session helpers implemented and used by live home/search/booking/confirmation/My Bookings flows; other dashboard pages remain local demo data.

## Implemented modules
- **`lib/api.ts`**: `API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"` (single source, re-exported by `lib/auth-client.ts`). `sendApi<TResponse, TBody>(endpoint, { method, body, token })` fetches `${API_BASE}${endpoint}` with JSON headers, optional Bearer token, `credentials: "include"`, returns `{ ok, data }` after `response.json()`; throws on network/invalid JSON unless caller catches.
- **`lib/auth-client.ts`**: `createAuthClient({ baseURL: API_BASE, fetchOptions: { credentials: "include" }, plugins: [inferAdditionalFields({ user: { phone, role, coverImage, status, payment } }), emailOTPClient()] })`. Used by auth forms, session-aware Navbar/sidebar/topbar (`useSession`), and sign-out. `Sign-In-Form` also calls `fetch(`${API_BASE}/api/v1/auth/verify-password`)`.
- **`lib/server-auth.ts`**: server-only session helper. `getServerUser()` forwards incoming `cookie` to `GET ${API_BASE}/api/v1/me` (`cache: "no-store"`), validates `{ success, data.user }`, returns `null` on missing cookie/non-ok/network error (fail closed). `requireServerUser()` → `/sign-in`; `requireServerRole(role)` → own dashboard on mismatch; `getRole` normalizes `passenger/passengers`, `operator/operators`, `admin`; `getDashboardPath` → `/dashboard/passengers|operators|admin`, unknown → `/`.
- **`lib/railway-api.ts`**: server-safe public/booking reads forwarding the incoming cookie where needed — `getPublicCatalog`, `searchTrains`, `getScheduleAvailability`, `getServerBooking`; returns typed `{ ok, data, error }` results (`cache: "no-store"`).
- **`lib/railway-client.ts`**: browser booking client (`fetchScheduleAvailability`, `createBookingRequest`, `listBookingsRequest`, `cancelBookingRequest`) using `credentials: "include"`, JSON envelopes and safe error/status results without exposing backend internals.
- **`lib/railway-types.ts` / `lib/railway-utils.ts`**: shared API DTOs and `Asia/Dhaka` date/fare/duration/arrival formatters.

## Contracts & state rules
- API envelopes currently: success `{ success: true, data }`; error `{ success: false, error: { message } }`. `meta`, `error.code`, `error.details` are planned; parse defensively.
- API is the only data source; web never accesses MongoDB or instantiates Better Auth server config. Send cookies only to the configured API origin.
- Server components for safe initial reads where compatible (`home`, `/search`, `/booking/[scheduleId]`, `/booking/confirmation/[bookingId]`); client components for interactive checkout/bookings controls. URL state for shareable search filters and safe auth `callbackUrl`; local state for dialogs/forms; no global server-state store. Refresh explicitly after mutations.
- No SWR/React Query/global store yet. Booking submission uses a per-form idempotency key and refreshes availability on `409`; cancellation refreshes local booking state from the server response.
- Error handling: auth forms show generic/`error.message` toasts; server helpers fail closed; booking UI handles `401` (redirect to sign-in), `409` (refresh/renew idempotency), validation and network errors. Central error normalizer/interceptor not built yet; never show stack traces/backend internals.
