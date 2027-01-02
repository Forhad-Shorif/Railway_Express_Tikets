# Frontend 15 — Passenger Profile, Saved Passengers, Payments & Support

**Status:** Demo UI implemented for overview, payments/refunds, saved routes, support/reviews, and profile/account settings with labelled sample data (`lib/passenger-data.ts`, `components/Dashboards/Passenger/*`). Profile/booking/preference mutations are local-only and no passenger dashboard data APIs exist (`GET /api/v1/me` returns the safe session user); password update is the only live account mutation, through Better Auth. Saved passengers and travel planner are not built; topbar profile dropdown/sign-out dialog are shell interactions.

**Figma:** `user_profile_world_railway`, `passenger_dashboard_world_railway`, `passenger_payments_world_railway`, `saved_passengers_world_railway`, `passenger_support_world_railway`, `edit_profile_dialog_shadcn_world_railway`.

## Built (demo)
- **Overview `/dashboard/passengers`:** sample stats (total/upcoming/completed/cancelled), next journey card with stop timeline and passenger/fare snapshot, recent bookings, quick actions, latest payment summary, sample travel-profile card.
- **Payments `/dashboard/passengers/invoices`:** payment + separate refund ledger, paid/refunded/pending totals, status tabs, search, receipt dialog with breakdown; "Download receipt" is demo-only.
- **Saved routes `/dashboard/passengers/saved`:** local saved origin→destination bookmarks with preferred class/note, add dialog (validation + duplicate block), remove confirmation; does not hold seats or sync to an account. (Figma `saved_passengers` is not built; this is the saved-routes adaptation.)
- **Support & reviews `/dashboard/passengers/support`:** local ticket queue + thread view, passenger reply added locally, new-ticket dialog with validation, completed-journey star reviews saved locally once per booking. Distinct from notification jobs; nothing is delivered to staff.
- **Profile & account settings `/dashboard/passengers/profile`:** identity card hydrates live session name/email/verified/phone plus masked userId; personal/travel profile summary, emergency contact, preference toggles saved locally; "Edit profile" dialog validates full name, BD phone, locale, coach class, and optional emergency-contact pair before updating tab state only; Security form calls live Better Auth `authClient.changePassword` (current/new/confirm, ≥8 chars, show/hide, inline error/success); Danger zone labels change email/delete account as unavailable, opens Edit profile for local phone edits, and links Reset password to `/forgot-password`. Shared `/profile` route redirects passengers here (other roles → own dashboard).
- **Demo labels:** every page carries a banner stating sample data and unavailable live services.

**Still target (not built)**
- Profile persistence (`PATCH /api/v1/me` planned), change-email OTP UI (backend `changeEmail` enabled), account deletion, saved passengers CRUD, travel planner, wishlist/saved searches, real support replies/ticket persistence, notifications/messages, live reviews.
- **Data plan:** safe Better Auth user profile; optional `passengerProfiles`/`savedPassengers`, `supportTickets`, `payments` after approval.

**Rules:** minimize/mask identity data, owner-scope every API request, no sensitive data in logs; profile edits must not change role, verified email state or payment flag. Follow Figma dialogs/forms with validation, delete confirmation and success/error feedback.
