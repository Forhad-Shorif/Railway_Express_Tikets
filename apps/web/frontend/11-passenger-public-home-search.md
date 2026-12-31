# Frontend 11 — Passenger Public Home & Train Search

## Stitch references
`home_page_world_railway`, `search_trains_world_railway`, `all_trains_world_railway`, `travel_planner_world_railway`.

## Routes
`/`, `/trains`, `/trains/search` and any existing route convention. Preserve search state in query params so sign-in can return the passenger to the selected journey.

## Search inputs
From station, to station, journey date, passenger count, optional coach type and optional district/division discovery filter. Station choices come from real station records, not generated district names.

## Actions
Search direct trains; sort by departure, duration or fare; open schedule detail; change filters; start booking. Empty results should suggest adjusting date/stations, not fabricate connections.

## Data
Public `districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`.

## Design
Match Stitch home/search screens, including responsive hero/search panel, station selectors, date controls, result cards and compact mobile filter interaction. Keep the mobile booking path primary.

## Current implementation status
**Home page partly implemented; search flow not wired.**
- Live at `/` (`app/(home)/page.tsx` inside `(home)/layout.tsx` with Navbar/Footer): `HeroBanner`, `SearchForm` (UI/form validation stub), `PopularDestinations`, `PopularRoutes`, `HowBooking`, `HeritageSection`.
- Navbar links to `/schedules` and `/dashboard/passengers/bookings` do not have pages yet; search submission has no real API call/results page.
- Not implemented yet: `/trains`, `/trains/search`, station/date data from API, result cards/sort/filter, empty/error/loading states, public district/station/train/schedule/inventory APIs (backend has no such endpoints). Do not fabricate station/route data. See Frontend 26 for architecture/security rules and Frontend 27 for dashboard features.
