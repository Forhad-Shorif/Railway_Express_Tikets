# Frontend 11 — Passenger Public Home & Train Search

**Status:** Home page live at `/` with Figma-style sticky glass Navbar; search flow not wired.
- `app/(home)/page.tsx` inside `(home)/layout.tsx` (Navbar/Footer) renders `HeroBanner`, `SearchForm` (UI + form validation stub), `PopularDestinations`, `PopularRoutes`, `HowBooking`, `HeritageSection`.
- Search submission still makes no API call and has no results page. Home links now resolve to `/schedules`, `/routes` (`?to=` filter), `/trains`, `/train-status`, `/notices`, `/refunds`, `/support`, `/privacy`, `/securtiy`, `/terms`; `/dashboard/passengers/bookings` remains a dashboard placeholder route.
- `/trains` is a read-only demo fleet directory; `/trains/search` is not built. Public pages use clearly labelled static demo data (`lib/public-data.ts`); backend has no district/station/search APIs yet.

**Figma:** `home_page_world_railway`, `home_hero_dhaka_terminal`, `padma_bridge_hero_visual_world_railway`, `route_visual_chattogram_coast`, `route_visual_khulna_rail_bridge`, `route_visual_sylhet_tea_valley`, `welcome_splash_1s_entry_world_railway`, `search_trains_world_railway`, `all_trains_world_railway`, `travel_planner_world_railway`.

**Target**
- Search inputs: from station, to station, journey date, passenger count, optional coach class/district filter; station options come from real station records.
- Preserve search state in query params so sign-in can return to the selected journey; search direct trains only in MVP.
- Actions: sort by departure/duration/fare, open schedule detail, change filters, start booking. Empty results suggest changing date/stations; never invent connections.
- Data: public `districts`, `stations`, `trains`, `routes`, `schedules`, `seatInventories`.

**UX:** match Figma responsive hero/search panel, station selectors, date controls, compact mobile filters and result cards; mobile booking path is primary.
