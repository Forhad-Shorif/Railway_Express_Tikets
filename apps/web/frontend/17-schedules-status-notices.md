# Frontend 17 — Train Schedules, Status & Service Notices

**Status:** Public UI implemented with clearly labelled static demo data (`lib/public-data.ts`). Seeded catalog/search/availability APIs are live for home/search/booking, but these pages are not wired to them and there is no live train-status GPS feed or notice API.

- `/schedules`: corridor + departure-window filters, expandable stops, class/fare chips, responsive cards, empty state.
- `/train-status`: explicitly labelled demo telemetry (no live feed); train selector, status filter, progress/stops/consist preview.
- `/notices`: category filter (cancelled / schedule offset / normal) with sample advisories and refund/timetable links.
- Navbar and Footer links to these pages now resolve; data is demo-only.

**Figma:** `train_schedules_world_railway`, `live_train_status_world_railway`, `service_notices_alerts_world_railway`, `warning_state_world_railway`.

**Next**
- Replace sample data with catalog/schedules APIs when wired; notices only after a notice model/API is approved.
- Rules: never claim live GPS/status from demo data; keep labels explicit until a verified source exists.
