import type { NextFunction, Request, Response } from "express";

import { sendError } from "../utils/response.js";

/**
 * Role gate — requireAuth er pore lagate hoi.
 * Ki: `requireRole("OPERATOR", "ADMIN")` likhe duitai role charle 403.
 * Keno: docs A3 onujayi REST route gula role-wise protected.
 * How: ekta hi middleware factory, jate multiple route e reuse kora jay.
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, "Authentication required", 401);
      return;
    }

    if (!req.user.role || !roles.includes(req.user.role)) {
      sendError(res, "You do not have permission to access this resource", 403);
      return;
    }

    next();
  };
}
