import { Types } from "mongoose";
import type { z } from "zod";

import {
  AuditLogModel,
  DistrictModel,
  StationModel,
  TrainModel,
} from "../../models/index.js";
import { AppError } from "../../utils/http-error.js";
import type {
  createDistrictSchema,
  createStationSchema,
  createTrainSchema,
  districtListQuerySchema,
  stationListQuerySchema,
  trainListQuerySchema,
  updateDistrictSchema,
  updateStationSchema,
  updateTrainSchema,
} from "./master-data.schema.js";

type CreateDistrictInput = z.infer<typeof createDistrictSchema>;
type UpdateDistrictInput = z.infer<typeof updateDistrictSchema>;
type DistrictListQuery = z.infer<typeof districtListQuerySchema>;
type CreateStationInput = z.infer<typeof createStationSchema>;
type UpdateStationInput = z.infer<typeof updateStationSchema>;
type StationListQuery = z.infer<typeof stationListQuerySchema>;
type CreateTrainInput = z.infer<typeof createTrainSchema>;
type UpdateTrainInput = z.infer<typeof updateTrainSchema>;
type TrainListQuery = z.infer<typeof trainListQuerySchema>;

const DISTRICT_FIELDS = "_id nameBn nameEn division isActive createdAt updatedAt";
const STATION_FIELDS =
  "_id nameBn nameEn stationCode districtId division isActive createdAt updatedAt";
const TRAIN_FIELDS =
  "_id trainNumber nameBn nameEn trainType coachTypes isActive createdAt updatedAt";

// What: user-entered text ke safe prefix regex-e convert kore.
// Why: regex metacharacter inject hole ReDoS/over-match; prefix match index use korte pare.
// How: regex special char escape kore `^` anchor diye case-insensitive regex banai.
function prefixRegex(value: string): RegExp {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped}`, "i");
}

// Bounded list response — items + pagination info ek shape-e.
function listResult<T>(items: T[], total: number, page: number, limit: number) {
  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

// Safe audit snapshot — sirf master-data fields, kono secret/PII na.
function districtSnapshot(doc: {
  nameBn: string;
  nameEn: string;
  division: string;
  isActive?: boolean | null;
}) {
  return {
    nameBn: doc.nameBn,
    nameEn: doc.nameEn,
    division: doc.division,
    isActive: doc.isActive,
  };
}

function stationSnapshot(doc: {
  nameBn: string;
  nameEn: string;
  stationCode: string;
  districtId: Types.ObjectId;
  division: string;
  isActive?: boolean | null;
}) {
  return {
    nameBn: doc.nameBn,
    nameEn: doc.nameEn,
    stationCode: doc.stationCode,
    districtId: doc.districtId.toString(),
    division: doc.division,
    isActive: doc.isActive,
  };
}

function trainSnapshot(doc: {
  trainNumber: string;
  nameBn: string;
  nameEn: string;
  trainType: string;
  coachTypes: string[];
  isActive?: boolean | null;
}) {
  return {
    trainNumber: doc.trainNumber,
    nameBn: doc.nameBn,
    nameEn: doc.nameEn,
    trainType: doc.trainType,
    coachTypes: doc.coachTypes,
    isActive: doc.isActive,
  };
}

// Every staff mutation append-only audit log e jay; actor session theke ashe.
async function writeAudit(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown>,
) {
  if (!Types.ObjectId.isValid(actorId)) {
    throw new AppError("Invalid session user", 401);
  }

  await AuditLogModel.create({
    actorUserId: new Types.ObjectId(actorId),
    action,
    entityType,
    entityId,
    metadata,
  });
}

// District reference check — station create/update e valid district lagbe.
async function ensureDistrictExists(districtId: string) {
  const exists = await DistrictModel.exists({ _id: districtId });
  if (!exists) {
    throw new AppError("District not found", 400);
  }
}

export async function listDistricts(query: DistrictListQuery) {
  const filter: Record<string, unknown> = {};
  if (query.isActive !== undefined) filter.isActive = query.isActive;
  if (query.search) {
    const pattern = prefixRegex(query.search);
    filter.$or = [{ nameEn: pattern }, { nameBn: pattern }];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    DistrictModel.find(filter)
      .select(DISTRICT_FIELDS)
      .sort({ nameEn: 1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    DistrictModel.countDocuments(filter),
  ]);

  return listResult(items, total, query.page, query.limit);
}

export async function getDistrict(id: string) {
  const district = await DistrictModel.findById(id).select(DISTRICT_FIELDS).lean();
  if (!district) throw new AppError("District not found", 404);
  return district;
}

export async function createDistrict(
  actorId: string,
  input: CreateDistrictInput,
) {
  const district = await DistrictModel.create(input);
  await writeAudit(
    actorId,
    "DISTRICT_CREATED",
    "District",
    district._id.toString(),
    { after: districtSnapshot(district) },
  );
  return district.toObject();
}

export async function updateDistrict(
  actorId: string,
  id: string,
  input: UpdateDistrictInput,
) {
  const district = await DistrictModel.findById(id);
  if (!district) throw new AppError("District not found", 404);

  const before = districtSnapshot(district);
  district.set(input);
  await district.save();

  await writeAudit(actorId, "DISTRICT_UPDATED", "District", id, {
    before,
    after: districtSnapshot(district),
  });
  return district.toObject();
}

export async function listStations(query: StationListQuery) {
  const filter: Record<string, unknown> = {};
  if (query.isActive !== undefined) filter.isActive = query.isActive;
  if (query.districtId) filter.districtId = query.districtId;
  if (query.search) {
    const pattern = prefixRegex(query.search);
    filter.$or = [
      { stationCode: pattern },
      { nameEn: pattern },
      { nameBn: pattern },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    StationModel.find(filter)
      .select(STATION_FIELDS)
      .sort({ nameEn: 1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    StationModel.countDocuments(filter),
  ]);

  return listResult(items, total, query.page, query.limit);
}

export async function getStation(id: string) {
  const station = await StationModel.findById(id).select(STATION_FIELDS).lean();
  if (!station) throw new AppError("Station not found", 404);
  return station;
}

export async function createStation(actorId: string, input: CreateStationInput) {
  await ensureDistrictExists(input.districtId);

  const station = await StationModel.create({
    ...input,
    districtId: new Types.ObjectId(input.districtId),
  });
  await writeAudit(
    actorId,
    "STATION_CREATED",
    "Station",
    station._id.toString(),
    { after: stationSnapshot(station) },
  );
  return station.toObject();
}

export async function updateStation(
  actorId: string,
  id: string,
  input: UpdateStationInput,
) {
  const station = await StationModel.findById(id);
  if (!station) throw new AppError("Station not found", 404);
  if (input.districtId) await ensureDistrictExists(input.districtId);

  const before = stationSnapshot(station);
  const changes: Record<string, unknown> = { ...input };
  if (input.districtId) {
    changes.districtId = new Types.ObjectId(input.districtId);
  }
  station.set(changes);
  await station.save();

  await writeAudit(actorId, "STATION_UPDATED", "Station", id, {
    before,
    after: stationSnapshot(station),
  });
  return station.toObject();
}

export async function listTrains(query: TrainListQuery) {
  const filter: Record<string, unknown> = {};
  if (query.isActive !== undefined) filter.isActive = query.isActive;
  if (query.trainType) filter.trainType = query.trainType;
  if (query.search) {
    const pattern = prefixRegex(query.search);
    filter.$or = [
      { trainNumber: pattern },
      { nameEn: pattern },
      { nameBn: pattern },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    TrainModel.find(filter)
      .select(TRAIN_FIELDS)
      .sort({ trainNumber: 1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    TrainModel.countDocuments(filter),
  ]);

  return listResult(items, total, query.page, query.limit);
}

export async function getTrain(id: string) {
  const train = await TrainModel.findById(id).select(TRAIN_FIELDS).lean();
  if (!train) throw new AppError("Train not found", 404);
  return train;
}

export async function createTrain(actorId: string, input: CreateTrainInput) {
  const train = await TrainModel.create(input);
  await writeAudit(actorId, "TRAIN_CREATED", "Train", train._id.toString(), {
    after: trainSnapshot(train),
  });
  return train.toObject();
}

export async function updateTrain(
  actorId: string,
  id: string,
  input: UpdateTrainInput,
) {
  const train = await TrainModel.findById(id);
  if (!train) throw new AppError("Train not found", 404);

  const before = trainSnapshot(train);
  train.set(input);
  await train.save();

  await writeAudit(actorId, "TRAIN_UPDATED", "Train", id, {
    before,
    after: trainSnapshot(train),
  });
  return train.toObject();
}
