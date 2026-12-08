# 02 — Collection Relationships & ER Diagram

```mermaid
erDiagram
  AUTH_USER ||--o| USER_PROFILE : has
  AUTH_USER ||--o{ PASSENGER_PROFILE : saves
  AUTH_USER ||--o{ BOOKING : creates
  AUTH_USER ||--o{ WISHLIST_ITEM : owns
  AUTH_USER ||--o{ SAVED_SEARCH : owns
  AUTH_USER ||--o{ TRAVEL_PLAN : owns
  AUTH_USER ||--o{ NOTIFICATION : receives
  AUTH_USER ||--o{ SUPPORT_TICKET : opens
  AUTH_USER ||--o{ AUDIT_LOG : acts
  TRAIN ||--o{ TRAIN_COACH : contains
  TRAIN_COACH ||--o{ COACH_SEAT : defines
  STATION ||--o{ ROUTE_STOP : appears_in
  ROUTE ||--|{ ROUTE_STOP : ordered_stops
  TRAIN ||--o{ SCHEDULE : operates
  ROUTE ||--o{ SCHEDULE : scheduled_on
  SCHEDULE ||--o{ SCHEDULE_COACH_INVENTORY : assigns
  TRAIN_COACH ||--o{ SCHEDULE_COACH_INVENTORY : assigned
  SCHEDULE ||--o{ BOOKING : booked_for
  BOOKING ||--|{ BOOKING_PASSENGER : snapshots
  BOOKING ||--o{ SEAT_ALLOCATION : allocates
  COACH_SEAT ||--o{ SEAT_ALLOCATION : seat
  SCHEDULE ||--o{ SEAT_ALLOCATION : schedule
  BOOKING ||--o{ PAYMENT : paid_by
  PAYMENT ||--o{ REFUND : may_refund
  BOOKING ||--o| TICKET : issues
  CONVERSATION ||--o{ MESSAGE : contains
  SUPPORT_TICKET ||--o{ CONVERSATION : linked
```

## Relationship notes
- `AUTH_USER` is the Better Auth-managed user model; app references must use the actual ID type produced by the configured adapter.
- `BOOKING_PASSENGER` is an embedded snapshot in `bookings.passengers[]`, not a separately mutable passenger record. Optional `passengerProfiles` are convenience templates only.
- Route stops are embedded ordered subdocuments referencing `stations`; `stopOrder` is unique within route and strictly increasing.
- Schedule references one train and route; assigned coach IDs must belong to that train.
- `seatAllocations` reference booking, schedule, coach and seat; the coach seat must belong to coach and coach must be assigned to schedule.
- `seatClaims` are a concurrency-control helper unique per schedule/coach/seat; not a booking or allocation substitute.
- Payments and refunds are append-oriented financial records. Do not overwrite payment history when refunding.
- Reports can use `supportTickets` with a `category/type`; do not maintain a second complaint database without a separate lifecycle requirement.

## Required path checks
`User → Booking → Passenger snapshot → Seat Allocation → Coach → Train → Schedule → Route → Station` is traversable through booking.scheduleId, allocation.coachId, trainCoach.trainId, schedule.routeId and route.stops[].stationId. The allocation itself also carries scheduleId to avoid ambiguous joins.

`Booking → Payment → Refund` is traversable through payment.bookingId and refund.paymentId/bookingId. A booking can have multiple payment attempts and multiple partial refund records according to policy.

## Delete/archive behavior
Use archive/status flags for stations, trains, coaches, routes and schedules when referenced. Never cascade-delete booking snapshots, allocations, payment/refund history, tickets, support records or audit logs. Hard delete is reserved for unreferenced test/demo records under explicit admin tooling.
