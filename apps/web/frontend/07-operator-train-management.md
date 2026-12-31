# Frontend 07 — Operator Train Management

> **Implementation status:** Not implemented yet. No operator train pages/APIs exist; only `/dashboard/operators` shell/guard/placeholder.



## Stitch reference
`operator_train_management_world_railway`, `edit_posted_train_dialog_shadcn_world_railway`.

## Data
`trains` and coach type/capacity fields. Read active `stations` and `districts` only where needed for route selection.

## Actions
List/filter/paginate trains; create train; edit bilingual name, train number/type and coach types; activate/deactivate. Do not permit duplicate train number. Preserve historical references.

## UI
Use the Stitch train list/table and edit dialog patterns. Validate required fields, capacity integers and uniqueness conflicts. Disable submit while pending and display server validation errors inline.
