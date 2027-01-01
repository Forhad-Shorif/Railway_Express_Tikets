# Frontend 05 — Admin Reports, Settings & Audit

**Status:** Not implemented. No reports/settings/audit UI or APIs exist; `auditLogs` model pending (audit writes exist for admin master data). Public `/terms`, `/support`, `/privacy`, `/securtiy` are demo info pages, not a compliance showcase.

**Figma:** `admin_reports_world_railway`, `admin_system_settings_world_railway`, `security_trust_world_railway`.

**Target**
- Reports: bounded date range, booking totals/status breakdown, train/schedule aggregates with freshness timestamp (`Asia/Dhaka`).
- Settings: approved non-secret settings only; never show secret values.
- Audit log: actor, action, entity, timestamp, safe metadata; filters + pagination; immutable records.
- Security/trust: explain only implemented safeguards; no unearned certifications or integration claims.

**Data:** `auditLogs`, operational collections for aggregates, optional `systemSettings` after approval.

**Rules:** bounded tables, explicit loading/empty/error states, confirmation for settings changes, export only when approved and access-controlled.

**Backend:** Audit/settings models and endpoints pending (Backend 02/12).
