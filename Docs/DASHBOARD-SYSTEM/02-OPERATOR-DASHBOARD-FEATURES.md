# 02 — Operator Dashboard Features

## Feature overview and navigation
Sidebar: Overview, Train Management, Schedule Management, Booking Management, Passenger Management, Support. Topbar: Notifications, Messages, Operator Profile, Account Settings.

## Pages/components
Overview cards: total bookings, today's bookings, upcoming trains, active schedules, available seats and pending tasks. Train Management: train information, coach information, seat configuration and train status. Schedule Management: create/update schedule, route/stop editor, departure/arrival and schedule-change workflow. Booking Management: list/detail/status/cancellation requests. Passenger Management: booking-linked passenger details with minimum necessary data. Availability: coach-wise and route-segment availability. Payment Management: authorized payment verification/transaction details/status only where explicitly granted. Support: authorized user messages, complaints and support requests.

## APIs
Scoped `/api/v1/operator/trains`, `/coaches`, `/routes`, `/schedules`, `/bookings`, `/passengers`, `/availability`, `/payment-verifications`, `/support`. Keep original endpoints and extend them. All mutations are validated, paginated and audited.

## Data
Reuse `trains`, `trainCoaches`, `coachSeats`, `routes`, `schedules`, `seatAllocations`, `bookings`, booking passenger snapshots, payment records, support tickets/conversations, notifications and audit logs. Do not add operator-specific duplicate copies.

## Permissions
OPERATOR can only access assigned trains/routes/schedules and operational booking data. No user role administration, global finance, system settings or global audit-log access by default. Payment verification requires a separate permission and is recorded with actor, evidence/reference and timestamp. Passenger PII is minimized and access logged.

## Workflow
Operator login → overview → select assigned operational entity → edit via validated forms → preview changes/impact → confirm → audit event and relevant notifications. Schedule changes must trigger affected-booking lookup and notification jobs. Mobile tables become cards or controlled horizontal scroll.
