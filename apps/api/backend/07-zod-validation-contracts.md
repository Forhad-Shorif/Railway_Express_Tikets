# Backend 07 — Zod Validation Contracts

## Validation architecture
- Keep schemas in `modules/<domain>/*.schema.ts`; export inferred input types with `z.infer`.
- Validate `params`, `query` and `body` before controller/service execution.
- Normalize and trim user text; enforce lengths and enums; reject unknown fields where safe.
- Parse MongoDB ObjectIds explicitly; never pass arbitrary strings into database filters.
- Never trust client values for `userId`, role, amount, status, timestamps, ticket number, `createdBy` or audit actor.
- Return one consistent 400 validation envelope with field-level safe messages.

## Schema inventory
| Schema | Main validation |
|---|---|
| `stationSearchQuerySchema` | query, districtId, page, limit |
| `trainSearchQuerySchema` | fromStationId, toStationId, date, passengers, coachType |
| `createTrainSchema` | unique-format trainNumber, bilingual names, trainType, coachTypes |
| `createRouteSchema` | trainId, stops min 2, stationId, unique increasing sequence, time/dayOffset |
| `createScheduleSchema` | trainId, routeId, serviceDate, departure/arrival, fares |
| `updateScheduleStatusSchema` | allowed status + optional reason |
| `inventoryUpdateSchema` | non-negative integer capacity/fare + expected version |
| `createBookingSchema` | scheduleId, segment, passengers array, coachType, idempotency key |
| `profileUpdateSchema` | allowlisted editable profile fields |
| `roleUpdateSchema` | only approved role transitions and reason |
| `paginationSchema` | bounded page/limit, allowlisted sort |
| `supportTicketSchema` | only if support module approved |

## Cross-field rules
- From and to station must differ.
- Journey date cannot be in the past (use Asia/Dhaka business-date semantics consistently).
- Passenger count must match passenger array length.
- Route stop sequences must be unique and increasing.
- Route must contain both selected stations in forward order.
- Departure must precede arrival when day offsets are considered.
- Inventory cannot become less than already reserved/confirmed allocation.
- Client fare is ignored; server computes the authoritative amount.
- Role cannot be elevated by public signup.

## Error contract
`{ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid request", details: [...] } }`

Do not return stack traces, database internals or secret values. Add unit tests for valid, invalid and boundary payloads.

## Current implementation status
**Not implemented yet (Zod not installed).** Current validation is manual and minimal:
- `config/env.ts`: required keys non-empty; `BETTER_AUTH_SECRET` ≥ 32 chars; `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_BASE_URL` must be exact `http(s)` origins (wildcard/path/query/hash rejected, trailing slash normalized); `PORT`/SMTP port numeric fallback.
- `modules/authentication/auth.route.ts`: checks `email` and `password` are non-empty strings; trims/lowercases email for lookup; generic `401` for invalid/suspended; malformed/oversized JSON handled centrally in `middleware/error-handler.ts` (`400 Invalid JSON body`, `413 Request body too large`).
- `GET /api/v1/me` has no user input.
- Actual error envelope is `{ success: false, error: { message } }` — `code` and `details` fields are still pending. No `*.schema.ts` files, no validate-request middleware, no validation tests yet.
