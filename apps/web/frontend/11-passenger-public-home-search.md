# Frontend 11 — Passenger Public Home & Train Search

**Status:** Home page and direct train search are live against the seeded pilot catalog API (not official Bangladesh Railway data).
- `app/(home)/page.tsx` inside `(home)/layout.tsx` server-fetches `GET /api/v1/public/catalog` and renders `HeroBanner`, `SearchForm` (real stations/classes/popular routes), `PopularDestinations`, `PopularRoutes`, `HowBooking`, `HeritageSection`.
- Search submits to `/search?fromStationId=&toStationId=&date=&passengers=&coachType=`, preserving state in the URL. `/search` server-renders direct results from `GET /api/v1/trains/search` with sorting, server-calculated fares/availability, error/empty states, and `Book` links to `/booking/[scheduleId]?...`.
- `/schedules`, `/train-status`, `/notices`, `/refunds`, `/support`, `/privacy`, `/securtiy` (+ `/security` alias), `/terms`, `/routes` (`?to=` filter), `/trains` remain labelled static demo pages (`lib/public-data.ts`). `/trains/search` is not built; only direct seeded routes are shown, never invented connections.

**Figma:** `home_page_world_railway`, `home_hero_dhaka_terminal`, `padma_bridge_hero_visual_world_railway`, `route_visual_chattogram_coast`, `route_visual_khulna_rail_bridge`, `route_visual_sylhet_tea_valley`, `welcome_splash_1s_entry_world_railway`, `search_trains_world_railway`, `all_trains_world_railway`, `travel_planner_world_railway`.

**Target**
- Search inputs: from station, to station, journey date, passenger count, optional coach class/district filter; station options come from real station records.
- Preserve search state in query params so sign-in can return to the selected journey; search direct trains only in MVP.
- Actions: sort by departure/duration/fare, open schedule detail, change filters, start booking. Empty results suggest changing date/stations; never invent connections.
- Data: public `districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`.

**UX:** match Figma responsive hero/search panel, station selectors, date controls, compact mobile filters and result cards; mobile booking path is primary.
