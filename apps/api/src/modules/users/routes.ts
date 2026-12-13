import { Router } from "express";

import { db } from "../../config/db.js";
import { sendError, sendOk } from "../../utils/response.js";

export const usersRouter = Router();

/**
 * GET /api/v1/users/test
 * Ki: "users" collection theke shob document read kore return kore.
 * Keno: notun setup e route → DB query → response chain ki kaj kore — eta
 *       prove korar jonno basic connectivity test.
 * Kivabe: shared `db` (config/db.ts) theke collection read, envelope-e wrap.
 * NOTE: temporary test route — real auth-guarded users API A4 te ashbe,
 *       tokhon eta protect ba remove korte hobe.
 */
usersRouter.get("/test", async (_req, res) => {
  try {
    const users = await db.collection("user").find().toArray();
    sendOk(res, users);
  } catch (err) {
    // Detail shudhu server log-e (data leak na), client-e generic message.
    console.error("[api] GET /users/test failed:", err);
    sendError(res, "Could not read the users collection", 500);
  }
});
// dedv vcrf cmtm cvaz
