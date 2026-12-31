# Frontend 14 — Passenger My Bookings & Ticket

## Stitch references
`my_bookings_world_railway`, `view_ticket_world_railway`, `booking_confirmation_email_world_railway`, `journey_reminder_email_world_railway`.

## Data
`bookings`, `tickets`, schedule/train/station display references. Email templates are design references only until notification/email delivery is implemented.

## Actions
List own bookings, filter status/date, view booking detail, open ticket, print/download only if supported, cancel only when backend policy allows. Ticket must not be shown as issued before confirmed booking.

## UX
Booking code and journey details are scannable; mobile ticket layout should fit narrow screens; provide explicit not-found/expired/cancelled states. Never show another user's booking.

## Current implementation status
**Not implemented yet.** No `/dashboard/passengers/bookings` or ticket pages exist (sidebar/navbar link to `/dashboard/passengers/bookings`, which currently 404s). No bookings/tickets API exists; only `/api/v1/me` is live. Ticket/email preview designs remain future references.
