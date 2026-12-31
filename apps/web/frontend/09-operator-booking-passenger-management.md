# Frontend 09 — Operator Booking & Passenger Management

**Status:** Not implemented. No operator booking/passenger pages or APIs exist; `/dashboard/operators` shell placeholder only.

**Figma:** `operator_booking_management_world_railway`, `operator_passenger_management_world_railway`.

**Target**
- Search/filter/paginate bookings; detail view; passenger manifest with only operationally needed fields.
- Filter by schedule/date/status; any booking state change is a separately authorized API action with reason + audit.

**Data:** `bookings`, schedule/train refs, passenger snapshots; minimum necessary PII.

**Rules**
- Booking code prominent; consistent status chips; tables become readable cards on narrow screens; mask sensitive identifiers.
- Operator sees only assigned/scoped resources; never expose another operator's data.
