# 04 — Wishlist, Saved Search & Travel Planner

## Concepts (not interchangeable)
- Wishlist: reusable favorites such as trains, routes or stations; no date-specific booking promise.
- Saved Search: stored search criteria (origin, destination, date, class, passenger count) that can be rerun; it does not reserve seats.
- Saved Booking: user-designated saved reference to an existing booking; it does not create another booking or ticket.
- Confirmed Booking: authoritative booking record after server confirmation/payment rules; only this owns allocations/ticket issuance.
- Travel Plan: user-organized itinerary/reminder record; it is not proof of a ticket.

## Data and APIs
Use `wishlistItems` (userId, targetType, targetId, label?, createdAt), `savedSearches` (userId, fromStationId, toStationId, journeyDate, coachClass?, passengerCount, createdAt), `savedBookingRefs` (userId, bookingId, createdAt) only if pinning is required, and `travelPlans` (userId, title, bookingId? optional, journey snapshot, reminder preferences, status). Unique user+target and owner-scoped indexes prevent duplicate favorites.
APIs: CRUD `/api/v1/wishlist`, `/api/v1/saved-searches`, `/api/v1/travel-plans`; `POST /api/v1/saved-searches/:id/repeat`. Repeated search revalidates station/date and live availability.

## UI
Wishlist tabs: trains/routes/stations; saved search list with repeat action; travel planner timeline with departure/arrival and linked confirmed booking when present. Clearly label unbooked plans and never imply a seat is reserved.

## Security and workflow
All records are private to owner. Delete/archive is idempotent. Booking cancellation updates linked plan display but does not delete user planning history. Expired journey dates may be archived, not silently converted to confirmed bookings.
