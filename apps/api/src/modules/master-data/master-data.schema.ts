import { z } from "zod";

// Shared building blocks — strict objects unknown field reject kore.
const objectId = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const name = z.string().trim().min(1, "Required").max(120, "Too long");
const division = z.string().trim().min(1, "Required").max(80, "Too long");
const code = z
  .string()
  .trim()
  .toUpperCase()
  .min(2, "Too short")
  .max(20, "Too long")
  .regex(/^[A-Z0-9-]+$/, "Use letters, numbers or hyphen only");

const listFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  search: z.string().trim().max(80).optional(),
};

const nonEmptyUpdate = (value: Record<string, unknown>) =>
  Object.keys(value).length > 0;

const updateMessage = { message: "At least one field is required" };

// Params — path id always 24-char ObjectId hex.
export const idParamsSchema = z.strictObject({ id: objectId });

// Districts.
const districtObject = z.strictObject({
  nameBn: name,
  nameEn: name,
  division,
  isActive: z.boolean().optional(),
});

export const createDistrictSchema = districtObject;
export const updateDistrictSchema = districtObject
  .partial()
  .refine(nonEmptyUpdate, updateMessage);
export const districtListQuerySchema = z.strictObject(listFields);

// Stations.
const stationObject = z.strictObject({
  nameBn: name,
  nameEn: name,
  stationCode: code,
  districtId: objectId,
  division,
  isActive: z.boolean().optional(),
});

export const createStationSchema = stationObject;
export const updateStationSchema = stationObject
  .partial()
  .refine(nonEmptyUpdate, updateMessage);
export const stationListQuerySchema = z.strictObject({
  ...listFields,
  districtId: objectId.optional(),
});

// Trains.
const coachType = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, "Required")
  .max(30, "Too long");

const trainObject = z.strictObject({
  trainNumber: code,
  nameBn: name,
  nameEn: name,
  trainType: z.string().trim().min(1, "Required").max(80, "Too long"),
  coachTypes: z
    .array(coachType)
    .min(1, "At least one coach type is required")
    .max(20, "Too many coach types")
    .transform((values) => [...new Set(values)]),
  isActive: z.boolean().optional(),
});

export const createTrainSchema = trainObject;
export const updateTrainSchema = trainObject
  .partial()
  .refine(nonEmptyUpdate, updateMessage);
export const trainListQuerySchema = z.strictObject({
  ...listFields,
  trainType: z.string().trim().min(1).max(80).optional(),
});
