# Frontend 09 — Operator Booking & Passenger Management

> **Implementation status:** Not implemented yet. No operator booking/passenger pages or APIs exist; only `/dashboard/operators` shell/guard/placeholder.



## Stitch references
`operator_booking_management_world_railway`, `operator_passenger_management_world_railway`.

## Data
`bookings`, schedule/train references and passenger snapshots. Return only minimum operational personal data.

## Actions
Search/filter/paginate bookings; inspect booking detail; view passenger manifest fields needed for operations; filter by schedule/date/status. Any booking state mutation must be a separately authorized API action with reason and audit event.

## UX
Keep booking code prominent, status chips consistent, detail panel readable on mobile and tables transform into cards on narrow screens. Mask sensitive identifiers and never expose another operator's data.
