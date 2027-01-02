# Frontend 14 — Passenger My Bookings & Ticket

**Status:** Demo UI implemented at `/dashboard/passengers/bookings` with labelled sample data (`lib/passenger-data.ts`, `components/Dashboards/Passenger/BookingsManager.tsx`). No booking/ticket APIs, payment gateway, PDF download, or real cancellation exist; all mutations stay in browser tab state.

**Figma:** `my_bookings_world_railway`, `view_ticket_world_railway`, `booking_confirmation_email_world_railway`, `journey_reminder_email_world_railway`.

## Built (demo)
- **Booking wallet:** tabs All / Upcoming Trips / Pending Payment / Booking History / Cancelled with counts + search by PNR, train, route, class, seats; empty state resets filters.
- **Ticket pass dialog:** digital pass layout with QR placeholder (not scannable/valid), coach/seats, immutable passenger snapshot, fare breakdown, issued/payment labels. Pending and cancelled bookings show a no-ticket notice instead of a pass.
- **Demo-only actions:** "Complete payment" shows gateway-not-connected toast; "Request cancellation" confirms then marks the booking cancelled locally with no refund; "Download ticket" shows PDF-download-not-connected toast.
- **Overview link:** `/dashboard/passengers` shows the next journey card, recent bookings and quick links into this page.

**Still target (not built)**
- Seat selection, booking checkout, real reservation/hold, payment flow, ticket issuance/email delivery, server-side cancellation/refund policy, saved bookings, print/PDF.
- Planned data: `bookings`, `tickets`; schedule/train/station display refs.

**Rules**
- Owner-only: never render another user's booking/ticket; API must enforce ownership independently.
- Never show ticket as issued before booking is confirmed; current demo pass is clearly labelled sample and not valid for travel.
- Never imply real email delivery or payment success; pending payment never displays a confirmed ticket.
