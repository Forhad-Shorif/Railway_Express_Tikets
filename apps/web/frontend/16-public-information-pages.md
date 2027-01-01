# Frontend 16 — Public Information, Rules & Legal Pages

**Status:** Implemented under `(Service)` with shared Navbar/Footer layout and `TrustShell` sidebar: `/support`, `/refunds`, `/notices`, `/privacy`, `/securtiy` (+ `/security` alias), `/terms`. `/railway-rules` is not built yet.

- `/support`: topic/FAQ filters + validated demo ticket form (messages are not sent).
- `/refunds`: demo refund calculator, sample claim form (not submitted), filterable sample ledger.
- `/privacy`: data-handling cards, local-only preference switches, data overview table.
- `/securtiy` & `/security`: MVP security controls with honest status labels; no audit/certification claims.
- `/terms`: sample policy sections, demo scope/no-affiliation statement, last-updated metadata.
- Static guidance and demo forms are clearly labelled; no live support/refund APIs or official railway claims.

**Figma:** `terms_of_service_world_railway`, `privacy_center_world_railway`, `security_trust_world_railway`, `railway_rules_penalties_world_railway`, `help_support_world_railway`, `refunds_claims_world_railway`, `global_footer_world_railway`.

**Rules**
- Keep `securtiy` working; `/security` is an alias. Do not add unsupported legal claims, certifications or official railway policy statements.
- Keep readable typography, accessible contrast, mobile-friendly layout, and update last-updated metadata when content changes.
