# Frontend 17 — Train Schedules, Status & Service Notices

**Status:** Not implemented. No `/schedules` page or schedules/status/notices UI exists (Navbar link 404s); backend schedule/notice APIs/models are pending.

**Figma:** `train_schedules_world_railway`, `live_train_status_world_railway`, `service_notices_alerts_world_railway`, `warning_state_world_railway`.

**Target**
- Schedule list/detail filtered by date/train/station; show staff-entered delay/cancellation only when a source is identified.
- Data: `schedules`, `trains`, `routes`, `stations`; optional notices only after approval.

**Rules**
- Live train GPS/status requires verified integration; otherwise label demo/unavailable or omit it. Never claim live status from manually guessed data.
- No live/status claims until the backend module and verified source exist.
