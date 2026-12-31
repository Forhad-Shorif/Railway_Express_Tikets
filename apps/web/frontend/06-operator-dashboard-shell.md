# Frontend 06 — Operator Dashboard Shell & Navigation

## Stitch references
`operator_dashboard_world_railway` and shared dashboard shell.

## Access and routes
`/dashboard/operator` with protected nested routes. Allow `OPERATOR` and optionally `ADMIN` according to route policy. Operator scope is enforced by API.

## Layout
Match Stitch dashboard visual language: dark surface, cyan accents, compact metric cards, left navigation on desktop and mobile drawer. Use shared layout components with admin shell while keeping role-specific navigation.

## Dashboard data
Operational train count, upcoming schedules, booking summaries and alerts from operator summary API. Show only resources within operator scope. Do not invent real-time status.

## States
Loading skeleton, no assigned trains empty state, error/retry, mutation feedback and accessible navigation.

## Current implementation status
**Shell + guard only, not functionally built.** Actual route is `/dashboard/operators` (plural) with `operators/layout.tsx` calling `requireServerRole("operators")` and shared `DashboardLayout` (sidebar/topbar + `requireServerUser`). Page content is a placeholder; no operator summary/trains/schedules/bookings/passengers/support API calls or nested routes exist. Operator sidebar links point to routes not yet created. Current guard allows only `operators` (admin not implicitly included). See Frontend 27 for target operator features/API scope.
