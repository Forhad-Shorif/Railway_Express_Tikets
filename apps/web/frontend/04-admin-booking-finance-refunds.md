# Frontend 04 — Admin Booking, Finance & Refund Screens

**Status:** Not implemented. No booking/finance/payment/refund pages or APIs exist; admin shell placeholder only. MVP payments stay mock/manual and labelled as such.

**Figma:** `admin_booking_management_world_railway`, `admin_finance_world_railway`, `admin_payments_summary_world_railway`, `refunds_claims_world_railway`, `edit_user_train_pnr_dialog_shadcn_world_railway`.

**Target**
- Booking search by code/date/train/status/safe passenger identifier; detail view with passenger count, segment, fare snapshot, payment status, ticket status.
- Only explicitly supported admin state actions, with reason + audit record.
- Mock/manual payment summaries; refund/claim page as informational or manual workflow until refund policy/collection is approved.

**Data:** `bookings`, `tickets`; `payments`/`refunds` only if separately approved.

**Rules**
- Never change booking amount from the client. Never imply gateway settlement, automatic refund or official railway refund policy.
- Mask sensitive identifiers; confirm state-changing/destructive actions; show immediate feedback from server result.
