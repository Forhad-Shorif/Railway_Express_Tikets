# 03 — Railway Data Management Module

## Collections and ownership
- `stations`: unique `stationCode`, `nameBn`, `nameEn`, `division`, `districtId` or validated district metadata, `isActive`, timestamps.
- `trains`: unique `trainNumber`, `nameBn`, `nameEn`, `trainType`, `status`, `description`, `isActive`, timestamps.
- `trainCoaches`: `trainId`, `coachCode`, `coachClass`, `coachLabel`, `seatCapacity`, configuration reference/metadata, `isActive`; unique coach code within train.
- `coachSeats`: `coachId`, `seatNumber`, `row`, `column`, optional `seatType`, `isActive`; unique seat number per coach and unique row/column where appropriate.
- `routes`: optional train association only if route is train-specific; `routeName`, `originStationId`, `destinationStationId`, ordered `stops[]` with `stationId`, `stopOrder`, arrival/departure local time and `dayOffset`.
- `schedules`: `trainId`, `routeId`, `journeyDate/serviceDate`, `departureAt`, `arrivalAt`, `assignedCoachIds[]`, status, creator/updater and timestamps. Schedule-specific coach inventory must not be confused with coach master capacity.

## Forms
Station: station code, Bengali/English names, division, district, active status.
Train: number, bilingual names, type, status, description.
Coach: train, code, class, label, capacity, configuration, active.
Seat layout: seat number, row, column, optional type, active.
Route: name, origin, destination, intermediate stations, strict stop order, arrival/departure time and day offset.
Schedule: train, route, journey date, departure/arrival datetime, assigned coaches, status.

## Validation
- Station code unique/normalized; station must be active for new routes.
- Train number unique; only supported train type/status enum.
- Coach belongs to one train; coach capacity must equal active configured seats unless an explicitly documented exception exists.
- Seat numbers unique within coach; row/column positive; no duplicate layout coordinate.
- Route origin/destination must match first/last ordered stops; stopOrder strictly increases and is unique; no invalid duplicate stop unless explicitly supported; time/dayOffset chronology must be valid.
- Schedule train and route compatible; dates valid; departure precedes arrival; assigned coaches belong to train and are active.
- Editing master capacity must never silently invalidate existing schedule allocations.

## APIs
Admin station CRUD: `/api/v1/admin/stations` and `/:id`; train/coach/seat/route/schedule management under `/api/v1/admin/*` with scoped operator equivalents under `/api/v1/operator/*`. Existing `/api/v1/operator/trains`, `/routes`, `/schedules` are retained. Use POST/GET/PATCH/DELETE or archive/status transitions; destructive deletion is blocked when referenced by schedules/bookings.

## Dashboard workflow
Admin creates stations → trains → coach definitions → seat layout → routes/stops → dated schedules/assigned coaches. Operators perform only assigned operational actions. Use multi-step forms, station autocomplete by ID, nested stop editor with drag/reorder plus explicit sequence numbers, validation preview and confirmation. All staff mutations are audited.
