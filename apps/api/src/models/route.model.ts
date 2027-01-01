import { Schema, model, type InferSchemaType } from "mongoose";

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

// Route stop — station ref + ordered sequence; times optional, dayOffset overnight journey er jonno.
const routeStopSchema = new Schema(
  {
    stationId: {
      type: Schema.Types.ObjectId,
      ref: "Station",
      required: true,
    },
    stopOrder: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "stopOrder must be an integer",
      },
    },
    arrivalTime: {
      type: String,
      match: [timePattern, "arrivalTime must be HH:mm"],
    },
    departureTime: {
      type: String,
      match: [timePattern, "departureTime must be HH:mm"],
    },
    dayOffset: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "dayOffset must be an integer",
      },
    },
    distanceKm: { type: Number, min: 0 },
  },
  { _id: false },
);

// Route — ordered stops; service layer train/route compatibility enforce korbe.
const routeSchema = new Schema(
  {
    trainId: {
      type: Schema.Types.ObjectId,
      ref: "Train",
      required: true,
      index: true,
    },
    stops: {
      type: [routeStopSchema],
      required: true,
      validate: {
        validator: (stops: { stopOrder: number }[]) => stops.length >= 2,
        message: "Route needs at least two stops",
      },
    },
  },
  { timestamps: true, versionKey: false },
);

// Stops er order duplicate/ulta hole save block — service chara o data safe thake.
routeSchema.pre("validate", function () {
  const stops = this.stops ?? [];
  for (let i = 1; i < stops.length; i += 1) {
    if (stops[i].stopOrder <= stops[i - 1].stopOrder) {
      this.invalidate(
        "stops",
        "stopOrder must be unique and strictly increasing",
      );
      return;
    }
  }
});

export type Route = InferSchemaType<typeof routeSchema>;
export const RouteModel = model("Route", routeSchema, "routes");
