# Frontend 14 — Passenger My Bookings & Ticket

**Status:** Live passenger booking wallet implemented at `/dashboard/passengers/bookings` (`components/Dashboards/Passenger/BookingsManager.tsx`) using `GET /api/v1/bookings` and `POST /api/v1/bookings/:id/cancel`. No payment gateway, PDF/email delivery, refund flow, or scannable pass exists.

**Figma:** `my_bookings_world_railway`, `view_ticket_world_railway`, `booking_confirmation_email_world_railway`, `journey_reminder_email_world_railway`.

## Built (live pilot)
- **Booking wallet:** live owned bookings with tabs All / Upcoming / Cancelled / History counts, search by booking ref, train, route, class, seats, ticket number or passenger; loading, empty, auth-required, error and no-match states; refresh button.
- **Ticket dialog:** real booking/ticket snapshot with booking ref, ticket number, journey, class, auto-assigned seat references, passenger details, fare and `NOT_REQUIRED` / no payment collected label; ticket stub is text-only (not a scannable boarding pass). Cancelled/pending records show an honest notice instead of an active pass.
- **Cancel booking:** confirmation dialog calls the server cancel endpoint, releases inventory once and updates the card to `CANCELLED`; duplicate cancellation is handled idempotently by the API.
- **Overview link:** `/dashboard/passengers` links to live bookings; its journey/payment cards remain labelled sample records.

**Still target (not built)**
- Online payment gateway, ticket PDF/print, email/SMS delivery, refunds, saved bookings.
- Seat map/segment reuse, saved-passenger integration, real-time schedule changes.

**Rules**
- Owner-only: API enforces ownership; never render another user's booking/ticket.
- Never show a ticket as issued before confirmation; current ticket is a pilot record and not valid for boarding.
- Never imply payment success or email delivery; MVP bookings record `paymentStatus: NOT_REQUIRED` with no money collected.
