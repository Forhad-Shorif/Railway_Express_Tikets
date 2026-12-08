# 05 — Database Implementation Order

| Step | Module/collections | Depends on | Exit checks |
|---|---|---|---|
| 1 | Mongo connection, Mongoose config, shared schema conventions | A1 | config validation, connection tests |
| 2 | Better Auth adapter schema inspection + role extension | step 1 | signup USER-only, session tests |
| 3 | `userProfiles`, `accountSecurityEvents` | step 2 | owner checks, safe security events |
| 4 | `districts`, `stations` | step 1 | unique station code, valid references |
| 5 | `trains`, `trainCoaches`, `coachSeats` | steps 4 | capacity/layout integrity |
| 6 | `routes` with ordered stops | steps 4–5 | stop order/direction tests |
| 7 | `schedules`, `scheduleCoachInventories` | steps 5–6 | train-route-coach compatibility |
| 8 | `passengerProfiles` | step 3 | owner-scoped saved profiles |
| 9 | `bookings` snapshots, `seatClaims`, `seatAllocations` | steps 7–8 | segment conflict/concurrency tests |
| 10 | `payments`, `refunds`, `tickets` | step 9 | server verification, ticket-after-confirmation |
| 11 | `wishlistItems`, `savedSearches`, `savedBookingRefs`, `travelPlans` | steps 3–7,9 | owner isolation |
| 12 | `notifications`, `notificationJobs` | steps 9–10 | dedupe, retry, cancellation/reschedule |
| 13 | `supportTickets`, `conversations`, `messages`, `reviews` | steps 3,9 | participant/scope tests |
| 14 | `auditLogs`, reports/read models | all relevant modules | immutable audit and report permission |

## Migration discipline
- Keep migrations/versioned index scripts under `apps/api/src/db/migrations` (or documented equivalent).
- Inspect existing collections and data before changing indexes.
- Backfill/normalize in batches; do not drop old fields/collections until verified and explicitly approved.
- Run index creation in staging first; unique-index failures require data reconciliation, not disabling the index.
- Seed only clearly labeled DEMO data. Never import unverified official railway data.
- Keep schema changes backward-compatible across deployment window where possible.

## Per-step completion report
Changed files, migration/index commands, tests and results, known limitations, data migration/backfill notes and next step. Never mark a module complete based only on schema compilation.
