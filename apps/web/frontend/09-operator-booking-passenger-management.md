# Frontend 09 — Operator Booking & Passenger Management

**Status:** Demo implementations at `/dashboard/operators/bookings` and `/dashboard/operators/passengers` (`BookingsManager.tsx`, `PassengersManager.tsx`). Bookings: tabs/search/local pagination, detail panel, edit dialog with reason requirement, local approve-release action, and permissioned payment-verification sample list. Passengers: manifest selector, coach filter/search, masked IDs/phones, and local boarded toggle. No APIs, audit persistence, or refunds.

**Figma:** `operator_booking_management_world_railway`, `operator_passenger_management_world_railway`.

**Target**
- Search/filter/paginate bookings; detail view; passenger manifest with only operationally needed fields.
- Filter by schedule/date/status; any booking state change is a separately authorized API action with reason + audit.

**Data:** `bookings`, schedule/train refs, passenger snapshots; minimum necessary PII.

**Rules**
- Booking code prominent; consistent status chips; tables become readable cards on narrow screens; mask sensitive identifiers.
- Operator sees only assigned/scoped resources; never expose another operator's data.
