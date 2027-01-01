import { Schema, model, type InferSchemaType } from "mongoose";

// Train master — unique trainNumber; coachTypes MVP te class/capacity list.
const trainSchema = new Schema(
  {
    trainNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    nameBn: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    trainType: { type: String, required: true, trim: true },
    coachTypes: {
      type: [String],
      required: true,
      validate: {
        validator: (value: string[]) => value.length > 0,
        message: "At least one coach type is required",
      },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

trainSchema.index({ isActive: 1, trainType: 1 });

export type Train = InferSchemaType<typeof trainSchema>;
export const TrainModel = model("Train", trainSchema, "trains");
