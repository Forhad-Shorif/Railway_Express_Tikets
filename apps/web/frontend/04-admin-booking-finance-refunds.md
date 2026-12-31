# Frontend 04 — Admin Booking, Finance & Refund Screens

## Stitch references
`admin_booking_management_world_railway`, `admin_finance_world_railway`, `admin_payments_summary_world_railway`, `refunds_claims_world_railway`, `edit_user_train_pnr_dialog_shadcn_world_railway`.

## Data
`bookings`, `tickets`; `payments` and `refunds` only if separately approved. MVP payment data is mock/manual and must be labelled as such.

## Actions
- Search bookings by booking code, date, train, status and safe passenger identifier.
- Inspect booking details, passenger count, route segment, fare snapshot, payment status and ticket status.
- Perform only explicitly supported administrative state actions, with reason and audit record.
- Review demo/manual payment summaries.
- Show refund/claim page as informational or manual workflow until a refund collection and policy are approved.

## Guardrails
Never change booking amount from the client. Never imply gateway settlement, automatic refund or official refund policy. Do not expose full identity numbers. Confirm destructive/state-changing actions.

## Current implementation status
**Not implemented yet.** No admin booking/finance/payment/refund pages or APIs exist; admin shell/guard/placeholder only. MVP payment remains mock/manual and must be labelled as such when implemented.
