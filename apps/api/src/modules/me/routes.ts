import { Router } from "express";

import { requireAuth } from "../../middleware/require-auth.js";
import { sendOk } from "../../utils/response.js";

export const meRouter = Router();

/**
 * GET /api/v1/me
 * Ki: login kora user er safe profile (password/hash chara) return kore.
 * Keno: docs A3 task 7 — session ki actually kaj kore ar role asche kina
 *       ekta protected route diye verify korar jonno.
 * How: requireAuth `req.user` e session user boshay, shetai respond korchi.
 */
meRouter.get("/", requireAuth, (req, res) => {
  sendOk(res, { user: req.user });
});
