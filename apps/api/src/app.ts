import express from "express";
import cors from "cors";

// Express app factory — /health diye server lage, later phase e modules add hobe.
// Why factory: test e app ke listen na kore directly import kora jay.
export function createApp() {
  const app = express();

  // CORS: exact web origin allowlist + credentials (wildcard allowed na).
  app.use(
    cors({
      origin: process.env.WEB_ORIGIN || "http://localhost:3000",
      credentials: true,
    }),
  );

  // JSON body limit — boro payload diye server choke howa rokhte.
  app.use(express.json({ limit: "100kb" }));

  // Health check: server ki chole na ba check korar jonno simple endpoint.
  app.get("/health", (_req, res) => {
    res.json({ success: true, service: "railway-api" });
  });

  return app;
}
