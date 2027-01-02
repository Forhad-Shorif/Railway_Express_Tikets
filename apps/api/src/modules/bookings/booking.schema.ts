import { z } from "zod";

const objectId = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const bookingIdParamsSchema = z.strictObject({ id: objectId });

const passengerInputSchema = z.strictObject({
  fullName: z.string().trim().min(2, "Passenger name is required").max(120),
  passengerType: z
    .enum(["ADULT", "CHILD", "SENIOR", "STUDENT"])
    .default("ADULT"),
  age: z.number().int().min(0).max(120).optional(),
  gender: z.string().trim().max(30).optional(),
});

// Client sends only journey intent + passenger details; fare/status/ticket stay server-side.
export const createBookingSchema = z.strictObject({
  scheduleId: objectId,
  fromStationId: objectId,
  toStationId: objectId,
  coachType: z.string().trim().toUpperCase().min(1).max(30),
  passengers: z
    .array(passengerInputSchema)
    .min(1, "At least one passenger is required")
    .max(8, "At most 8 passengers are allowed"),
  idempotencyKey: z
    .string()
    .trim()
    .min(8, "Invalid idempotency key")
    .max(100)
    .regex(/^[A-Za-z0-9._:-]+$/, "Invalid idempotency key"),
});
