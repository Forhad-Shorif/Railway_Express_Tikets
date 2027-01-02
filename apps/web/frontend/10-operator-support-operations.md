# Frontend 10 — Operator Support & Operational Notices

**Status:** Demo implementation at `/dashboard/operators/support` (`components/Dashboards/Operator/SupportManager.tsx`): scoped sample ticket queue with status filters/search, thread view, local status changes, attributable local replies (signed-in session name or demo fallback), and separate manually entered sample advisories labelled not live alerts. No support/notice APIs or message delivery; see Frontend 27 §6 for target scope.

**Figma:** `operator_support_world_railway`, `service_notices_alerts_world_railway`, `warning_state_world_railway`.

**Target (optional modules)**
- View assigned/scoped support requests, update permitted status, add attributable replies.
- View service advisories/staff notices with severity and timestamps.

**Data:** `supportTickets`; notices only if a separate notice model/API is approved.

**Rules**
- Separate customer-reported issues from operational advisories.
- Do not label manually entered notices as live system alerts; never assume collections/APIs exist. Clear severity, timestamps, empty/error states; every staff response tied to signed-in operator.
