# Frontend 22 — Accessibility, Responsive UX & Performance

## Responsive requirements
Mobile-first. No horizontal overflow. Tables become cards or controlled horizontal regions on small screens. Touch targets, sticky actions and dialogs must work on narrow viewports. Desktop may use persistent sidebar; mobile uses accessible drawer.

## Accessibility
Semantic landmarks/headings, labels, descriptive errors, keyboard navigation, visible focus, dialog focus management, contrast, reduced motion and meaningful status announcements.

## Performance
Optimize images, avoid unnecessary client components, lazy-load non-critical modules, paginate large tables, debounce search, prevent repeated requests and keep dependencies lean.

## QA matrix
Test narrow mobile, common mobile landscape, tablet and desktop widths; keyboard-only flow; Bengali/English text; slow network; empty/error/loading/success states.

## Current implementation status
**Partially followed by existing UI; no formal audit yet.** Auth/home/dashboard components use responsive Tailwind layouts, semantic elements/aria labels in several components, focus-visible styles, mobile nav/drawer (`Sheet`/sidebar), theme toggle with safe localStorage try/catch, Bengali-first metadata/copy. Custom 404 has semantic landmark/aria label and keyboard-focusable links. No automated accessibility/responsive/performance audit, Lighthouse run or viewport test matrix has been executed yet; many planned data screens/states do not exist. Verify with real device widths and keyboard flows before claiming acceptance.
