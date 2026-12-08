# System Architecture — Bangladesh Railway E-Ticketing

## 1. উদ্দেশ্য ও সীমা
একটি সহজ, responsive, role-based railway ticket booking web app। এটি স্বতন্ত্র শিক্ষামূলক/প্রজেক্ট সিস্টেম—বাংলাদেশ রেলওয়ের official service নয় এবং official schedule/availability/payment-এর দাবি করবে না।

### তিনটি role
- `USER`: ট্রেন/সময়সূচি খুঁজবে, যাত্রী যোগ করবে, বুকিং করবে, নিজের বুকিং ও টিকিট দেখবে, নিজের profile edit করবে।
- `OPERATOR`: নির্ধারিত permission অনুযায়ী train, route, station, schedule, fare ও seat inventory পরিচালনা করবে; booking list দেখতে পারবে এবং অনুমোদিত operational status update করবে।
- `ADMIN`: সবকিছুর পূর্ণ ব্যবস্থাপনা; operator তৈরি/role assign, station/train/schedule manage, reports, audit log।

**সুরক্ষা:** public signup-এ role সবসময় `USER`; client request থেকে `ADMIN` বা `OPERATOR` সেট করা যাবে না। Admin-ই staff role assign করবে। প্রতিটি protected API-তে server-side role check আবশ্যক।

## 2. High-level architecture

```mermaid
flowchart LR
  U[Browser / User] --> W[Next.js Web :3000]
  W -->|JSON REST + cookie/session| A[Express API :8000]
  A --> B[Service Layer]
  B --> D[(MongoDB)]
  A --> BA[Better Auth handler]
  BA --> D
  O[Operator / Admin Browser] --> W
```

একটি monorepo; আলাদা deployable web ও API app। API business rules-এর একমাত্র source of truth। Web কখনো সরাসরি MongoDB-তে যাবে না।

```text
railway-e-ticket/
  apps/
    web/                 # Next.js App Router, UI only
    api/                 # Express REST API + business logic
  docs/                  # architecture, API notes, decisions
  package.json           # workspace scripts
  .env.example
  README.md
```

### API ownership
- Better Auth authentication handler: Express API-তে `/api/auth/*`।
- REST business endpoints: `/api/v1/*`।
- Web calls API base URL from `NEXT_PUBLIC_API_BASE_URL`.
- Dev URLs: Web `http://localhost:3000`, API `http://localhost:8000`।

Better Auth-এর Express catch-all handler `express.json()`-এর আগে mount করতে হবে; Express v5 হলে catch-all route syntax installed version-এর official docs অনুযায়ী হবে। Browser cookie-based session ব্যবহার করলে CORS-এ নির্দিষ্ট web origin, `credentials: true`, cookie `SameSite`/`Secure` config সঠিক করতে হবে। `*` origin ব্যবহার করা যাবে না।

## 3. Suggested technology

| Layer | Technology |
|---|---|
| Frontend | Next.js App Router, TypeScript |
| UI | Tailwind CSS + accessible component primitives |
| Backend | Node.js, Express, TypeScript |
| Auth | Better Auth (email/password) |
| DB | MongoDB (database) + Mongoose (application ODM); Better Auth uses its MongoDB adapter |
| Validation | Zod |
| API docs | OpenAPI/Swagger |
| Testing | Vitest/Jest + Supertest; Playwright smoke tests |
| Package manager | npm workspaces |

প্রথমে একটি সাধারণ modular monolith রাখুন। Microservices, Redis, message broker, Kubernetes, GraphQL, event sourcing বা জটিল CQRS যোগ করবেন না।

## 4. Main modules
- Auth & access control
- Users & profiles
- Stations & districts metadata
- Trains & coaches
- Routes/stops & schedules
- Seat inventory / availability
- Bookings & passengers
- Tickets
- Admin/operator management
- Audit logs (staff actions)

## 5. Data model (প্রস্তাবিত)

### Better Auth collections
Better Auth নিজস্ব user/session/account/verification collections পরিচালনা করবে। এর schema নিজে থেকে অনুমান করে duplicate collection বানাবেন না। User-এ role field/extension যোগ করার পদ্ধতি installed Better Auth version-এর official docs অনুযায়ী implement করুন।

### Application collections
- `stations`: `_id`, `nameBn`, `nameEn`, `stationCode` (unique), `districtId`, `division`, `isActive`
- `districts`: `_id`, `nameBn`, `nameEn`, `division`, `isActive`
- `trains`: `_id`, `trainNumber` (unique), `nameBn`, `nameEn`, `trainType`, `coachTypes[]`, `isActive`
- `routes`: `_id`, `trainId`, `stops[]`; each stop: `stationId`, `sequence`, `arrivalTime`, `departureTime`, `dayOffset`, `distanceKm`
- `schedules`: `_id`, `trainId`, `routeId`, `serviceDate`, `departureAt`, `arrivalAt`, `status`, `createdBy`
- `seatInventories`: `_id`, `scheduleId`, `coachType`, `totalSeats`, `availableSeats`, `fare`, `version`
- `bookings`: `_id`, `bookingCode` (unique), `userId`, `scheduleId`, `fromStationId`, `toStationId`, `journeyDate`, `passengers[]`, `seatAssignments[]`, `amount`, `status`, `paymentStatus`, `createdAt`
- `tickets`: `_id`, `bookingId`, `ticketNumber`, `issuedAt`, `status`
- `auditLogs`: `_id`, `actorUserId`, `action`, `entityType`, `entityId`, `createdAt`, `metadata`

Passenger subdocument: `fullName`, `age` (optional), `gender` (optional), `identityType`/`identityNumber` only if truly required by project rules; minimize sensitive data. Never store unnecessary identity documents.

### Indexes
- unique: `stations.stationCode`, `trains.trainNumber`, `bookings.bookingCode`, `tickets.ticketNumber`
- search: `schedules.serviceDate + trainId`, `routes.trainId`, `seatInventories.scheduleId + coachType`
- user history: `bookings.userId + createdAt`
- prevent duplicate inventory row: `scheduleId + coachType` unique

Use references by MongoDB ObjectId; validate referenced IDs and active status.

## 6. Train posting fields (Operator)
Required:
1. Train number/code (unique)
2. Train name (Bangla and/or English)
3. Train type/category (intercity, commuter, mail/express — project-defined labels)
4. Coach types and total seat count per coach type
5. Route: ordered stops with station, sequence, arrival/departure time, day offset
6. Service schedule: service date or recurring weekdays, departure/arrival timestamps
7. Fare by coach type and route segment (first version may use a simple origin-destination fare table)
8. Active/cancelled status and operational notes

Do not accept free-text station names for route references; choose from station master. Validate route stop order and departure/arrival chronology.

## 7. Search experience
Search form:
- From station
- To station
- Journey date
- Passenger count
- Optional coach type
- Optional district/division filter (discovery aid only)
Results:
- train name/number, departure/arrival, duration, change count (first version direct trains only), coach class, fare, availability, status.
- Sort by departure time, duration, fare.
- Search requires `from != to`; date cannot be in the past; passenger count >= 1.
- Direct route match: origin and destination both exist in same route and origin sequence < destination sequence.
- District filter maps to actual stations; never fabricate stations for districts without railway station data.

## 8. Booking flow

```mermaid
flowchart TD
  A[Visitor searches trains] --> B[Select train and class]
  B --> C{Logged in?}
  C -- No --> D[Sign in / Sign up]
  D --> E[Return to selected journey]
  C -- Yes --> E
  E --> F[Enter passenger details]
  F --> G[Review fare and terms]
  G --> H[Server checks live inventory]
  H --> I{Seats available?}
  I -- No --> J[Show unavailable; choose another]
  I -- Yes --> K[Create booking + reserve seats atomically]
  K --> L[Payment: mock/manual in MVP]
  L --> M{Payment successful?}
  M -- Yes --> N[Confirm booking + issue ticket]
  M -- No --> O[Mark failed/expired and release seats]
  N --> P[My Bookings / Ticket]
```

### Critical booking rules
- Never trust client-submitted fare, seat count, userId, role or booking status. Recalculate on server.
- Check availability and decrement/reserve inventory atomically. Prefer MongoDB transaction on replica set; if standalone MongoDB is used, implement a conditional atomic update (`availableSeats >= requested`) and rollback-safe booking flow.
- Add idempotency key to booking creation so retries do not create duplicate bookings.
- Use a short reservation expiry (e.g. 10 minutes) only if implementing pending payment; release expired inventory via a simple scheduled task/cleanup endpoint. For MVP mock payment, clearly label it.
- Booking statuses: `PENDING_PAYMENT`, `CONFIRMED`, `CANCELLED`, `EXPIRED`, `FAILED`.
- Payment statuses: `NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `REFUNDED` (only use what MVP supports).
- Ticket issue only after confirmed booking.
- Cancellation/refund policy is configurable project policy; do not claim official railway policy.

## 9. REST API outline

### Auth
- `POST /api/auth/sign-up/email`
- `POST /api/auth/sign-in/email`
- `POST /api/auth/sign-out`
- `GET /api/auth/get-session`
(Exact Better Auth paths/payloads depend on configured base path and version.)

### Public
- `GET /api/v1/stations?query=&districtId=`
- `GET /api/v1/districts`
- `GET /api/v1/trains/search?from=&to=&date=&passengers=`
- `GET /api/v1/schedules/:id`

### USER
- `GET /api/v1/me`
- `PATCH /api/v1/me`
- `POST /api/v1/bookings`
- `GET /api/v1/bookings`
- `GET /api/v1/bookings/:id`
- `GET /api/v1/tickets/:id`

### OPERATOR
- `POST /api/v1/operator/trains`
- `PATCH /api/v1/operator/trains/:id`
- `POST /api/v1/operator/routes`
- `POST /api/v1/operator/schedules`
- `PATCH /api/v1/operator/schedules/:id/status`
- `GET /api/v1/operator/bookings`

### ADMIN
- `GET /api/v1/admin/users`
- `PATCH /api/v1/admin/users/:id/role`
- `GET /api/v1/admin/reports/summary`
- `GET /api/v1/admin/audit-logs`
- Admin can also use operator management endpoints.

Return consistent errors: `{ success:false, error:{ code, message, details? } }`; success: `{ success:true, data, meta? }`.

## 10. UI map
- Public: Home/search, search results, train details, sign in, sign up.
- User dashboard: overview, My Bookings, ticket details, profile, schedule search.
- Operator dashboard: overview, trains, routes, schedules, inventory, bookings.
- Admin dashboard: overview, users/roles, stations/districts, trains, schedules, bookings, audit logs.
- Unauthenticated booking attempt: preserve search selection in URL/session state, redirect to sign-in, then return to booking journey.
- Dashboard access: `/dashboard` redirects by role to the correct dashboard; API still enforces permissions.

## 11. Non-functional requirements
- Responsive mobile-first UI, keyboard navigation, clear form errors, loading/empty/error states.
- Pagination for staff lists; server-side filtering.
- Rate-limit auth and booking endpoints; validate all input.
- Secure cookies, CORS allowlist, Helmet, request size limit, no secrets in git.
- Log staff actions and booking state transitions; never log passwords, auth tokens or full identity numbers.
- Seed only clearly marked sample data.
- No production deployment until security, data, payment and operational review is completed.
