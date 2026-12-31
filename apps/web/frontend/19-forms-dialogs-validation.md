# Frontend 19 — Forms, Dialogs & Client Validation

## Forms
Authentication, profile, train, route, schedule, booking/passenger, support and settings forms. Each form must map to one documented API contract.

## Validation
Use shared typed schemas/types where safe, but backend Zod validation is authoritative. Client validation is for immediate feedback, not security. Show field-level messages and server validation details.

## Dialog patterns
Follow Stitch shadcn edit dialogs: clear title/description, logical tab order, focus trap, escape handling, footer actions and destructive confirmation. Avoid nested dialogs unless necessary.

## Submission
Disable duplicate submission, preserve input on recoverable failure, avoid optimistic success for financial/booking actions, and use idempotency keys for booking requests.

## Current implementation status
**Auth forms implemented; other forms pending.**
- Shared client validators in `lib/validators.ts`: `isValidEmail`, `isValidBdPhone` (`01[3-9]\d{8}` + rejected dummy patterns), `normalizePhone`, `isValidOtp` (6 digits), `isPasswordMatch` (≥8 + match), `isSafeInternalPath` (open-redirect guard). Currently only `isValidOtp` (Verify Email) and `isSafeInternalPath` (Sign In callbackUrl) are imported; Sign Up / Forgot / Reset still use inline regex checks.
- Auth forms (`Sign-In-Form`, `Sign-Up-Form`, `Forgot-Password-View`, `Reset-Password`, `Verify-Email-View`) use controlled/ref inputs, focus invalid fields in places, disable duplicate submits via busy/submitting state, show inline errors and toast feedback, and surface server error messages. `Reset-Password` handles expired/missing-email state and resend action; `Verify-Email-View` has a 30s resend cooldown.
- `SignOut` uses a shared confirm `Dialog` (`SignOutProvider`/`SignOutButton`) with loading/disabled states and Escape/outside-close blocked while signing out.
- No shared Zod schemas/types on client yet; backend validation is minimal/manual (see Backend 07); no profile/train/route/schedule/booking/support/settings forms exist yet. Generic edit/confirm dialog primitives and idempotency-key handling are pending.
