# Frontend 15 — Passenger Profile, Saved Passengers & Support

## Stitch references
`user_profile_world_railway`, `saved_passengers_world_railway`, `passenger_support_world_railway`, `edit_profile_dialog_shadcn_world_railway`.

## Data
Better Auth user safe profile; optional `savedPassengers` / `passengerProfiles`; optional `supportTickets`. These optional collections must be approved before implementation.

## Actions
Edit allowlisted profile fields; create/edit/delete own saved passenger; create and track support request if backend module exists. Booking passenger snapshots remain immutable and independent from saved profiles.

## Privacy
Minimize identity data, mask sensitive values, owner-scope every API request and avoid logging full identity numbers.

## UX
Use Stitch dialogs and forms with clear save/cancel actions, validation, confirmation for delete and success/error feedback.

## Current implementation status
**Not implemented yet.** No profile/saved passengers/support pages or APIs exist (`PATCH /api/v1/me`, `/me/passengers`, support tickets pending backend). Current `/dashboard/passengers` is a placeholder shell; `GET /api/v1/me` returns safe session user only (role/status/emailVerified etc.). Topbar profile dropdown/sign-out dialog exist as shell interactions.
