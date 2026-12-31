# Frontend 08 — Operator Route & Schedule Management

> **Implementation status:** Not implemented yet. No operator route/schedule pages or APIs exist; only `/dashboard/operators` shell/guard/placeholder.



## Stitch references
`operator_schedule_management_world_railway`, `train_schedules_world_railway`, `edit_schedule_booking_dialog_shadcn_world_railway`.

## Data
`routes`, `stations`, `trains`, `schedules`, `seatInventories`.

## Actions
- Create/edit route with ordered active station stops.
- Create schedule linked to the correct train and route.
- Set service date, departure/arrival, day offsets, supported fares and status.
- Update schedule status only through allowed transitions.
- View schedule detail and linked inventory.

## Validation
Route belongs to selected train; stop sequence unique/increasing; chronology valid including overnight day offsets; service date valid. Do not overwrite reserved capacity when changing inventory.

## UX
Use searchable station selection, clear date/time fields, row reorder affordances, validation summary and save confirmation.
