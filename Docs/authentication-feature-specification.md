# Authentication & Account Recovery — Feature Specification

**Version:** 1.2  
**Status:** Planned  
**Auth:** Better Auth  
**Database:** MongoDB  
**Email delivery:** Nodemailer + SMTP  
**Application data access:** Mongoose

## 1. Architecture

```text
Frontend
   |
   v
Better Auth ----------------> Email Service (Nodemailer / SMTP)
   |
   v
MongoDB

Backend application services ----> MongoDB (through Mongoose)
```

- Better Auth owns authentication-related users, accounts, sessions and verification records through its MongoDB adapter.
- Frontend must never connect directly to MongoDB.
- Use Mongoose for application-specific collections and business data.
- Do not create parallel Mongoose CRUD flows for Better Auth-owned records.

## 2. Feature Chart

| # | Feature | Required behavior | Owner / implementation |
|---|---|---|---|
| 1 | Signup | Name, email, password and phone number; verify email before treating account as active | Better Auth + Email OTP plugin |
| 2 | Email validation | Validate syntax and normalize email; enforce unique email | Backend validation + Better Auth |
| 3 | Bangladesh phone format | Validate `01[3-9]XXXXXXXX` (11 digits); format check only, not ownership proof | Backend validation |
| 4 | Password security | Store only secure password hashes; never log or return passwords | Better Auth |
| 5 | Email + password sign-in | Verify credentials | Better Auth |
| 6 | Email OTP at every sign-in | After password succeeds, require a second email OTP before creating the authenticated session | Better Auth 2FA email-OTP flow or a carefully designed custom step-up flow |
| 7 | Email verification | Send 6-digit OTP; verify before account is considered email-verified | Better Auth Email OTP plugin |
| 8 | Forgot password | User requests a reset code at their registered email | Better Auth Email OTP plugin |
| 9 | Reset password | Verify the reset OTP, then set a new password | Better Auth Email OTP plugin |
| 10 | Email change | Require current-email confirmation, then verify the new email before updating | Better Auth Email OTP plugin (`changeEmail` enabled; current-email verification enabled) |
| 11 | Session management | Create, validate, expire and revoke sessions securely | Better Auth |
| 12 | Support-based account recovery | User submits a support ticket with account details; staff review evidence and decide | Custom backend + Admin/Support panel |
| 13 | Recovery approval | No email/account ownership change until authorized staff approve it | Backend authorization + audit log |
| 14 | Audit history | Record who requested, reviewed, approved and changed recovery details | Custom backend + Mongoose |
| 15 | Phone OTP / SMS | Not included in this release; keep integration possible for later | Future enhancement |

## 3. Main Flows

### Signup

1. User submits name, email, phone number and password.
2. Backend validates inputs; phone is checked for Bangladesh format only.
3. Better Auth handles credential registration and persistence.
4. Send email verification OTP.
5. Verify OTP; only then mark the email as verified / allow the intended account access.

### Sign-in (password + OTP)

1. User submits email and password.
2. Better Auth validates the credentials.
3. Require an email OTP as the second factor.
4. Create/complete the authenticated session only after OTP succeeds.

**Important implementation note:** Better Auth's Email OTP plugin supports OTP-based sign-in, email verification and password-reset OTP. OTP-only sign-in is not the same as password + OTP. For the selected password-then-OTP flow, configure Better Auth's Two-Factor plugin with its email OTP delivery callback, or implement a secure server-side step-up flow. Do not issue a full authenticated session before the second factor is verified.

### Forgot / Reset Password

1. User submits their registered email.
2. Better Auth Email OTP plugin sends a `forget-password` OTP.
3. User submits the OTP and new password.
4. Better Auth verifies the OTP and updates the password.
5. Revoke existing sessions after password reset.

### Change Email

1. Require an authenticated session and recent re-authentication.
2. Verify the current email with OTP.
3. Send OTP to the new email.
4. Update the email only after the new email OTP succeeds.
5. Notify the old email about the change where supported.

### Support-based Account Recovery

1. User creates a support ticket and provides the known account email and registered phone number.
2. Support staff review the request and available ownership evidence.
3. Authority chooses and performs an appropriate verification method (for example, a call or future SMS OTP).
4. Authorized Admin approves or rejects the request.
5. If approved, staff initiate the controlled email-change/recovery process.
6. Verify the new email before applying the change.
7. Revoke existing sessions and write an immutable audit record.

**Do not treat a phone number's format or the caller's claim as proof of ownership.** The registered phone number is currently unverified because phone OTP is out of scope.

## 4. OTP & Security Policy

- OTP length: 6 digits.
- OTP expiry: 5 minutes (300 seconds), unless product policy changes.
- Limit verification attempts and resend frequency.
- Store OTPs hashed where supported by the selected Better Auth plugin configuration.
- Never expose OTPs in API responses, logs, analytics or error messages.
- Use generic responses for account-existence-sensitive recovery requests.
- Apply rate limits by IP and account identifier.
- Use HTTPS and secure, HttpOnly, SameSite cookies.
- Validate all inputs on the backend; frontend validation is supplementary.
- Keep SMTP credentials and database secrets in environment variables.
- Require role-based access control for support/admin recovery actions.
- Audit all sensitive account changes.

## 5. Technology Responsibility Chart

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Existing frontend stack | Forms and Better Auth client calls |
| Backend | Node.js API | Validation, routing, authorization and support workflows |
| Authentication | Better Auth | Signup, credential verification, sessions and auth flows |
| OTP features | Better Auth Email OTP plugin | Email verification and password-reset OTP |
| Second factor | Better Auth Two-Factor plugin (email OTP) | Password + email OTP sign-in requirement |
| Database adapter | `@better-auth/mongo-adapter` | Better Auth persistence in MongoDB |
| Database | MongoDB | Persistent storage |
| Application ODM | Mongoose | Non-auth application models and support tickets/audit data |
| Email transport | Nodemailer + SMTP | Deliver Better Auth-generated OTP/notification emails |

## 6. Out of Scope (Current Release)

- Phone OTP verification.
- SMS Gateway integration.
- Phone-based login.
- Automatic phone-based account recovery.
- Automatic account recovery without staff approval.

These can be added in a later release without replacing the core Better Auth + MongoDB architecture.

## 7. Official References

- Better Auth Email OTP: https://www.better-auth.com/docs/plugins/email-otp
- Better Auth Two-Factor: https://www.better-auth.com/docs/plugins/2fa
- Better Auth Email & Password: https://www.better-auth.com/docs/authentication/email-password
- Better Auth MongoDB Adapter: https://www.better-auth.com/docs/adapters/mongo

---

**Final decision:** Better Auth manages authentication and its MongoDB records. Email delivery is handled through Nodemailer/SMTP. Mongoose is reserved for application-specific data. Phone OTP/SMS is deferred.
