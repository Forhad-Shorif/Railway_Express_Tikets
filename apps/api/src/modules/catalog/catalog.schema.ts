import { z } from "zod";

const objectId = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const scheduleIdParamsSchema = z.strictObject({ id: objectId });

// Public schedules board query — optional Dhaka calendar date (defaults to today).
export const publicSchedulesQuerySchema = z.strictObject({
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date")
    .optional(),
});

// Public search query — direct routes only, 1–8 passengers, optional class filter.
export const trainSearchQuerySchema = z.strictObject({
  fromStationId: objectId,
  toStationId: objectId,
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date"),
  passengers: z.coerce.number().int().min(1).max(8).default(1),
  coachType: z
    .string()
    .trim()
    .toUpperCase()
    .min(1)
    .max(30)
    .optional(),
});

export const scheduleAvailabilityQuerySchema = z.strictObject({
  fromStationId: objectId,
  toStationId: objectId,
  passengers: z.coerce.number().int().min(1).max(8).default(1),
});
