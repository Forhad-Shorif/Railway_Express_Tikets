# Frontend 06 — Operator Dashboard Shell

**Status:** Guard + placeholder only. Actual route is `/dashboard/operators` (plural) with `operators/layout.tsx` (`requireServerRole("operators")` + shared `DashboardLayout`); page is a stub. No operator summary APIs/nested pages; sidebar links are missing routes. Admin is not implicitly included.

**Figma:** `operator_dashboard_world_railway`.

**Target**
- Overview cards: assigned trains, upcoming schedules, booking summaries, pending tasks/alerts from operator summary API; scoped resources only.
- Shared shell components with distinct operator navigation; desktop sidebar + mobile drawer.

**Rules**
- Match Figma dashboard language (dark surface, cyan accents, compact metric cards).
- API enforces operator scope; frontend only hides UI. Loading skeleton, no-assigned-trains empty state, retryable error, mutation feedback.
- Never invent real-time/live status.
