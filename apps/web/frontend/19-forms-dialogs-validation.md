# Frontend 19 — Forms, Dialogs & Client Validation

**Status:** Auth forms, sign-out dialog and pilot booking checkout/booking cancel dialogs implemented; other dashboard forms remain local demo/pending.

**Figma:** `edit_passenger_dialog_shadcn_world_railway`, `edit_posted_train_dialog_shadcn_world_railway`, `edit_profile_dialog_shadcn_world_railway`, `edit_schedule_booking_dialog_shadcn_world_railway`, `edit_user_train_pnr_dialog_shadcn_world_railway`.

**Current**
- `lib/validators.ts`: `isValidEmail`, `isValidBdPhone` (`01[3-9]\d{8}`, rejects dummy patterns), `normalizePhone`, `isValidOtp` (6 digits), `isPasswordMatch` (≥8 + match), `isSafeInternalPath` (open-redirect guard). Currently used: `isValidOtp` in verify-email; `isSafeInternalPath` for sign-in `callbackUrl`; sign-up/forgot/reset still use inline checks.
- Auth forms use controlled/ref inputs, inline errors, busy/disabled submit, focus invalid fields where present, toast feedback, server error messages. Reset handles expired/missing email + resend; verify has 30s resend cooldown.
- `SignOut` uses shared confirm `Dialog` with loading/disabled state; Escape/outside close blocked while signing out.

**Target**
- Forms map 1:1 to a documented API contract; shared typed schemas where safe, but backend Zod/validation is authoritative.
- Figma dialog pattern: clear title/description, logical tab order, focus trap, Escape handling, footer actions, destructive confirmation; avoid nested dialogs.
- Disable duplicate submits, preserve input on recoverable failure, no optimistic success for booking/payment/admin actions, use idempotency keys where supported.

**Current booking forms:** `BookingCheckout` validates passenger full name/age inline, limits 1–8 passengers, refreshes server availability/fare on passenger count change, uses an idempotency key and handles `401`/`409`/validation errors; `BookingsManager` uses a confirmation dialog for server cancellation. **Pending:** client Zod schemas, generic `EditDialog`/`ConfirmDialog`, profile/train/route/schedule/support/settings forms. Backend Zod covers admin master data, catalog and booking inputs; remaining modules pending (Backend 07).
