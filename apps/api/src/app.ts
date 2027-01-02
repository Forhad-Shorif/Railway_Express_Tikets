import express from "express";
import cors from "cors";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";

import { auth } from "./config/auth.js";
import { env } from "./config/env.js";
import { apiV1Router } from "./routes/index.js";
import { bookingRouter } from "./modules/bookings/booking.route.js";
import { catalogRouter } from "./modules/catalog/catalog.route.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFound } from "./middleware/not-found.js";

// What: Express app factory — middleware order + route mount ek jaygay.
// Why: server.ts theke listen alada rakha, tai test e app directly import kora jay.
// How: order ta important — cors → Better Auth → json → routes → 404 → error.
export function createApp() {
  const app = express();

  // Express version header off — stack fingerprint leak na.
  app.disable("x-powered-by");

  // 0) Security headers (helmet) — sob response-e nosniff/frame/referrer etc.
  //    CORP cross-origin rakha hoy karon web alada origin (:3000) theke fetch kore.
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  // 1) CORS sabar age: Better Auth handler OPTIONS preflight nijei kore felle
  //    Access-Control-Allow-Origin header thake na (browser block kore), tai
  //    cors() ekhanei lagate hobe. Origin exact — wildcard allowed na.
  app.use(
    cors({
      origin: env.webOrigin,
      credentials: true,
    }),
  );

  // 2) Better Auth handler — express.json() er AGE (Better Auth raw body nijei
  //    parse kore; JSON parser age hole body consume hoye 400/415 dite pare).
  app.use("/api/auth", toNodeHandler(auth));

  // 3) JSON body limit — boro payload diye server choke howa rokhte.
  app.use(express.json({ limit: "100kb" }));

  // Health check — deploy/monitor er simple liveness probe.
  app.get("/health", (_req, res) => {
    res.json({ success: true, service: "railway-api" });
  });

  // 4) Versioned REST modules — public catalog/booking routers live here;
  //    existing auth/master-data modules remain wired through routes/index.ts.
  app.use("/api/v1", catalogRouter);
  app.use("/api/v1", bookingRouter);
  app.use("/api/v1", apiV1Router);

  // 5) Kono route match na → 404 JSON, tarpor central error handler.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
