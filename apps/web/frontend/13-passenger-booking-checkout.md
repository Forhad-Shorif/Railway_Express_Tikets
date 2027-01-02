# Frontend 13 — Passenger Booking & Checkout Flow

**Status:** Pilot checkout implemented without an online payment gateway. `/booking/[scheduleId]` is auth-gated for passenger accounts, server-loads schedule availability, and redirects unauthenticated users to `/sign-in?callbackUrl=...` with the full booking URL/query preserved. `BookingCheckout` handles class choice, 1–8 passenger validation, server availability/fare refresh, idempotency key, conflict retry and `POST /api/v1/bookings`. `/booking/confirmation/[bookingId]` loads the owned server booking/ticket and explicitly states no payment was collected (`paymentStatus: NOT_REQUIRED`). No seat map, segment reuse, hold expiry or payment gateway; seat references are auto-assigned.

**Figma:** `select_seats_world_railway`, `booking_passengers_world_railway`, `edit_passenger_dialog_shadcn_world_railway`, `payment_status_world_railway`.

**Built flow**
Search → train/class → checkout (`/booking/[scheduleId]`) → passenger details → server fare review → confirm booking (no payment collected) → confirmation page (`/booking/confirmation/[bookingId]`).

**Data/actions**
- Read `schedules`/`seatInventories` availability through the API; fares and totals are server-calculated.
- Create booking via API; it returns `CONFIRMED` with issued ticket and `paymentStatus: NOT_REQUIRED`.
- Ticket and booking references appear only after API confirmation; no saved-passenger integration yet.

**Guardrails**
- Server is authoritative for fare, seat availability, booking code, status, ticket number. Client never sets amount/status/payment success.
- No online payment is collected; UI explicitly labels payment gateway as not connected.
- Preserve search and booking query state across sign-in via safe `callbackUrl`; idempotency key makes retries safe; `409` refreshes availability and renews the key.
- Inline passenger validation, retry-safe submit, loading/error states and responsive stacked layout.

**Backend:** Catalog/booking endpoints + collections live (Backend 05/06); payment gateway deferred.
