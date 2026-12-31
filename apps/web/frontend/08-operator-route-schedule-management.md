# Frontend 08 — Operator Route & Schedule Management

**Status:** Not implemented. No operator route/schedule pages or APIs exist; `/dashboard/operators` shell placeholder only.

**Figma:** `operator_schedule_management_world_railway`, `train_schedules_world_railway`, `edit_schedule_booking_dialog_shadcn_world_railway`.

**Target**
- Route editor with ordered active station stops, searchable station selector, reorder controls, stop times/day offsets.
- Schedule create/edit linked to the correct train + route: service date, departure/arrival, fares, allowed status transitions.
- Schedule detail with linked coach/seat inventory.

**Data:** `routes`, `stations`, `trains`, `schedules`, `seatInventories`.

**Rules**
- Route belongs to selected train; stop sequence unique/increasing; chronology valid including overnight day offsets; both stations in forward order.
- Never overwrite reserved/confirmed capacity when changing inventory; show validation summary + save confirmation; clear date/time fields on mobile.
