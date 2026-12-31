# Frontend 10 — Operator Support & Operational Notices

> **Implementation status:** Not implemented yet. No operator support/service-notice/warning pages or APIs exist; only `/dashboard/operators` shell/guard/placeholder. See Frontend 27 §6 for support/notification target scope.



## Stitch references
`operator_support_world_railway`, `service_notices_alerts_world_railway`, `warning_state_world_railway`.

## Scope
Support tickets and service notices are optional modules; do not assume their collections or APIs exist. If implemented, use `supportTickets` and a separately approved notice model/API.

## Actions
View assigned support requests, update permitted status, add response and view service advisories. Every staff response is attributable to the signed-in operator.

## UX
Separate customer-reported issue from operational advisory. Use clear severity, timestamps, status and empty/error states. Do not label manually entered notices as live system alerts.
