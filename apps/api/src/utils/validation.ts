import type { ZodType } from "zod";

import { AppError } from "./http-error.js";

/**
 * What: Zod schema diye request input validate/parse kore.
 * Why: route/service e bar bar safeParse boilerplate na likhe ek jaygay
 *      validation; invalid/extra field DB porjonto na jay.
 * How: success hole normalized output return; fail hole first issue er path +
 *      safe message diye AppError(400) throw — client ke raw input leak na.
 */
export function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const issue = result.error.issues[0];
  const path = issue?.path.length ? issue.path.join(".") : "request";
  const message = issue?.message ?? "Invalid input";
  throw new AppError(`${path}: ${message}`, 400);
}
