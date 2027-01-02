import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import type { z } from "zod";

import {
  AuditLogModel,
  BookingModel,
  SeatInventoryModel,
  TicketModel,
} from "../../models/index.js";
import { AppError } from "../../utils/http-error.js";
import {
  calculateSegmentFare,
  fromServiceDate,
  getCoachMeta,
} from "../../utils/railway.js";
import { getScheduleSegmentContext } from "../catalog/catalog.service.js";
import type { createBookingSchema } from "./booking.schema.js";

type CreateBookingInput = z.infer<typeof createBookingSchema>;

interface TicketSnapshot {
  bookingCode: string;
  amount: number;
  currency: string;
  passengerCount: number;
  farePerPassenger: number;
  coachType: string;
  coachLabel: string;
  train: { id: string; number: string; nameEn: string; nameBn: string; type: string };
  fromStation: { id: string; code: string; nameEn: string; nameBn: string };
  toStation: { id: string; code: string; nameEn: string; nameBn: string };
  fromStopOrder: number;
  toStopOrder: number;
  journeyDate: string;
  departureAt: string;
  arrivalAt: string;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  passengers: Array<{
    sequence: number;
    fullName: string;
    passengerType: string;
    age: number | null;
    gender: string | null;
    seatNumber: string;
  }>;
  seats: string[];
}

interface BookingLike {
  _id: Types.ObjectId;
  bookingCode: string;
  userId: Types.ObjectId;
  scheduleId: Types.ObjectId;
  fromStationId: Types.ObjectId;
  toStationId: Types.ObjectId;
  journeyDate: Date;
  passengers: Array<{
    sequence: number;
    fullName: string;
    passengerType: string;
    age?: number | null;
    gender?: string | null;
  }>;
  seatAssignments: Array<{
    passengerSequence: number;
    coachType: string;
    seatNumber: string;
  }>;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TicketLike {
  _id: Types.ObjectId;
  bookingId: Types.ObjectId;
  ticketNumber: string;
  issuedAt: Date;
  status: string;
  snapshot: TicketSnapshot;
}

type BookingAuditAction = "booking.created" | "booking.cancelled";

// Append-only booking audit trail: references/amounts only, never passenger PII.
async function writeBookingAudit(
  userId: Types.ObjectId,
  action: BookingAuditAction,
  booking: {
    _id: Types.ObjectId;
    bookingCode: string;
    status: string;
    paymentStatus: string;
    amount: number;
    scheduleId: Types.ObjectId;
    passengers: unknown[];
    seatAssignments: Array<{ coachType: string }>;
  },
): Promise<void> {
  try {
    await AuditLogModel.create({
      actorUserId: userId,
      action,
      entityType: "booking",
      entityId: String(booking._id),
      metadata: {
        bookingCode: booking.bookingCode,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        amount: booking.amount,
        passengerCount: booking.passengers.length,
        scheduleId: String(booking.scheduleId),
        coachType: booking.seatAssignments[0]?.coachType ?? "",
      },
    });
  } catch (error) {
    // The booking is already committed at this point; log the audit gap without failing the response.
    console.error(
      "[booking] audit write failed:",
      error instanceof Error ? error.message : error,
    );
  }
}

// Validates session user id (Better Auth Mongo user ids are ObjectId hex strings).
function toUserId(actorId: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(actorId)) {
    throw new AppError("Invalid session user", 401);
  }
  return new Types.ObjectId(actorId);
}

// Generates readable unique booking/ticket references.
function generateReference(prefix: string, bytes: number): string {
  return `${prefix}-${randomBytes(bytes).toString("hex").toUpperCase()}`;
}

// Picks the lowest free seat labels for the coach by skipping seats held by active bookings.
async function allocateSeatLabels(
  scheduleId: Types.ObjectId,
  coachType: string,
  coachCode: string,
  totalSeats: number,
  count: number,
): Promise<string[]> {
  const active = (await BookingModel.find({
    scheduleId,
    status: { $in: ["CONFIRMED", "PENDING_PAYMENT"] },
  })
    .select("seatAssignments")
    .lean()) as Array<{
    seatAssignments?: Array<{ coachType: string; seatNumber: string }>;
  }>;

  const used = new Set<string>();
  for (const booking of active) {
    for (const seat of booking.seatAssignments ?? []) {
      if (seat.coachType === coachType) used.add(seat.seatNumber);
    }
  }

  const seats: string[] = [];
  for (let index = 1; index <= totalSeats && seats.length < count; index += 1) {
    const label = `${coachCode}-${index}`;
    if (!used.has(label)) seats.push(label);
  }
  return seats;
}

// Returns inventory seats to the pool exactly once after rollback/cancellation.
async function releaseInventory(
  scheduleId: Types.ObjectId,
  coachType: string,
  count: number,
): Promise<void> {
  const result = await SeatInventoryModel.updateOne(
    {
      scheduleId,
      coachType,
      $expr: { $lte: [{ $add: ["$availableSeats", count] }, "$totalSeats"] },
    },
    { $inc: { availableSeats: count, version: 1 } },
  );
  if (result.matchedCount === 0) {
    throw new AppError("Seat inventory could not be released", 500);
  }
}

// True for Mongo duplicate-key errors from unique indexes.
function isDuplicateKeyError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; errorResponse?: { code?: unknown } };
  return candidate.code === 11000 || candidate.errorResponse?.code === 11000;
}

// Formats bookings for API responses; ticket snapshot is the immutable display source.
async function formatBookings(bookings: BookingLike[]) {
  if (bookings.length === 0) return [];

  const tickets = (await TicketModel.find({
    bookingId: { $in: bookings.map((booking) => booking._id) },
  })
    .sort({ issuedAt: -1 })
    .lean()) as unknown as TicketLike[];

  const ticketByBooking = new Map<string, TicketLike>();
  for (const ticket of tickets) {
    const key = String(ticket.bookingId);
    if (!ticketByBooking.has(key)) ticketByBooking.set(key, ticket);
  }

  return bookings.map((booking) => {
    const ticket = ticketByBooking.get(String(booking._id));
    const snapshot = ticket?.snapshot;

    const fallbackPassengers = booking.passengers.map((passenger) => {
      const assignment = booking.seatAssignments.find(
        (seat) => seat.passengerSequence === passenger.sequence,
      );
      return {
        sequence: passenger.sequence,
        fullName: passenger.fullName,
        passengerType: passenger.passengerType,
        age: passenger.age ?? null,
        gender: passenger.gender ?? null,
        seatNumber: assignment?.seatNumber ?? "",
      };
    });

    return {
      id: String(booking._id),
      bookingCode: booking.bookingCode,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      amount: booking.amount,
      currency: "BDT",
      journeyDate:
        snapshot?.journeyDate ?? fromServiceDate(booking.journeyDate),
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
      train: snapshot?.train ?? {
        id: "",
        number: "",
        nameEn: "Train",
        nameBn: "",
        type: "",
      },
      fromStation: snapshot?.fromStation ?? {
        id: String(booking.fromStationId),
        code: "",
        nameEn: "",
        nameBn: "",
      },
      toStation: snapshot?.toStation ?? {
        id: String(booking.toStationId),
        code: "",
        nameEn: "",
        nameBn: "",
      },
      coachType: snapshot?.coachType ?? booking.seatAssignments[0]?.coachType ?? "",
      coachLabel:
        snapshot?.coachLabel ??
        getCoachMeta(booking.seatAssignments[0]?.coachType ?? "").label,
      departureAt: snapshot?.departureAt ?? null,
      arrivalAt: snapshot?.arrivalAt ?? null,
      departureTime: snapshot?.departureTime ?? "",
      arrivalTime: snapshot?.arrivalTime ?? "",
      arrivalDayOffset: snapshot?.arrivalDayOffset ?? 0,
      durationMinutes: snapshot?.durationMinutes ?? 0,
      farePerPassenger:
        snapshot?.farePerPassenger ??
        Math.round(booking.amount / Math.max(1, booking.passengers.length)),
      passengers: snapshot?.passengers ?? fallbackPassengers,
      seats:
        snapshot?.seats ??
        booking.seatAssignments.map((assignment) => assignment.seatNumber),
      ticket: ticket
        ? {
            id: String(ticket._id),
            ticketNumber: ticket.ticketNumber,
            issuedAt: ticket.issuedAt,
            status: ticket.status,
          }
        : null,
    };
  });
}

// Creates a booking immediately as CONFIRMED/NOT_REQUIRED (payment gateway deferred),
// reserves inventory atomically and issues a ticket snapshot. Idempotent per user key.
export async function createBooking(actorId: string, input: CreateBookingInput) {
  const userId = toUserId(actorId);
  const passengerCount = input.passengers.length;

  const existing = (await BookingModel.findOne({
    userId,
    idempotencyKey: input.idempotencyKey,
  }).lean()) as unknown as BookingLike | null;
  if (existing) {
    const [booking] = await formatBookings([existing]);
    return { booking, created: false };
  }

  const context = await getScheduleSegmentContext(
    input.scheduleId,
    input.fromStationId,
    input.toStationId,
  );
  if (
    (context.schedule.status !== "SCHEDULED" &&
      context.schedule.status !== "DELAYED") ||
    context.departureAt.getTime() <= Date.now()
  ) {
    throw new AppError("This schedule is not open for booking", 409);
  }

  const inventory = await SeatInventoryModel.findOne({
    scheduleId: context.schedule._id,
    coachType: input.coachType,
  }).lean();
  if (!inventory) {
    throw new AppError("This coach class is not available on the schedule", 400);
  }
  if (inventory.availableSeats < passengerCount) {
    throw new AppError("Not enough seats available for this coach class", 409);
  }

  const farePerPassenger = calculateSegmentFare(
    inventory.fare,
    context.distance.segment,
    context.distance.total,
  );
  const amount = farePerPassenger * passengerCount;

  // Conditional atomic decrement — prevents overbooking under concurrent requests.
  const updatedInventory = await SeatInventoryModel.findOneAndUpdate(
    {
      _id: inventory._id,
      availableSeats: { $gte: passengerCount },
    },
    { $inc: { availableSeats: -passengerCount, version: 1 } },
    { returnDocument: "after" },
  ).lean();
  if (!updatedInventory) {
    throw new AppError("Not enough seats available for this coach class", 409);
  }

  const coachMeta = getCoachMeta(input.coachType);
  const seats = await allocateSeatLabels(
    context.schedule._id,
    input.coachType,
    coachMeta.coachCode,
    updatedInventory.totalSeats,
    passengerCount,
  );
  if (seats.length < passengerCount) {
    await releaseInventory(context.schedule._id, input.coachType, passengerCount);
    throw new AppError("Not enough seats available for this coach class", 409);
  }
  const seatAssignments = seats.map((seatNumber, index) => ({
    passengerSequence: index + 1,
    coachType: input.coachType,
    seatNumber,
  }));
  const passengers = input.passengers.map((passenger, index) => ({
    sequence: index + 1,
    fullName: passenger.fullName,
    passengerType: passenger.passengerType,
    ...(passenger.age !== undefined ? { age: passenger.age } : {}),
    ...(passenger.gender ? { gender: passenger.gender } : {}),
    fareBreakdown: { farePerPassenger, total: farePerPassenger },
  }));

  const bookingCode = generateReference("RW", 5);
  const ticketNumber = generateReference("TKT", 6);

  let booking;
  try {
    booking = await BookingModel.create({
      bookingCode,
      userId,
      scheduleId: context.schedule._id,
      fromStationId: input.fromStationId,
      toStationId: input.toStationId,
      journeyDate: context.schedule.serviceDate,
      passengers,
      seatAssignments,
      amount,
      status: "CONFIRMED",
      paymentStatus: "NOT_REQUIRED",
      idempotencyKey: input.idempotencyKey,
    });
  } catch (error) {
    await releaseInventory(context.schedule._id, input.coachType, passengerCount);
    if (isDuplicateKeyError(error)) {
      const raced = (await BookingModel.findOne({
        userId,
        idempotencyKey: input.idempotencyKey,
      }).lean()) as unknown as BookingLike | null;
      if (raced) {
        const [existingBooking] = await formatBookings([raced]);
        return { booking: existingBooking, created: false };
      }
    }
    throw error;
  }

  const snapshot: TicketSnapshot = {
    bookingCode,
    amount,
    currency: "BDT",
    passengerCount,
    farePerPassenger,
    coachType: input.coachType,
    coachLabel: coachMeta.label,
    train: {
      id: String(context.train._id),
      number: context.train.trainNumber,
      nameEn: context.train.nameEn,
      nameBn: context.train.nameBn,
      type: context.train.trainType,
    },
    fromStation: {
      id: String(context.fromStation._id),
      code: context.fromStation.stationCode,
      nameEn: context.fromStation.nameEn,
      nameBn: context.fromStation.nameBn,
    },
    toStation: {
      id: String(context.toStation._id),
      code: context.toStation.stationCode,
      nameEn: context.toStation.nameEn,
      nameBn: context.toStation.nameBn,
    },
    fromStopOrder: context.fromStop.stopOrder,
    toStopOrder: context.toStop.stopOrder,
    journeyDate: context.serviceDate,
    departureAt: context.departureAt.toISOString(),
    arrivalAt: context.arrivalAt.toISOString(),
    departureTime: context.departureTime,
    arrivalTime: context.arrivalTime,
    arrivalDayOffset: context.arrivalDayOffset,
    durationMinutes: context.durationMinutes,
    passengers: passengers.map((passenger, index) => ({
      sequence: passenger.sequence,
      fullName: passenger.fullName,
      passengerType: passenger.passengerType,
      age: passenger.age ?? null,
      gender: passenger.gender ?? null,
      seatNumber: seats[index],
    })),
    seats,
  };

  try {
    await TicketModel.create({
      bookingId: booking._id,
      ticketNumber,
      issuedAt: new Date(),
      status: "ISSUED",
      snapshot,
    });
  } catch (error) {
    // Standalone MongoDB fallback: undo booking + inventory instead of transactions.
    await BookingModel.deleteOne({ _id: booking._id });
    await releaseInventory(context.schedule._id, input.coachType, passengerCount);
    throw error;
  }

  await writeBookingAudit(userId, "booking.created", {
    _id: booking._id,
    bookingCode: booking.bookingCode,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    amount: booking.amount,
    scheduleId: booking.scheduleId,
    passengers: booking.passengers,
    seatAssignments: booking.seatAssignments,
  });

  const [formatted] = await formatBookings([
    booking.toObject() as unknown as BookingLike,
  ]);
  return { booking: formatted, created: true };
}

// Lists only the authenticated passenger's bookings, newest first.
export async function listBookings(actorId: string) {
  const userId = toUserId(actorId);
  const bookings = (await BookingModel.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()) as unknown as BookingLike[];
  return formatBookings(bookings);
}

// Fetches one owned booking; other users' ids return 404 to avoid leaking existence.
export async function getBooking(actorId: string, bookingId: string) {
  const userId = toUserId(actorId);
  const booking = (await BookingModel.findOne({
    _id: bookingId,
    userId,
  }).lean()) as unknown as BookingLike | null;
  if (!booking) throw new AppError("Booking not found", 404);
  const [formatted] = await formatBookings([booking]);
  return formatted;
}

// Cancels an owned active booking, releases seats once and marks the ticket cancelled.
export async function cancelBooking(actorId: string, bookingId: string) {
  const userId = toUserId(actorId);
  const booking = (await BookingModel.findOne({
    _id: bookingId,
    userId,
  }).lean()) as unknown as BookingLike | null;
  if (!booking) throw new AppError("Booking not found", 404);

  if (booking.status === "CANCELLED") {
    await TicketModel.updateOne(
      { bookingId: booking._id },
      { $set: { status: "CANCELLED" } },
    );
    const [formatted] = await formatBookings([booking]);
    return formatted;
  }
  if (booking.status !== "CONFIRMED" && booking.status !== "PENDING_PAYMENT") {
    throw new AppError("This booking cannot be cancelled", 409);
  }

  const updated = (await BookingModel.findOneAndUpdate(
    {
      _id: booking._id,
      userId,
      status: { $in: ["CONFIRMED", "PENDING_PAYMENT"] },
    },
    { $set: { status: "CANCELLED" } },
    { returnDocument: "after" },
  ).lean()) as unknown as BookingLike | null;

  if (!updated) {
    const fresh = (await BookingModel.findOne({
      _id: booking._id,
      userId,
    }).lean()) as unknown as BookingLike | null;
    if (fresh?.status === "CANCELLED") {
      await TicketModel.updateOne(
        { bookingId: fresh._id },
        { $set: { status: "CANCELLED" } },
      );
      const [formatted] = await formatBookings([fresh]);
      return formatted;
    }
    throw new AppError("This booking could not be cancelled", 409);
  }

  const coachType = updated.seatAssignments[0]?.coachType;
  if (!coachType) {
    await BookingModel.updateOne(
      { _id: updated._id, status: "CANCELLED" },
      { $set: { status: booking.status } },
    );
    throw new AppError("Booking has no seat allocation to release", 409);
  }

  try {
    await releaseInventory(
      updated.scheduleId,
      coachType,
      updated.passengers.length,
    );
  } catch (error) {
    // Restore previous status so a later cancel retry can release seats.
    await BookingModel.updateOne(
      { _id: updated._id, status: "CANCELLED" },
      { $set: { status: booking.status } },
    );
    throw error;
  }

  await TicketModel.updateOne(
    { bookingId: updated._id },
    { $set: { status: "CANCELLED" } },
  );

  await writeBookingAudit(userId, "booking.cancelled", updated);

  const [formatted] = await formatBookings([updated]);
  return formatted;
}
