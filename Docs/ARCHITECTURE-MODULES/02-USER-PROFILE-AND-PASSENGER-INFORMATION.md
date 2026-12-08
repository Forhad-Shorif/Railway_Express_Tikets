# 02 — User Profile & Passenger Information Module

## A. User profile
Keep identity/authentication in Better Auth. Store app-owned extended data in `userProfiles` with unique `userId` reference: `fullName`, `phone` (if not owned by Better Auth), `avatarUrl` (optional), `locale`, `emergencyContact {name, phone, relationship?}`, `preferences {notificationChannels, reminderPreferences, preferredCoachClass?}`, timestamps. Email/phone verification state should be sourced from the auth system or synchronized safely; do not create conflicting truth fields.

Profile APIs: `GET /api/v1/me/profile`, `PATCH /api/v1/me/profile`, `PATCH /api/v1/me/preferences`. Users can read/update only their own profile. Admin access is limited to documented support/compliance needs and audited.

## B. Reusable passenger profiles
Optional `passengerProfiles` are saved convenience records owned by a user. Fields: `userId`, `fullName`, `passengerType` (project enum), optional `age` or `dateOfBirth` only if fare policy requires it, optional `gender` only if operationally required, optional contact object, timestamps, `isArchived`. NID/passport are not default fields. If a lawful documented requirement is later approved, use a separately permissioned, encrypted/minimized verification module with retention rules.

## Booking snapshot rule
At booking creation, copy the required passenger values into `bookings.passengers[]` as immutable historical snapshots. Each snapshot includes stable passenger sequence, `fullName`, `passengerType`, policy-required age/gender only, optional contact snapshot, `seatAllocationId`/seat reference and fare breakdown. Later profile edits must not mutate the booking snapshot or issued ticket. Do not rely on a live passenger profile reference to render a historical ticket.

## API surface
`GET/POST/PATCH/DELETE /api/v1/passenger-profiles`, `GET /api/v1/passenger-profiles/:id`; booking creation accepts passenger snapshots but server validates count and policy. A user may book for other people; account holder need not be a passenger.

## Frontend
Profile: personal information, emergency contact, preferences and security links. Booking passenger form dynamically renders 1–8 passenger entries. Saved passenger profiles may autofill, but user confirms each snapshot before booking. Show conditional fields based on fare policy and do not request NID/passport by default.

## Validation and privacy
Normalize phone; trim names; bound strings; validate passenger type against server enum; age/gender optional unless configured policy requires them; ownership-check saved profile IDs; output-shape sensitive data; audit privileged reads; retention and deletion policy must distinguish account profile from legally retained booking records.
