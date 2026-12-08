# A1 — Project Foundation

You are implementing phase A1 of a Bangladesh-focused railway e-ticketing learning project. Read `ARCHITECTURE.md`, `MAINTENANCE.md`, and `PROMPT-RUN-ORDER.md` first. Do not implement later-phase business features.

## Goal
Create a clean npm-workspaces monorepo with:
- `apps/web`: Next.js App Router + TypeScript, runs on port 3000.
- `apps/api`: Node.js + Express + TypeScript, runs on port 8000.
- `docs`: documentation folder.
- root scripts for dev, lint, typecheck, build and test where practical.

## Tasks
1. Inspect the repository before editing. Preserve useful existing work.
2. Create the folder structure from `MAINTENANCE.md`.
3. Configure npm workspaces and a simple way to run web and API together.
4. Add Express `/health` returning `{ success: true, service: "railway-api" }`.
5. Add a minimal Next.js home page with project name and a placeholder train search panel (no real search yet).
6. Add `.env.example` with placeholders only; never create or commit real secrets.
7. Add root README with install/run instructions and ports.

## Constraints
- Keep dependencies minimal; no microservices, Docker orchestration, Redis or complex framework.
- Use TypeScript and ESM consistently.
- Do not implement auth, database models, bookings or admin features in this phase.

## Acceptance
- `npm install` succeeds.
- API starts at `http://localhost:8000/health`.
- Web starts at `http://localhost:3000`.
- Typecheck/lint scripts exist and work or document any tool-specific limitation.

At the end report changed files, commands run, results, and the exact next prompt (`A2`).


## V2 integration note (additive; preserve A1 scope)
Keep A1 limited to monorepo/tooling/health/home placeholder. Create the documented `docs` structure only; do not implement the new modules in A1. Use the fixed V2 stack and Mongoose decision in the consolidated root architecture when later phases reach database work.
