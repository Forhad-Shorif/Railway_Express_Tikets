# Frontend 13 — Passenger Booking & Checkout Flow

## Stitch references
`select_seats_world_railway`, `booking_passengers_world_railway`, `edit_passenger_dialog_shadcn_world_railway`, `payment_status_world_railway`.

## Flow
Search → choose train/class → choose seat if supported by backend model → passenger details → fare review → server booking creation/reservation → mock/manual payment step → confirmation → ticket.

## Data and actions
- `schedules` and `seatInventories` for availability.
- `bookings` for server-created reservation and status.
- `tickets` only after confirmed booking.
- Optional saved passenger collection only if approved.

## Guardrails
Server is authoritative for fare, seat availability, booking code, status and ticket. Never show payment as successful until API confirms. Clearly label MVP mock/manual payment. Preserve search state after auth redirect.

## UX
Show step progress, remaining hold time only if server provides expiry, clear fare breakdown, inline passenger validation, retry-safe submit and conflict recovery.

## Current implementation status
**Not implemented yet.** No booking/seat selection/payment-status/confirmation pages or API integration exist; backend booking endpoints/collections are also pending (see Backend 05/06/12). Current auth guard + `/dashboard/passengers` placeholder are the only passenger-dashboard pieces live. Home search form is not wired to results.
