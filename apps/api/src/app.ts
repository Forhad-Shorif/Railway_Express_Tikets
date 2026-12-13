import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";

import { auth } from "./config/auth.js";
import { usersRouter } from "./modules/users/routes.js";
import { meRouter } from "./modules/me/routes.js";
import { authRouter } from "./modules/auth/routes.js";

// Express app factory — test e app ke listen na kore directly import kora jay.
export function createApp() {
  const app = express();

  // CORS: exact web origin allowlist + credentials (wildcard allowed na).
  // MUST sabar age — Better Auth handler OPTIONS preflight nijei kore dite
  // pare, tokhon Access-Control-Allow-Origin header thake na → browser
  // cross-origin (3000 → 8000) request block kore. cors() preflight e
  // next() call na kore nijei 204 diye dese, tai auth handler seidin chole na.
  app.use(
    cors({
      origin:
        process.env.WEB_ORIGIN ||
        process.env.NEXT_PUBLIC_APP_BASE_URL ||
        "http://localhost:3000",
      credentials: true,
    }),
  );

  // Better Auth handler — AHATE express.json() er AGE (docs A3 onujayi).
  // Why: Better Auth nijei raw body stream parse kore; JSON parser age
  // hole body consume hoye auth endpoint 400/415 dite pare.
  app.use("/api/auth", toNodeHandler(auth));

  // JSON body limit — boro payload diye server choke howa rokhte.
  app.use(express.json({ limit: "100kb" }));

  // Health check: server ki chole ba check korar jonno simple endpoint.
  app.get("/health", (_req, res) => {
    res.json({ success: true, service: "railway-api" });
  });

  // Versioned REST modules — MAINTENANCE §5 onujayi `/api/v1/*`.
  app.use("/api/v1/users", usersRouter);
  app.use("/api/v1/me", meRouter);
  // Custom auth module — login step-1 password dry-check (`/verify-password`).
  // Root-e mount: web theke `${API_BASE}/verify-password` (env-driven base).
  app.use("/", authRouter);

  // 404 — kono route match na korle.
  app.use((_req, res) => {
    res.status(404).json({ success: false, error: { message: "Route not found" } });
  });

  // Global error handler — Express 5 chailei 4-arg signature.
  // Detail shudhu log-e; client-e generic message (stack trace leak na).
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      console.error("[api] unhandled error:", err);
      res
        .status(500)
        .json({ success: false, error: { message: "Internal server error" } });
    },
  );

  return app;
}
