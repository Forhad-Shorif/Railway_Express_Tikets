# Frontend 03 — Admin Train, Station & Route Management

**Status:** Partial backend. ADMIN master-data APIs for districts/stations/trains are live (Backend 01/02); no admin master-data pages yet, admin shell placeholder only.

**Figma:** `admin_train_route_management_world_railway`, `all_trains_world_railway`, `edit_posted_train_dialog_shadcn_world_railway`.

**Target**
- Train list: number, bilingual name, type, coach classes, active status; create/edit dialog.
- Station/district master panels with searchable selectors.
- Route editor: ordered stop rows, station combobox, sequence, arrival/departure, day offset, distance; validation preview before save.

**Data:** `districts`, `stations`, `trains`, `routes`. Admin reuses the same domain services as operator.

**Rules**
- Never use free-text station names as route refs; validate unique increasing sequence, active stations and chronology.
- Deactivate/archive referenced records; never delete records referenced by historical bookings.
- Confirmation for destructive changes; inline field errors + clear conflict messages; keyboard-accessible reorder controls.

**Backend:** Station/train/route models and endpoints pending (Backend 03/04/12).
