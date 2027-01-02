import { Router, type Request } from "express";

import { requireAuth } from "../../middleware/authentication/require-auth.js";
import { requireRole } from "../../middleware/authentication/require-role.js";
import { rateLimit } from "../../middleware/rate-limit.js";
import { ROLES } from "../../utils/constants.js";
import { AppError } from "../../utils/http-error.js";
import { sendOk } from "../../utils/response.js";
import { parseInput } from "../../utils/validation.js";
import { bookingIdParamsSchema, createBookingSchema } from "./booking.schema.js";
import {
  cancelBooking,
  createBooking,
  getBooking,
  listBookings,
} from "./booking.service.js";

// Passenger booking routes — every handlers resolves ownership from the session user.
export const bookingRouter = Router();

bookingRouter.use("/bookings", requireAuth, requireRole(ROLES.PASSENGER));

// Per-passenger rate limits — session is already verified above.
function passengerLimitKey(req: Request): string {
  return req.user?.id ?? req.ip ?? "unknown";
}

const createBookingLimiter = rateLimit({
  windowMs: 10 * 60_000,
  max: 10,
  key: passengerLimitKey,
});

const cancelBookingLimiter = rateLimit({
  windowMs: 10 * 60_000,
  max: 20,
  key: passengerLimitKey,
});

function actorId(req: Request): string {
  if (!req.user?.id) throw new AppError("Authentication required", 401);
  return req.user.id;
}

bookingRouter.post("/bookings", createBookingLimiter, async (req, res) => {
  const body = parseInput(createBookingSchema, req.body);
  const result = await createBooking(actorId(req), body);
  sendOk(res, result.booking, result.created ? 201 : 200);
});

bookingRouter.get("/bookings", async (req, res) => {
  sendOk(res, await listBookings(actorId(req)));
});

bookingRouter.get("/bookings/:id", async (req, res) => {
  const { id } = parseInput(bookingIdParamsSchema, req.params);
  sendOk(res, await getBooking(actorId(req), id));
});

bookingRouter.post("/bookings/:id/cancel", cancelBookingLimiter, async (req, res) => {
  const { id } = parseInput(bookingIdParamsSchema, req.params);
  sendOk(res, await cancelBooking(actorId(req), id));
});
