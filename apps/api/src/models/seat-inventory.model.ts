import { Schema, model, type InferSchemaType } from "mongoose";

// MVP class-level inventory — schedule + coachType unique, version future atomic updates er jonno.
const seatInventorySchema = new Schema(
  {
    scheduleId: {
      type: Schema.Types.ObjectId,
      ref: "Schedule",
      required: true,
    },
    coachType: { type: String, required: true, trim: true, uppercase: true },
    totalSeats: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "totalSeats must be an integer",
      },
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "availableSeats must be an integer",
      },
    },
    fare: { type: Number, required: true, min: 0 },
    version: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false },
);

seatInventorySchema.index({ scheduleId: 1, coachType: 1 }, { unique: true });

// Available seats total er beshi ba negative howa jabe na.
seatInventorySchema.pre("validate", function () {
  if (
    this.totalSeats !== undefined &&
    this.availableSeats !== undefined &&
    this.availableSeats > this.totalSeats
  ) {
    this.invalidate(
      "availableSeats",
      "availableSeats cannot exceed totalSeats",
    );
  }
});

export type SeatInventory = InferSchemaType<typeof seatInventorySchema>;
export const SeatInventoryModel = model(
  "SeatInventory",
  seatInventorySchema,
  "seatInventories",
);
