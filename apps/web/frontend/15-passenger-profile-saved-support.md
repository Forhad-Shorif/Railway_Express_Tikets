# Frontend 15 — Passenger Profile, Saved Passengers, Payments & Support

**Status:** Not implemented. No profile/payments/saved-passenger/support pages or APIs exist. `/dashboard/passengers` is a placeholder shell; `GET /api/v1/me` returns safe session user only. Topbar profile dropdown/sign-out dialog are shell interactions.

**Figma:** `user_profile_world_railway`, `passenger_dashboard_world_railway`, `passenger_payments_world_railway`, `saved_passengers_world_railway`, `passenger_support_world_railway`, `edit_profile_dialog_shadcn_world_railway`.

**Target**
- Profile: edit allowlisted fields (`PATCH /api/v1/me` planned); profile cannot change role, verified email state or payment flag.
- Saved passengers: owner CRUD only if module approved; booking passenger snapshots stay immutable and independent.
- Payments: history/transaction detail labelled mock/manual; no real gateway claim.
- Support: create/track own tickets/replies where backend module exists.
- Dashboard overview: booking/upcoming-journey cards per Figma `passenger_dashboard_world_railway`.

**Data:** safe Better Auth user profile; optional `passengerProfiles`/`savedPassengers`, `supportTickets`, `payments` after approval.

**Rules:** minimize/mask identity data, owner-scope every API request, no sensitive data in logs; follow Figma dialogs/forms with validation, delete confirmation and success/error feedback.
