import { Schema, model, type InferSchemaType } from "mongoose";

import { TICKET_STATUSES } from "../utils/constants.js";

// Issued ticket — confirmed booking er por service create korbe; snapshot display-safe data.
const ticketSchema = new Schema(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },
    ticketNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    issuedAt: { type: Date, required: true, default: Date.now },
    status: {
      type: String,
      enum: TICKET_STATUSES,
      default: "ISSUED",
      required: true,
    },
    snapshot: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, versionKey: false },
);

export type Ticket = InferSchemaType<typeof ticketSchema>;
export const TicketModel = model("Ticket", ticketSchema, "tickets");
