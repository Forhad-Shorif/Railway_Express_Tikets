import mongoose, { Types } from "mongoose";

import { connectMongoose } from "../config/mongoose.js";
import {
  DistrictModel,
  RouteModel,
  ScheduleModel,
  SeatInventoryModel,
  StationModel,
  TrainModel,
} from "../models/index.js";
import {
  addDaysToDateString,
  buildDhakaDateTime,
  getDhakaDateString,
} from "../utils/railway.js";
import {
  SEED_DISTRICTS,
  SEED_STATIONS,
  SEED_TRAIN_ROUTES,
  SEED_UPCOMING_DAYS,
} from "./seed-data.js";

// Stable system actor for seeded schedules (no real user account is involved).
const SEED_ACTOR_ID = new Types.ObjectId("64b000000000000000000001");

// Upserts districts, stations, trains, routes and their future schedules/inventories.
// Idempotent: rerunning updates master data and adds only missing dated schedules.
async function seedRailwayData() {
  const districtIds = new Map<string, Types.ObjectId>();

  for (const district of SEED_DISTRICTS) {
    const doc = await DistrictModel.findOneAndUpdate(
      { nameEn: district.nameEn },
      { $set: { ...district, isActive: true } },
      { upsert: true, returnDocument: "after" },
    );
    districtIds.set(district.nameEn, doc._id);
  }

  const stationIds = new Map<string, Types.ObjectId>();
  for (const station of SEED_STATIONS) {
    const districtId = districtIds.get(station.district);
    if (!districtId) throw new Error(`Missing seed district: ${station.district}`);

    const doc = await StationModel.findOneAndUpdate(
      { stationCode: station.stationCode },
      {
        $set: {
          nameEn: station.nameEn,
          nameBn: station.nameBn,
          stationCode: station.stationCode,
          districtId,
          division: station.division,
          isActive: true,
        },
      },
      { upsert: true, returnDocument: "after" },
    );
    stationIds.set(station.stationCode, doc._id);
  }

  const today = getDhakaDateString();
  let scheduleCount = 0;
  let inventoryCount = 0;

  for (const item of SEED_TRAIN_ROUTES) {
    const coachTypes = item.classes.map((coach) => coach.coachType);
    const train = await TrainModel.findOneAndUpdate(
      { trainNumber: item.trainNumber },
      {
        $set: {
          nameEn: item.nameEn,
          nameBn: item.nameBn,
          trainType: item.trainType,
          coachTypes,
          isActive: true,
        },
        $setOnInsert: { trainNumber: item.trainNumber },
      },
      { upsert: true, returnDocument: "after" },
    );

    const stops = item.stops.map((stop) => {
      const stationId = stationIds.get(stop.stationCode);
      if (!stationId) throw new Error(`Missing seed station: ${stop.stationCode}`);
      return {
        stationId,
        stopOrder: stop.stopOrder,
        arrivalTime: stop.arrivalTime,
        departureTime: stop.departureTime,
        dayOffset: stop.dayOffset,
        distanceKm: stop.distanceKm,
      };
    });

    const route = await RouteModel.findOneAndUpdate(
      { trainId: train._id },
      { $set: { trainId: train._id, stops } },
      { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
    );

    const firstStop = stops[0];
    const lastStop = stops[stops.length - 1];

    for (let offset = 0; offset <= SEED_UPCOMING_DAYS; offset += 1) {
      const dateString = addDaysToDateString(today, offset);
      const serviceDate = new Date(`${dateString}T00:00:00.000Z`);
      const departureAt = buildDhakaDateTime(
        dateString,
        firstStop.departureTime ?? "00:00",
        firstStop.dayOffset,
      );
      const arrivalAt = buildDhakaDateTime(
        dateString,
        lastStop.arrivalTime ?? "00:00",
        lastStop.dayOffset,
      );

      const schedule = await ScheduleModel.findOneAndUpdate(
        { trainId: train._id, routeId: route._id, serviceDate },
        {
          $setOnInsert: {
            trainId: train._id,
            routeId: route._id,
            serviceDate,
            departureAt,
            arrivalAt,
            status: "SCHEDULED",
            createdBy: SEED_ACTOR_ID,
          },
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      );
      scheduleCount += 1;

      for (const coach of item.classes) {
        await SeatInventoryModel.findOneAndUpdate(
          { scheduleId: schedule._id, coachType: coach.coachType },
          {
            $setOnInsert: {
              scheduleId: schedule._id,
              coachType: coach.coachType,
              totalSeats: coach.totalSeats,
              availableSeats: coach.totalSeats,
              fare: coach.fullRouteFare,
              version: 0,
            },
          },
          { upsert: true, setDefaultsOnInsert: true },
        );
        inventoryCount += 1;
      }
    }
  }

  console.log(
    JSON.stringify({
      districts: SEED_DISTRICTS.length,
      stations: SEED_STATIONS.length,
      trains: SEED_TRAIN_ROUTES.length,
      schedulesChecked: scheduleCount,
      inventoriesChecked: inventoryCount,
    }),
  );
}

// CLI entrypoint — ensures the DB connection is truly ready before seeding.
async function main() {
  await connectMongoose();
  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB connection is not ready; seed aborted");
  }
  await seedRailwayData();
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error("[seed] failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
