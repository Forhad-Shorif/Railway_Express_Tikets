# Frontend 14 — Passenger My Bookings & Ticket

**Status:** Not implemented. No `/dashboard/passengers/bookings` or ticket pages/APIs exist; the sidebar/navbar link currently 404s. Only `/api/v1/me` is live on backend.

**Figma:** `my_bookings_world_railway`, `view_ticket_world_railway`, `booking_confirmation_email_world_railway`, `journey_reminder_email_world_railway`.

**Target**
- List own bookings; filter by status/date; booking detail; ticket view; print/download only if supported; cancel only when backend policy allows.
- Booking code + journey details scannable; mobile ticket fits narrow screens; explicit expired/cancelled/failed/not-found states.

**Data:** `bookings`, `tickets`; schedule/train/station display refs. Email templates are design references only until notification/email delivery is implemented.

**Rules**
- Owner-only: never render another user's booking/ticket; API must enforce ownership independently.
- Never show ticket as issued before booking is confirmed; never imply real email delivery until configured.
