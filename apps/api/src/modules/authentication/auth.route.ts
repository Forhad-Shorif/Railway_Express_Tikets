import { Router } from "express";
import { verifyPassword } from "better-auth/crypto";

import { auth } from "../../config/auth.js";
import { rateLimit } from "../../middleware/rate-limit.js";
import { sendOk, sendError } from "../../utils/response.js";

// What: authentication module er custom (Better Auth er baire) endpoint.
// Why: signup/signin/reset/OTP sob Better Auth nijei samlay — amader khali
//      "password thik kina check koro" endpoint dorkar (login step-1).
// How: routes/index.ts e `/auth` e mount hoy → `/api/v1/auth/verify-password`.
export const authRouter = Router();

// Brute-force guard — per-IP 20 attempts / 10 minute (memory store).
const verifyPasswordLimiter = rateLimit({
  windowMs: 10 * 60_000,
  max: 20,
});

/**
 * POST /api/v1/auth/verify-password  { email, password }
 * What: Login step-1 e password thik kina shudhu CHECK kore — session banay NA.
 * Why: password+OTP flow-e OTP pathanor age password verify korte hobe;
 *      Better Auth e "check password without login" public endpoint nei.
 * How: internalAdapter theke credential account niye better-auth er nijer
 *      `verifyPassword` (bcrypt/argon hash match) diye check. User missing /
 *      password missing / wrong — EXACT ekta generic error (401), jate
 *      attacker email enumeration korte na pare.
 */
authRouter.post("/verify-password", verifyPasswordLimiter, async (req, res) => {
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

    // Missing credential / suspended account — same generic error (no enumeration).
    const accountStatus = (found?.user as { status?: string } | undefined)?.status;
    if (!credential?.password || accountStatus === "suspended") {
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
