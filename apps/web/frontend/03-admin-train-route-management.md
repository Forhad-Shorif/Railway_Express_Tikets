# Frontend 03 — Admin Train, Station & Route Management

## Stitch references
`admin_train_route_management_world_railway`, `all_trains_world_railway`, `edit_posted_train_dialog_shadcn_world_railway`.

## Screens
- Train list with train number, bilingual name, type, coach classes, active status.
- Create/edit train dialog.
- Station and district master data panels.
- Route editor with ordered stop rows, station selector, sequence, arrival/departure, day offset and distance.
- Validation preview before save.

## Collections
`districts`, `stations`, `trains`, `routes`. Admin uses same domain services as operator where possible.

## Actions
Create/update/deactivate train; maintain district/station; create/update route; inspect linked schedules. Do not delete records referenced by historical bookings; prefer deactivation/soft-delete policy.

## UX constraints
Use searchable station comboboxes, reorder controls with keyboard support, inline validation, confirmation for destructive changes and clear conflict messages. Do not allow free-text station names as route references.

## Current implementation status
**Not implemented yet.** No admin train/station/route pages or API calls exist; admin shell/guard/placeholder only. Backend station/train/route models and endpoints are pending (Backend 03/04/12).
