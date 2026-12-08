# 04 — Train Search & Segment-Based Seat Availability

## Search form
`fromStationId`, `toStationId`, journey `date`, `passengerCount` (1–8), optional `coachClass`, optional `directOnly` (MVP direct routes only; no fabricated connections). Origin and destination must differ; journey date cannot be in the past in Asia/Dhaka business context.

## Matching
A schedule is eligible only if both station IDs occur in its route and `fromStopOrder < toStopOrder`, schedule date matches and status is bookable. Direct-only is the initial supported mode. Return departure/arrival at the selected stops, duration, train number/names, available coach classes, per-coach total/available seats, per-passenger fare and estimated total.

## Segment overlap
Represent each allocation as half-open interval `[fromStopOrder, toStopOrder)`. Two intervals conflict iff `a.fromStopOrder < b.toStopOrder && b.fromStopOrder < a.toStopOrder`. Adjacent journeys A→B and B→C do not overlap; A→C conflicts with both. Only active states `HELD` (not expired) and `CONFIRMED` block a seat. `RELEASED`, `EXPIRED`, `CANCELLED` do not.

## Availability algorithm
For each schedule and assigned coach, enumerate active configured seats. Exclude seats with any unexpired HELD or CONFIRMED allocation whose interval overlaps the requested interval. Return count and available seat identifiers only when product/UI policy permits. Do not derive availability by subtracting booking count from total seats. Use indexed candidate filtering by schedule/coach/seat/status/expiry and perform exact interval check in application/service logic.

## API
`GET /api/v1/trains/search?fromStationId=&toStationId=&date=&passengerCount=&coachClass=&directOnly=` and `GET /api/v1/schedules/:id/availability?fromStationId=&toStationId=`. Search result is advisory. Booking service must revalidate availability in the write transaction before creating holds.

## Performance
Index schedules by service date/status/train; routes by stop station IDs where queryable; allocations by schedule/coach/seat/status/holdExpiresAt and segment endpoints. Limit result windows, project only required fields, batch load route and coach data, cache only non-authoritative master data, never cache a seat count as booking truth. Consider materialized counters only as rebuildable hints, not final authority.

## Tests
Wrong route direction, same station, inactive station, date mismatch, class filter, direct route, no result, exact overlap, adjacent non-overlap, expired hold ignored, confirmed allocation blocks, released allocation frees, concurrent hold race and booking-time recheck.
