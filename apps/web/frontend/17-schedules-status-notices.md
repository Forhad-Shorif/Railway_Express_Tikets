# Frontend 17 — Train Schedules, Status & Service Notices

**Status:** Public UI implemented with clearly labelled static demo data (`lib/public-data.ts`); backend schedule/status/notice APIs are still pending.

- `/schedules`: corridor + departure-window filters, expandable stops, class/fare chips, responsive cards, empty state.
- `/train-status`: explicitly labelled demo telemetry (no live feed); train selector, status filter, progress/stops/consist preview.
- `/notices`: category filter (cancelled / schedule offset / normal) with sample advisories and refund/timetable links.
- Navbar and Footer links to these pages now resolve; data is demo-only.

**Figma:** `train_schedules_world_railway`, `live_train_status_world_railway`, `service_notices_alerts_world_railway`, `warning_state_world_railway`.

**Next**
- Replace sample data with `schedules`, `trains`, `routes`, `stations` APIs when available; notices only after a notice model/API is approved.
- Rules: never claim live GPS/status from demo data; keep labels explicit until a verified source exists.
