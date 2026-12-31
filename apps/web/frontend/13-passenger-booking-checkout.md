# Frontend 13 — Passenger Booking & Checkout Flow

**Status:** Not implemented. No seat selection, booking, payment-status or confirmation pages/APIs exist; home search is not wired. Current passenger pieces are auth guard + `/dashboard/passengers` placeholder.

**Figma:** `select_seats_world_railway`, `booking_passengers_world_railway`, `edit_passenger_dialog_shadcn_world_railway`, `payment_status_world_railway`.

**Target flow**
Search → train/class → seat selection if backend supports it → passenger details → fare review → server booking/reservation → mock/manual payment step → confirmation → ticket.

**Data/actions**
- Read `schedules`, `seatInventories` for segment-aware availability.
- Create server booking/reservation; show ticket only after confirmed booking.
- Optional saved passenger collection only if approved.

**Guardrails**
- Server is authoritative for fare, seat availability, booking code, status, ticket number. Client never sets amount/status/payment success; show success only after API confirms.
- Clearly label MVP mock/manual payment. Preserve selected journey/search state across auth redirect; use idempotency key for booking submit.
- Show step progress, hold expiry only when server provides it, clear fare breakdown, inline passenger validation, retry-safe submit and conflict recovery.

**Backend:** Booking/seat/payment endpoints + collections pending (Backend 05/06/12).
