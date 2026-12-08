# Railway Express — Bangladesh Railway E-Ticketing (Demo)

> ⚠️ এটি একটি **ডেমো/শেখার প্রজেক্ট**। এটি বাংলাদেশ রেলওয়ের অফিসিয়াল সেবা নয় এবং কোনো অফিসিয়াল সময়সূচি/ভাড়া/আসন তথ্য দাবি করে না।

## Tech Stack

| Layer | Technology |
|---|---|
| Web | Next.js App Router + TypeScript + Tailwind CSS |
| API | Node.js + Express + TypeScript |
| Database | MongoDB + Mongoose |
| Auth | Better Auth |
| Validation | Zod |
| Package manager | npm workspaces |

## Project Structure

```text
Railway_Express/
  apps/
    web/     # Next.js UI        → http://localhost:3000
    api/     # Express REST API   → http://localhost:8000
  Docs/      # architecture, prompts, specs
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

## Known limitations (A1 phase)

- শুধু skeleton: auth, database, booking — কিছুই এখনো implement হয়নি।
- ESLint config এখনো নেই; lint script later phase (A10) এ add হবে।
- `.env.example` placeholder only — real secret কখনো commit হবে না।

## Documentation

- `Docs/ARCHITECTURE.md` — সামগ্রিক আর্কিটেকচার
- `Docs/MAINTENANCE.md` — নিয়ম ও কনভেনশন
- `Docs/PROMPT-RUN-ORDER.md` — কোন phase কখন
