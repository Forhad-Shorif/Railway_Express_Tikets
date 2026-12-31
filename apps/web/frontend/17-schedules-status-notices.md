# Frontend 17 — Train Schedules, Status & Service Notices

## Stitch references
`train_schedules_world_railway`, `live_train_status_world_railway`, `service_notices_alerts_world_railway`, `warning_state_world_railway`.

## Scope boundary
Schedule listing is supported by the baseline architecture. Live train tracking/status and service notices require verified data source or approved staff-maintained module; otherwise show a clearly labelled demo/unavailable state or omit the feature.

## Data
`schedules`, `trains`, `routes`, `stations`; optional notices collection only after approval.

## Actions
Filter schedule by date/train/station; view schedule details; display staff-entered delay/cancellation state only when source is identified. Never claim GPS/live status without integration.

## Current implementation status
**Not implemented yet.** No `/schedules` page or schedules/status/notices UI exists (Navbar links to `/schedules`, currently 404); backend schedule/notice APIs/data models are also pending. Do not show live/status claims until verified data/module exists.
