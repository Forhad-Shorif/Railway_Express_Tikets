# A3 — Better Auth & Role-Based Access Control

Read architecture and maintenance docs. Inspect the current installed Better Auth documentation/version before coding.

## Goal
Implement email/password sign-up, sign-in, sign-out, session retrieval and secure roles: `PASSENGER`, `OPERATOR`, `ADMIN`.

## Tasks
1. Configure Better Auth with MongoDB adapter using the project's shared MongoClient/database.
2. Serve Better Auth through Express at `/api/auth/*`. Mount the Better Auth handler before `express.json()` as required by its Express integration; use syntax appropriate to the installed Express major version.
3. Configure trusted web origin, cookies and credentialed CORS for `http://localhost:3000`; never use wildcard origin with credentials.
4. Extend user role using the supported Better Auth schema/plugin configuration for the installed version.
5. Public signup must always create `USER`. Ignore/reject any role supplied by signup payload.
6. Add reusable `requireAuth` and `requireRole(...roles)` middleware for REST API routes.
7. Add a protected `/api/v1/me` endpoint returning safe user profile and role.
8. Admin-only role assignment service/route may be stubbed or implemented with validation and audit-ready behavior; never allow self-escalation.
9. Add tests: unauthenticated request gets 401; USER cannot access OPERATOR/ADMIN route; ADMIN can access admin route; signup cannot choose privileged role.

## Important
- Do not implement your own password hashing or session system.
- Do not trust frontend route guards as security.
- Do not expose session secrets or sensitive auth fields.
- Verify session from request cookies on the server.

## Acceptance
Sign-up/sign-in/sign-out/session work between web origin and API origin. CORS/cookie behavior is tested in browser or integration tests. Document required env vars. Report next prompt A4.


## V2 integration note (additive)
Use `ARCHITECTURE-MODULES/01-AUTHENTICATION-AND-ACCOUNT-SECURITY.md` and `07-ROLE-PERMISSION-AND-DASHBOARD-ACCESS.md`. Keep Better Auth as the sole password/session authority. Role is a supported Better Auth user extension with safe default `USER`; signup cannot assign `ADMIN`/`OPERATOR`. Add verification, login-attempt/account-lock policy and security event records only through supported Better Auth hooks/plugins and app-owned collections; do not create duplicate native auth collections.
