# Frontend 11 — Passenger Public Home & Train Search

**Status:** Home page live at `/`; search flow not wired.
- `app/(home)/page.tsx` inside `(home)/layout.tsx` (Navbar/Footer) renders `HeroBanner`, `SearchForm` (UI + form validation stub), `PopularDestinations`, `PopularRoutes`, `HowBooking`, `HeritageSection`.
- Search submission makes no API call and has no results page. Navbar links to `/schedules` and `/dashboard/passengers/bookings` currently hit missing pages.
- Not built: `/trains`, `/trains/search`, station/date data from API, results/sort/filter, empty/error/loading states. Backend has no district/station/search APIs yet. Never fabricate station/route data.

**Figma:** `home_page_world_railway`, `home_hero_dhaka_terminal`, `padma_bridge_hero_visual_world_railway`, `route_visual_chattogram_coast`, `route_visual_khulna_rail_bridge`, `route_visual_sylhet_tea_valley`, `welcome_splash_1s_entry_world_railway`, `search_trains_world_railway`, `all_trains_world_railway`, `travel_planner_world_railway`.

**Target**
- Search inputs: from station, to station, journey date, passenger count, optional coach class/district filter; station options come from real station records.
- Preserve search state in query params so sign-in can return to the selected journey; search direct trains only in MVP.
- Actions: sort by departure/duration/fare, open schedule detail, change filters, start booking. Empty results suggest changing date/stations; never invent connections.
- Data: public `districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`.

**UX:** match Figma responsive hero/search panel, station selectors, date controls, compact mobile filters and result cards; mobile booking path is primary.
