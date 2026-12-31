import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";

import { auth } from "../../config/auth.js";
import { sendError } from "../../utils/response.js";

/**
 * Session check middleware — Better Auth er signed cookie check kore.
 * Ki: request er cookie theke live session ano, thakle `req.user` e boshay.
 * Keno: sob protected REST route e ekta jaygay authentication, bar bar na.
 * Kivabe: `auth.api.getSession` node headers e convert kore call hoy;
 * session na thakle 401, error hole next(err) → global error handler.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session?.user) {
      sendError(res, "Authentication required", 401);
      return;
    }

    // Suspended account — session thakleo protected route block.
    if (session.user.status === "suspended") {
      sendError(res, "Your account has been suspended", 403);
      return;
    }

    req.user = session.user;
    next();
  } catch (err) {
    next(err);
  }
}
