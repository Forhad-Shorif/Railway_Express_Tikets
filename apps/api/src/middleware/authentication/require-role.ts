import type { NextFunction, Request, Response } from "express";

import type { Role } from "../../utils/constants.js";
import { sendError } from "../../utils/response.js";

// What: Role gate — requireAuth er POR bosate hoi.
// Why: docs A3 onujayi REST route gula role-wise protected; frontend guard
//      shudhu UX, asol authorization server-side ei middleware.
// How: `requireRole(ROLES.ADMIN)` — allowed role set ekbar toiri hoy, tarpor
//      prottek request e req.user.role (session theke) oi set e ache kina dekhe.
export function requireRole(...roles: Role[]) {
  const allowed = new Set<string>(roles);

  return (req: Request, res: Response, next: NextFunction): void => {
    // Session na thakle ekhane ei 401 — route e requireAuth age dile ei case
    // ashe na, tateo safety er jonno rakha (direct use korleo bhul hobe na).
    if (!req.user) {
      sendError(res, "Authentication required", 401);
      return;
    }

    if (!req.user.role || !allowed.has(req.user.role)) {
      sendError(res, "You do not have permission to access this resource", 403);
      return;
    }

    next();
  };
}
