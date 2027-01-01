import { Schema, model, type InferSchemaType } from "mongoose";

import { SCHEDULE_STATUSES } from "../utils/constants.js";

// Per-date train service — train + route refs, timing, status; creator from session.
const scheduleSchema = new Schema(
  {
    trainId: {
      type: Schema.Types.ObjectId,
      ref: "Train",
      required: true,
    },
    routeId: {
      type: Schema.Types.ObjectId,
      ref: "Route",
      required: true,
    },
    serviceDate: { type: Date, required: true },
    departureAt: { type: Date, required: true },
    arrivalAt: { type: Date, required: true },
    status: {
      type: String,
      enum: SCHEDULE_STATUSES,
      default: "SCHEDULED",
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
    },
  },
  { timestamps: true, versionKey: false },
);

scheduleSchema.index({ serviceDate: 1, trainId: 1 });
scheduleSchema.index({ routeId: 1, serviceDate: 1, status: 1 });

// Arrival departure er age/equal hole invalid; overnight journey arrivalAt next day hobe.
scheduleSchema.pre("validate", function () {
  if (
    this.departureAt &&
    this.arrivalAt &&
    this.arrivalAt.getTime() <= this.departureAt.getTime()
  ) {
    this.invalidate("arrivalAt", "arrivalAt must be after departureAt");
  }
});

export type Schedule = InferSchemaType<typeof scheduleSchema>;
export const ScheduleModel = model("Schedule", scheduleSchema, "schedules");
