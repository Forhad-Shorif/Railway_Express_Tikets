import { Schema, model, type InferSchemaType } from "mongoose";

// Station master — stationCode unique, district ref active station lookup er jonno.
const stationSchema = new Schema(
  {
    nameBn: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    stationCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    districtId: {
      type: Schema.Types.ObjectId,
      ref: "District",
      required: true,
    },
    division: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

stationSchema.index({ isActive: 1, districtId: 1, nameEn: 1 });

export type Station = InferSchemaType<typeof stationSchema>;
export const StationModel = model("Station", stationSchema, "stations");
