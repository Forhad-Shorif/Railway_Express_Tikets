import { Schema, model, type InferSchemaType } from "mongoose";

import { BOOKING_STATUSES, PAYMENT_STATUSES } from "../utils/constants.js";

// Passenger snapshot — booking confirm er por immutable hisebe treat kora hobe.
const passengerSchema = new Schema(
  {
    sequence: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Passenger sequence must be an integer",
      },
    },
    fullName: { type: String, required: true, trim: true },
    passengerType: { type: String, required: true, trim: true, default: "ADULT" },
    age: { type: Number, min: 0, max: 120 },
    gender: { type: String, trim: true },
    contact: { type: String, trim: true },
    fareBreakdown: { type: Schema.Types.Mixed },
  },
  { _id: false },
);

// Seat assignment — each passenger gets one coach/seat in MVP.
const seatAssignmentSchema = new Schema(
  {
    passengerSequence: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "passengerSequence must be an integer",
      },
    },
    coachType: { type: String, required: true, trim: true, uppercase: true },
    seatNumber: { type: String, required: true, trim: true },
  },
  { _id: false },
);

// Booking aggregate — fare/status server theke set hobe; client input trust kora hobe na.
const bookingSchema = new Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    scheduleId: {
      type: Schema.Types.ObjectId,
      ref: "Schedule",
      required: true,
    },
    fromStationId: {
      type: Schema.Types.ObjectId,
      ref: "Station",
      required: true,
    },
    toStationId: {
      type: Schema.Types.ObjectId,
      ref: "Station",
      required: true,
    },
    journeyDate: { type: Date, required: true },
    passengers: {
      type: [passengerSchema],
      required: true,
      validate: {
        validator: (passengers: unknown[]) =>
          passengers.length >= 1 && passengers.length <= 8,
        message: "A booking needs 1 to 8 passengers",
      },
    },
    seatAssignments: { type: [seatAssignmentSchema], default: [] },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "PENDING_PAYMENT",
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "PENDING",
      required: true,
    },
    idempotencyKey: { type: String, required: true, trim: true },
    expiresAt: { type: Date },
  },
  { timestamps: true, versionKey: false },
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({
  scheduleId: 1,
  fromStationId: 1,
  toStationId: 1,
  status: 1,
});
bookingSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });

// Cross-field rules — unique passenger sequence, station difference, valid seat refs.
bookingSchema.pre("validate", function () {
  const passengers = this.passengers ?? [];
  const passengerSequences = new Set<number>();

  for (const passenger of passengers) {
    if (passengerSequences.has(passenger.sequence)) {
      this.invalidate("passengers", "Passenger sequence must be unique");
      return;
    }
    passengerSequences.add(passenger.sequence);
  }

  if (
    this.fromStationId &&
    this.toStationId &&
    this.fromStationId.equals(this.toStationId)
  ) {
    this.invalidate("toStationId", "From and to stations must differ");
    return;
  }

  const assignedSequences = new Set<number>();
  for (const seat of this.seatAssignments ?? []) {
    if (!passengerSequences.has(seat.passengerSequence)) {
      this.invalidate(
        "seatAssignments",
        "Seat assignment must reference a passenger sequence",
      );
      return;
    }
    if (assignedSequences.has(seat.passengerSequence)) {
      this.invalidate(
        "seatAssignments",
        "Each passenger can have only one seat assignment",
      );
      return;
    }
    assignedSequences.add(seat.passengerSequence);
  }
});

export type Booking = InferSchemaType<typeof bookingSchema>;
export const BookingModel = model("Booking", bookingSchema, "bookings");
