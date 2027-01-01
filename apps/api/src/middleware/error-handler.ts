import type { NextFunction, Request, Response } from "express";

import { AppError } from "../utils/http-error.js";
import { sendError } from "../utils/response.js";

// What: Central error handler — sob error ek jaygay theke client-e jay.
// Why: route/service e try/catch boilerplate na likhe `throw new AppError(...)`
//      korle ei handler status + safe message dey; stack/DB detail leak hoy na.
// How: Express 5 async route er rejection nijei ekhane pathay (catchAsync lage
//      na). 4-arg signature (err, req, res, next) thakle Express eta error
//      middleware hisebe dhore.
// Body parser/client error theke safe status bair kore — stack/message leak na.
function getClientErrorStatus(err: unknown): 400 | 413 | null {
  if (!err || typeof err !== "object") return null;

  const candidate = err as {
    status?: unknown;
    statusCode?: unknown;
    type?: unknown;
  };
  const status =
    typeof candidate.status === "number"
      ? candidate.status
      : typeof candidate.statusCode === "number"
        ? candidate.statusCode
        : null;

  if (status === 413 || candidate.type === "entity.too.large") return 413;
  if (status === 400 || candidate.type === "entity.parse.failed") return 400;
  return null;
}

// Mongo unique index duplicate (code 11000) — safe 409, raw key/value leak na.
function isDuplicateKeyError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const candidate = err as {
    code?: unknown;
    errorResponse?: { code?: unknown };
  };
  return candidate.code === 11000 || candidate.errorResponse?.code === 11000;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Known app error — status code onujayi pathay; 5xx hole log kore.
  if (err instanceof AppError) {
    if (err.status >= 500) {
      console.error("[api] error:", err.message);
    }
    sendError(res, err.message, err.status);
    return;
  }

  // Duplicate unique value — client conflict, detail server log-e na.
  if (isDuplicateKeyError(err)) {
    sendError(res, "A record with this value already exists", 409);
    return;
  }

  // Malformed/oversized JSON — Express parser error gulo 4xx, 500 na.
  const clientStatus = getClientErrorStatus(err);
  if (clientStatus) {
    const message =
      clientStatus === 413 ? "Request body too large" : "Invalid JSON body";
    sendError(res, message, clientStatus);
    return;
  }

  // Unknown error — detail shudhu server log-e, client-e generic message.
  console.error("[api] unhandled error:", err);
  sendError(res, "Internal server error", 500);
}
