# Frontend 05 — Admin Reports, Settings & Audit

## Stitch references
`admin_reports_world_railway`, `admin_system_settings_world_railway`, `security_trust_world_railway`.

## Screens
- Reports: bounded date range, booking totals, status breakdown and train/schedule aggregates.
- Settings: only approved non-secret settings; no secret values in UI.
- Audit log: actor, action, entity, timestamp and safe metadata with filters.
- Security/trust: explain app security posture accurately; do not claim certifications or integrations not present.

## Collections
`auditLogs`, operational collections for aggregation, optional `systemSettings` only after approval.

## Actions
Filter and paginate audit events; export only if approved and access-controlled; update allowlisted settings with confirmation. Audit records are immutable.

## UX
Display timezone (Asia/Dhaka), report date range and data freshness. Empty/error/loading states are mandatory. Never render unbounded tables.

## Current implementation status
**Not implemented yet.** No reports/settings/audit UI or APIs exist; auditLogs collection/models pending (Backend 02/12). `/terms`/`/support`/`/securtiy` placeholders are not an accurate security/compliance showcase — avoid unsupported certification claims until real content exists.
