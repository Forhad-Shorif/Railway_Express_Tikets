import type { Request, Response } from "express";

import { sendError } from "../utils/response.js";

// What: Kono route match na korle 404 JSON envelope pathay.
// Why: Express default HTML error page client ke dite chai na — web shob
//      response ek-e shape (`{ success, data|error }`) expect kore.
// How: sob route er POR, error handler er AGE mount hobe (app.ts).
export function notFound(_req: Request, res: Response): void {
  sendError(res, "Route not found", 404);
}
