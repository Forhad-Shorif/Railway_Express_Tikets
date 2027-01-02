# Frontend 07 — Operator Train Management

**Status:** Demo implementation at `/dashboard/operators/trains` (`components/Dashboards/Operator/TrainsManager.tsx`): sample roster with search/status filters, create/edit form (metadata, route/timing, coach rows), inline validation, unique train number check, and delete confirmation. Local state only; no operator API persistence; bilingual names and server-side checks remain target work.

**Figma:** `operator_train_management_world_railway`, `edit_posted_train_dialog_shadcn_world_railway`.

**Target**
- List/filter/paginate trains; create/edit bilingual names, train number/type, coach types/capacity; activate/deactivate.
- Use the Figma train table + edit dialog patterns.

**Data:** `trains` (coach type/capacity fields); active `stations`/`districts` only if needed.

**Rules**
- Unique train number; validate required fields, capacity integers and uniqueness conflicts inline.
- Disable submit while pending; show server errors; archive/deactivate instead of breaking historical references.
