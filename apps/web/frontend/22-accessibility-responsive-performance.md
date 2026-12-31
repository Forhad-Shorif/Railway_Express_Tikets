# Frontend 22 — Accessibility, Responsive UX & Performance

**Status:** Partially followed by existing UI; no formal audit or viewport matrix executed yet.

**Current**
- Auth/home/dashboard use responsive Tailwind layouts, semantic elements/aria labels in several places, focus-visible styles, `Sheet`/sidebar mobile navigation, safe localStorage theme toggle (try/catch), Bengali-first metadata/copy.
- Custom 404 uses semantic landmark/aria label and keyboard-focusable links.
- Many planned data screens/states do not exist yet; do not claim accessibility or responsive acceptance without verification.

**Target requirements**
- Mobile-first, no horizontal overflow; tables become cards or controlled horizontal scroll on small screens; touch targets, sticky actions and dialogs work on narrow viewports; desktop uses persistent sidebar, mobile uses accessible drawer.
- Semantic landmarks/headings, labels, descriptive errors, keyboard navigation, visible focus, dialog focus management, contrast, reduced motion, meaningful status announcements.
- Performance: optimize images, avoid unnecessary client components, lazy-load non-critical modules, paginate large tables, debounce search, prevent repeated requests, keep dependencies lean.

**QA matrix:** narrow mobile, mobile landscape, tablet, desktop; keyboard-only flow; Bengali/English text; slow network; loading/empty/error/success states.
