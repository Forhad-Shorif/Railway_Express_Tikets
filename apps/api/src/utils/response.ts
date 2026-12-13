import type { Response } from "express";

// Standard response envelope — MAINTENANCE §9 onujayi sob API response egiye:
//   success  → { success: true,  data }
//   failure  → { success: false, error: { message } }
// Why: frontend ekta shape expect kore, tai error/success duitai same wrapper-e.

/** Success response pathay. */
export function sendOk(res: Response, data: unknown, status = 200): Response {
  return res.status(status).json({ success: true, data });
}

/** Error response pathay. Message client-e, detail server log-e. */
export function sendError(
  res: Response,
  message: string,
  status = 500,
): Response {
  return res.status(status).json({ success: false, error: { message } });
}
