import { Router } from "express";
import { verifyPassword } from "better-auth/crypto";

import { auth } from "../../config/auth.js";
import { sendOk, sendError } from "../../utils/response.js";

// Auth-er baire je ekta kaj dorkar (login step-1 password dry-check),
// sheta ekhane — Better Auth er built-in endpoint e eta nei.
export const authRouter = Router();

/**
 * POST /verify-password  { email, password }
 * What: Login step-1 e password thik kina shudhu CHECK kore — session banay NA.
 * Why: password+OTP flow-e OTP pathanor age password verify korte hobe;
 *      Better Auth e "check password without login" public endpoint nei.
 * How: internalAdapter theke credential account niye better-auth er nijer
 *      `verifyPassword` (bcrypt/argon hash match) diye check. User missing /
 *      password missing / wrong — EXACT ekta generic error (401), jate
 *      attacker email enumeration korte na pare.
 * Mounted: app.ts root-e → web theke `${API_BASE}/verify-password`.
 */
authRouter.post("/verify-password", async (req, res) => {
  try {
    const { email, password } = (req.body ?? {}) as {
      email?: unknown;
      password?: unknown;
    };

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return sendError(res, "Email and password are required", 400);
    }

    const ctx = await auth.$context;
    const found = await ctx.internalAdapter.findUserByEmail(
      email.trim().toLowerCase(),
      { includeAccounts: true },
    );
    const credential = found?.accounts.find(
      (account) => account.providerId === "credential",
    );

    if (!credential?.password) {
      return sendError(res, "Invalid email or password", 401);
    }

    const ok = await verifyPassword({
      hash: credential.password,
      password,
    });
    if (!ok) {
      return sendError(res, "Invalid email or password", 401);
    }

    return sendOk(res, { valid: true });
  } catch (err) {
    // Detail shudhu server log-e; client-e generic message (stack leak na).
    console.error("[auth] verify-password error:", err);
    return sendError(res, "Could not verify credentials", 500);
  }
});
