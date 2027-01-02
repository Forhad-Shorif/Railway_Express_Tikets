# Railway Express — Bangladesh Railway E-Ticketing (Demo)

> ⚠️ এটি একটি **ডেমো/শেখার প্রজেক্ট**। এটি বাংলাদেশ রেলওয়ের অফিসিয়াল সেবা নয় এবং কোনো অফিসিয়াল সময়সূচি/ভাড়া/আসন তথ্য দাবি করে না।

## Tech Stack

| Layer | Technology |
|---|---|
| Web | Next.js App Router + TypeScript + Tailwind CSS |
| API | Node.js + Express + TypeScript |
| Database | MongoDB (native driver for Better Auth + Mongoose for Phase 1 app models) |
| Auth | Better Auth |
| Validation | Zod for admin master data; manual checks elsewhere |
| Package manager | npm workspaces |

## Project Structure

```text
Railway_Express/
  apps/
    web/     # Next.js UI        → http://localhost:3000
      frontend/  # frontend implementation + reference docs
    api/     # Express REST API   → http://localhost:8000
      backend/   # backend implementation + reference docs
  package.json
  .env.example
```

## Setup

```bash
npm install
cp .env.example .env    # placeholder values fill kore nite hobe
```

## Run

```bash
# Web (port 3000)
npm run dev -w web

# API (port 8000)
npm run dev -w api

# Seed pilot timetable (idempotent; run once before search/booking)
npm run seed -w api
```

Health check: `http://localhost:8000/health`

## Other scripts (root)

```bash
npm run typecheck   # dui app er typecheck
npm run build       # production build
npm run test        # tests (phase A2 theke add hobe)
```

## Ports

- Web: `http://localhost:3000`
- API: `http://localhost:8000`

## Known limitations (current)

- Authentication + session flow implemented (Better Auth on API, email OTP, password dry-check, web server session via `/api/v1/me`); Phase 1 Mongoose MVP schema implemented (9 collections); ADMIN master-data API for districts/stations/trains implemented (Zod + audit logs); seeded pilot timetable supports live direct search and passenger booking/cancel via API (fares/availability/bookings server-derived; **no online payment gateway** — pilot bookings confirm as `NOT_REQUIRED` with no payment collected). `/`, `/search`, `/booking/[scheduleId]`, `/booking/confirmation/[bookingId]` and `/dashboard/passengers/bookings` are live against the API. Remaining public pages (`/schedules`, `/train-status`, `/notices`, `/refunds`, `/support`, `/privacy`, `/securtiy`, `/terms`, `/routes`, `/trains`) and other passenger/operator/admin dashboard pages still use clearly labelled demo data; payment gateway, refunds, ticket email/PDF, operator and remaining admin routes/services are pending. Seeded timetable is pilot/demo data, not official Bangladesh Railway data.
- ESLint config এবং automated test suite এখনো নেই; lint script later phase (A10) এ add হবে।
- `.env.example` placeholder only — real secret কখনো commit হবে না।

## Documentation

- `apps/api/backend/` — backend implementation docs (01–10) + architecture/security, database and auth/RBAC references (11–13)
- `apps/web/frontend/` — frontend implementation docs (01–25) + architecture/security and dashboard/role references (26–27)
