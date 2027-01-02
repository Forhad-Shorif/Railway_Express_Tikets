# Backend 07 — Zod Validation Contracts

**Status:** Partial. Zod `^4.6.7` and shared `utils/validation.ts` exist; strict schemas for admin master data (districts/stations/trains), public catalog/search/availability (`modules/catalog/catalog.schema.ts`) and passenger bookings (`modules/bookings/booking.schema.ts`) are live. Other schema inventory items are planned.

## Architecture (current for master data, repeat for other domains)
- Schemas live in `modules/<domain>/*.schema.ts`; export `z.infer` input types.
- Validate `params`, `query` and `body` before service via `parseInput(schema, input)`; trim/normalize text, enforce lengths/enums, reject unknown fields (`z.strictObject`).
- Parse ObjectIds explicitly (24-char hex validation, then `new Types.ObjectId`); never pass raw strings into DB filters.
- Never trust client `userId`, role, amount, status, timestamps, ticket number, `createdBy` or audit actor.
- Validation failure throws `AppError(400)` with `<field>: <message>` (actual error envelope still has only `error.message`; `code`/`details` pending).

## Schema inventory (target)
| Schema | Main validation |
|---|---|
| `stationSearchQuerySchema` | query, districtId, page, limit |
| `trainSearchQuerySchema` | fromStationId, toStationId, date, passengers, coachType |
| `createTrainSchema` | trainNumber, bilingual names, trainType, coachTypes |
| `createRouteSchema` | trainId, min 2 stops, stationId, unique increasing sequence, times/dayOffset |
| `createScheduleSchema` | trainId, routeId, serviceDate, departure/arrival, fares |
| `updateScheduleStatusSchema` | allowed status + optional reason |
| `inventoryUpdateSchema` | non-negative integer capacity/fare + expected version |
| `createBookingSchema` | scheduleId, segment, passengers array, coachType, idempotency key |
| `profileUpdateSchema` | allowlisted editable fields |
| `roleUpdateSchema` | approved role transitions + reason |
| `paginationSchema` | bounded page/limit, allowlisted sort |
| `supportTicketSchema` | only if support module approved |

## Cross-field rules
- From/to stations differ; journey date not in past (`Asia/Dhaka` semantics).
- Passenger count matches array length (1–8 policy).
- Route stop sequence unique/increasing; both stations in forward order; departure precedes arrival with day offsets.
- Inventory never below reserved/confirmed allocations.
- Client fare ignored; role cannot be elevated from public signup.

## Error contract (planned)
`{ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid request", details: [...] } }`

## Current implementation
- `utils/validation.ts`: `parseInput(schema, input)` uses `safeParse`; returns normalized data or throws `AppError(400)` with first issue path/message.
- `modules/master-data/master-data.schema.ts`: strict create/update/list/id schemas for districts, stations and trains; trims text, uppercases codes, dedupes `coachTypes`, rejects unknown fields, requires non-empty PATCH body, bounds `page`/`limit` (max 50).
- `config/env.ts`: required keys non-empty; secret ≥ 32 chars; exact `http(s)` origins (no wildcard/path/query/hash, trailing slash normalized); numeric port fallback.
- `auth.route.ts`: checks email/password non-empty strings; trims/lowercases email; generic `401` for invalid/suspended; malformed JSON `400` and oversized body `413` via error handler.
- Actual error envelope: `{ success: false, error: { message } }` — no `code`/`details`; duplicate unique key → `409`; no automated validation tests yet.
