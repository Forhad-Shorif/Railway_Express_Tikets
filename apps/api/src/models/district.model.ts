import { Schema, model, type InferSchemaType } from "mongoose";

// District reference data — station master ei collection ke reference kore.
const districtSchema = new Schema(
  {
    nameBn: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    division: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

export type District = InferSchemaType<typeof districtSchema>;
export const DistrictModel = model("District", districtSchema, "districts");
