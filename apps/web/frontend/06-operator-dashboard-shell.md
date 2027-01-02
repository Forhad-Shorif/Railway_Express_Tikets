# Frontend 06 — Operator Dashboard Shell

**Status:** Overview page implemented at `/dashboard/operators` with labelled sample data (`apps/web/src/lib/operator-data.ts`); nested operator pages exist with local demo state. Role guard stays in `operators/layout.tsx` (`requireServerRole("operators")` + shared `DashboardLayout`); admin is not implicitly included. No operator summary APIs are connected; actions and changes stay in the browser tab.

**Figma:** `operator_dashboard_world_railway`.

**Target**
- Overview cards: assigned trains, upcoming schedules, booking summaries, pending tasks/alerts from operator summary API; scoped resources only.
- Shared shell components with distinct operator navigation; desktop sidebar + mobile drawer.

**Rules**
- Match Figma dashboard language (dark surface, cyan accents, compact metric cards).
- API enforces operator scope; frontend only hides UI. Loading skeleton, no-assigned-trains empty state, retryable error, mutation feedback.
- Never invent real-time/live status.
