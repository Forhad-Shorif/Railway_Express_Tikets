import { Types } from "mongoose";
import type { z } from "zod";

import {
  RouteModel,
  ScheduleModel,
  SeatInventoryModel,
  StationModel,
  TrainModel,
} from "../../models/index.js";
import { AppError } from "../../utils/http-error.js";
import {
  COACH_CLASSES,
  calculateSegmentFare,
  coachTypeSortIndex,
  formatDhakaTime,
  fromServiceDate,
  getCoachMeta,
  getDhakaDateString,
  getDhakaDayOffset,
  getDurationMinutes,
  buildDhakaDateTime,
  parseDateString,
  toServiceDate,
} from "../../utils/railway.js";
import type {
  publicSchedulesQuerySchema,
  scheduleAvailabilityQuerySchema,
  trainSearchQuerySchema,
} from "./catalog.schema.js";

type TrainSearchQuery = z.infer<typeof trainSearchQuerySchema>;
type AvailabilityQuery = z.infer<typeof scheduleAvailabilityQuerySchema>;
type PublicSchedulesQuery = z.infer<typeof publicSchedulesQuerySchema>;

interface RouteStopLike {
  stationId: Types.ObjectId;
  stopOrder: number;
  arrivalTime?: string | null;
  departureTime?: string | null;
  dayOffset?: number | null;
  distanceKm?: number | null;
}

// Locates the requested segment inside an ordered route; null means the route does not serve it.
function findSegment(stops: RouteStopLike[], fromStationId: string, toStationId: string) {
  const ordered = [...stops].sort((a, b) => a.stopOrder - b.stopOrder);
  const fromIndex = ordered.findIndex((stop) => String(stop.stationId) === fromStationId);
  const toIndex = ordered.findIndex((stop) => String(stop.stationId) === toStationId);
  if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) return null;
  return {
    ordered,
    fromIndex,
    toIndex,
    fromStop: ordered[fromIndex],
    toStop: ordered[toIndex],
  };
}

// Converts route stop times into real departure/arrival instants for one service date.
function buildSegmentTiming(
  serviceDate: Date,
  fromStop: RouteStopLike,
  toStop: RouteStopLike,
) {
  const dateString = fromServiceDate(serviceDate);
  const departureTime = fromStop.departureTime ?? fromStop.arrivalTime ?? "00:00";
  const arrivalTime = toStop.arrivalTime ?? toStop.departureTime ?? "00:00";
  const departureAt = buildDhakaDateTime(
    dateString,
    departureTime,
    fromStop.dayOffset ?? 0,
  );
  const arrivalAt = buildDhakaDateTime(dateString, arrivalTime, toStop.dayOffset ?? 0);
  return {
    departureAt,
    arrivalAt,
    departureTime: formatDhakaTime(departureAt),
    arrivalTime: formatDhakaTime(arrivalAt),
    arrivalDayOffset: getDhakaDayOffset(serviceDate, arrivalAt),
    durationMinutes: getDurationMinutes(departureAt, arrivalAt),
  };
}

// Computes segment and full-route distance; falls back to stop-order ratio if km is missing.
function getSegmentDistance(ordered: RouteStopLike[], fromIndex: number, toIndex: number) {
  const first = ordered[0];
  const last = ordered[ordered.length - 1];
  const fromStop = ordered[fromIndex];
  const toStop = ordered[toIndex];
  const totalKm = (last.distanceKm ?? 0) - (first.distanceKm ?? 0);
  const segmentKm = (toStop.distanceKm ?? 0) - (fromStop.distanceKm ?? 0);
  if (totalKm > 0 && segmentKm > 0) {
    return { total: totalKm, segment: segmentKm };
  }
  return {
    total: Math.max(1, last.stopOrder - first.stopOrder),
    segment: Math.max(1, toStop.stopOrder - fromStop.stopOrder),
  };
}

// Small public-safe station object reused in every catalog/search response.
function stationView(station: {
  _id: Types.ObjectId;
  stationCode: string;
  nameEn: string;
  nameBn: string;
}) {
  return {
    id: String(station._id),
    code: station.stationCode,
    nameEn: station.nameEn,
    nameBn: station.nameBn,
  };
}

// Loads one schedule and its route/train/segment details; shared by availability and booking.
export async function getScheduleSegmentContext(
  scheduleId: string,
  fromStationId: string,
  toStationId: string,
) {
  if (fromStationId === toStationId) {
    throw new AppError("Origin and destination stations must differ", 400);
  }

  const schedule = await ScheduleModel.findById(scheduleId).lean();
  if (!schedule) throw new AppError("Schedule not found", 404);

  const [train, route, fromStation, toStation] = await Promise.all([
    TrainModel.findById(schedule.trainId).lean(),
    RouteModel.findById(schedule.routeId).lean(),
    StationModel.findById(fromStationId).lean(),
    StationModel.findById(toStationId).lean(),
  ]);

  if (!train || !train.isActive || !route) {
    throw new AppError("Schedule is not available", 404);
  }
  if (
    !fromStation ||
    !toStation ||
    !fromStation.isActive ||
    !toStation.isActive
  ) {
    throw new AppError("Station not found", 404);
  }

  const segment = findSegment(route.stops, fromStationId, toStationId);
  if (!segment) {
    throw new AppError("Origin and destination are not on this route", 400);
  }

  const timing = buildSegmentTiming(
    schedule.serviceDate,
    segment.fromStop,
    segment.toStop,
  );
  const distance = getSegmentDistance(
    segment.ordered,
    segment.fromIndex,
    segment.toIndex,
  );

  return {
    schedule,
    train,
    route,
    fromStation,
    toStation,
    ...segment,
    ...timing,
    serviceDate: fromServiceDate(schedule.serviceDate),
    distance,
  };
}

// Public home catalog — active stations, canonical coach classes and popular direct corridors.
export async function getPublicCatalog() {
  const [stations, trains, routes] = await Promise.all([
    StationModel.find({ isActive: true })
      .select("nameEn nameBn stationCode division")
      .sort({ nameEn: 1 })
      .lean(),
    TrainModel.find({ isActive: true })
      .select("trainNumber nameEn nameBn trainType coachTypes isActive")
      .sort({ trainNumber: 1 })
      .lean(),
    RouteModel.find().sort({ createdAt: 1 }).lean(),
  ]);

  const stationMap = new Map(stations.map((station) => [String(station._id), station]));
  const trainIds = trains.map((train) => train._id);
  const now = new Date();
  const today = getDhakaDateString(now);

  const upcomingSchedules = await ScheduleModel.find({
    trainId: { $in: trainIds },
    serviceDate: { $gte: toServiceDate(today) },
    status: { $in: ["SCHEDULED", "DELAYED"] },
  })
    .sort({ serviceDate: 1, departureAt: 1 })
    .lean();

  const nextScheduleByTrain = new Map<string, (typeof upcomingSchedules)[number]>();
  for (const schedule of upcomingSchedules) {
    const key = String(schedule.trainId);
    if (!nextScheduleByTrain.has(key)) nextScheduleByTrain.set(key, schedule);
  }

  const scheduleIds = [...nextScheduleByTrain.values()].map((schedule) => schedule._id);
  const inventories = await SeatInventoryModel.find({
    scheduleId: { $in: scheduleIds },
  })
    .select("scheduleId coachType fare availableSeats totalSeats")
    .lean();

  const inventoriesBySchedule = new Map<string, typeof inventories>();
  for (const inventory of inventories) {
    const key = String(inventory.scheduleId);
    const list = inventoriesBySchedule.get(key) ?? [];
    list.push(inventory);
    inventoriesBySchedule.set(key, list);
  }

  const trainMap = new Map(trains.map((train) => [String(train._id), train]));
  const routeByTrain = new Map(routes.map((route) => [String(route.trainId), route]));
  const seenCorridors = new Set<string>();
  const popularRoutes: Array<Record<string, unknown>> = [];

  for (const train of trains) {
    if (popularRoutes.length >= 4) break;
    const route = routeByTrain.get(String(train._id));
    if (!route) continue;

    const ordered = [...route.stops].sort((a, b) => a.stopOrder - b.stopOrder);
    if (ordered.length < 2) continue;

    const fromStation = stationMap.get(String(ordered[0].stationId));
    const toStation = stationMap.get(String(ordered[ordered.length - 1].stationId));
    if (!fromStation || !toStation) continue;

    const corridorKey = `${fromStation.stationCode}-${toStation.stationCode}`;
    if (seenCorridors.has(corridorKey)) continue;

    const schedule = nextScheduleByTrain.get(String(train._id));
    if (!schedule) continue;

    const classInventories = (inventoriesBySchedule.get(String(schedule._id)) ?? [])
      .filter((inventory) => inventory.availableSeats > 0)
      .sort((a, b) => a.fare - b.fare);
    if (classInventories.length === 0) continue;

    const cheapest = classInventories[0];
    const coachMeta = getCoachMeta(cheapest.coachType);
    const durationMinutes = getDurationMinutes(schedule.departureAt, schedule.arrivalAt);
    const firstStop = ordered[0];
    const lastStop = ordered[ordered.length - 1];

    seenCorridors.add(corridorKey);
    popularRoutes.push({
      id: `${String(train._id)}-${corridorKey.toLowerCase()}`,
      corridorKey,
      train: {
        id: String(train._id),
        number: train.trainNumber,
        nameEn: train.nameEn,
        nameBn: train.nameBn,
      },
      fromStation: stationView(fromStation),
      toStation: stationView(toStation),
      departureTime: formatDhakaTime(schedule.departureAt),
      arrivalTime: formatDhakaTime(schedule.arrivalAt),
      arrivalDayOffset: getDhakaDayOffset(schedule.serviceDate, schedule.arrivalAt),
      durationMinutes,
      fare: cheapest.fare,
      coachType: coachMeta.code,
      coachLabel: coachMeta.label,
      fullRouteDistanceKm: (lastStop.distanceKm ?? 0) - (firstStop.distanceKm ?? 0),
    });
  }

  return {
    timezone: "Asia/Dhaka",
    stations: stations.map((station) => ({
      ...stationView(station),
      division: station.division,
    })),
    coachClasses: COACH_CLASSES.map(({ code, label, shortLabel }) => ({
      code,
      label,
      shortLabel,
    })),
    popularRoutes,
    summary: {
      stations: stations.length,
      trains: trains.length,
      routes: routes.length,
    },
  };
}

// Public direct-train search for one date — never fabricates connections.
export async function searchTrains(query: TrainSearchQuery) {
  if (query.fromStationId === query.toStationId) {
    throw new AppError("Origin and destination stations must differ", 400);
  }

  const journeyDate = parseDateString(query.date);
  const today = getDhakaDateString();
  if (journeyDate < today) {
    throw new AppError("Journey date cannot be in the past", 400);
  }

  const [fromStation, toStation] = await Promise.all([
    StationModel.findOne({ _id: query.fromStationId, isActive: true }).lean(),
    StationModel.findOne({ _id: query.toStationId, isActive: true }).lean(),
  ]);
  if (!fromStation || !toStation) {
    throw new AppError("Station not found", 404);
  }

  const schedules = await ScheduleModel.find({
    serviceDate: toServiceDate(journeyDate),
    status: { $in: ["SCHEDULED", "DELAYED"] },
  })
    .sort({ departureAt: 1 })
    .lean();

  const queryView = {
    fromStation: stationView(fromStation),
    toStation: stationView(toStation),
    journeyDate,
    passengers: query.passengers,
    coachType: query.coachType ?? null,
  };

  if (schedules.length === 0) {
    return { query: queryView, results: [] };
  }

  const trainIds = [...new Set(schedules.map((schedule) => String(schedule.trainId)))];
  const routeIds = [...new Set(schedules.map((schedule) => String(schedule.routeId)))];
  const scheduleIds = schedules.map((schedule) => schedule._id);

  const [trains, routes, inventories] = await Promise.all([
    TrainModel.find({ _id: { $in: trainIds }, isActive: true }).lean(),
    RouteModel.find({ _id: { $in: routeIds } }).lean(),
    SeatInventoryModel.find({ scheduleId: { $in: scheduleIds } }).lean(),
  ]);

  const trainMap = new Map(trains.map((train) => [String(train._id), train]));
  const routeMap = new Map(routes.map((route) => [String(route._id), route]));
  const inventoryMap = new Map<string, typeof inventories>();
  for (const inventory of inventories) {
    const key = String(inventory.scheduleId);
    const list = inventoryMap.get(key) ?? [];
    list.push(inventory);
    inventoryMap.set(key, list);
  }

  const allStopStationIds = routes.flatMap((route) =>
    route.stops.map((stop) => String(stop.stationId)),
  );
  const stopStations = await StationModel.find({
    _id: { $in: [...new Set(allStopStationIds)] },
    isActive: true,
  }).lean();
  const stopStationMap = new Map(
    stopStations.map((station) => [String(station._id), station]),
  );

  const now = Date.now();
  const results: Array<Record<string, unknown>> = [];

  for (const schedule of schedules) {
    const train = trainMap.get(String(schedule.trainId));
    const route = routeMap.get(String(schedule.routeId));
    if (!train || !route) continue;

    const segment = findSegment(route.stops, query.fromStationId, query.toStationId);
    if (!segment) continue;

    const timing = buildSegmentTiming(
      schedule.serviceDate,
      segment.fromStop,
      segment.toStop,
    );
    if (timing.departureAt.getTime() <= now) continue;

    const scheduleInventories = inventoryMap.get(String(schedule._id)) ?? [];
    const classes = scheduleInventories
      .filter((inventory) => {
        const matchesClass =
          !query.coachType || inventory.coachType === query.coachType;
        return matchesClass && inventory.availableSeats > 0;
      })
      .sort((a, b) => coachTypeSortIndex(a.coachType) - coachTypeSortIndex(b.coachType))
      .map((inventory) => {
        const distance = getSegmentDistance(
          segment.ordered,
          segment.fromIndex,
          segment.toIndex,
        );
        const farePerPassenger = calculateSegmentFare(
          inventory.fare,
          distance.segment,
          distance.total,
        );
        return {
          coachType: inventory.coachType,
          coachLabel: getCoachMeta(inventory.coachType).label,
          farePerPassenger,
          totalFare: farePerPassenger * query.passengers,
          availableSeats: inventory.availableSeats,
          totalSeats: inventory.totalSeats,
          bookable: inventory.availableSeats >= query.passengers,
        };
      });
    if (classes.length === 0) continue;

    const stopViews = segment.ordered
      .slice(segment.fromIndex, segment.toIndex + 1)
      .map((stop) => {
        const station = stopStationMap.get(String(stop.stationId));
        return {
          stationId: String(stop.stationId),
          code: station?.stationCode ?? "",
          nameEn: station?.nameEn ?? "",
          nameBn: station?.nameBn ?? "",
          stopOrder: stop.stopOrder,
          arrivalTime: stop.arrivalTime ?? null,
          departureTime: stop.departureTime ?? null,
          dayOffset: stop.dayOffset ?? 0,
        };
      });

    results.push({
      scheduleId: String(schedule._id),
      train: {
        id: String(train._id),
        number: train.trainNumber,
        nameEn: train.nameEn,
        nameBn: train.nameBn,
        type: train.trainType,
      },
      fromStation: queryView.fromStation,
      toStation: queryView.toStation,
      journeyDate: fromServiceDate(schedule.serviceDate),
      fromStopOrder: segment.fromStop.stopOrder,
      toStopOrder: segment.toStop.stopOrder,
      departureAt: timing.departureAt.toISOString(),
      arrivalAt: timing.arrivalAt.toISOString(),
      departureTime: timing.departureTime,
      arrivalTime: timing.arrivalTime,
      arrivalDayOffset: timing.arrivalDayOffset,
      durationMinutes: timing.durationMinutes,
      stops: stopViews,
      classes,
    });
  }

  return { query: queryView, results };
}

// Schedule + class availability for the booking page; fare is always server-calculated.
export async function getScheduleAvailability(
  scheduleId: string,
  query: AvailabilityQuery,
) {
  const context = await getScheduleSegmentContext(
    scheduleId,
    query.fromStationId,
    query.toStationId,
  );

  const [inventories, stopStations] = await Promise.all([
    SeatInventoryModel.find({ scheduleId: context.schedule._id }).lean(),
    StationModel.find({
      _id: { $in: context.ordered.map((stop) => stop.stationId) },
      isActive: true,
    }).lean(),
  ]);

  const stationMap = new Map(
    stopStations.map((station) => [String(station._id), station]),
  );
  const activeStatus =
    context.schedule.status === "SCHEDULED" || context.schedule.status === "DELAYED";
  const futureSegment = context.departureAt.getTime() > Date.now();
  const scheduleBookable = activeStatus && futureSegment;

  const classes = inventories
    .sort((a, b) => coachTypeSortIndex(a.coachType) - coachTypeSortIndex(b.coachType))
    .map((inventory) => {
      const farePerPassenger = calculateSegmentFare(
        inventory.fare,
        context.distance.segment,
        context.distance.total,
      );
      return {
        coachType: inventory.coachType,
        coachLabel: getCoachMeta(inventory.coachType).label,
        farePerPassenger,
        totalFare: farePerPassenger * query.passengers,
        availableSeats: inventory.availableSeats,
        totalSeats: inventory.totalSeats,
        bookable:
          scheduleBookable && inventory.availableSeats >= query.passengers,
      };
    });

  const stops = context.ordered.map((stop) => {
    const station = stationMap.get(String(stop.stationId));
    return {
      stationId: String(stop.stationId),
      code: station?.stationCode ?? "",
      nameEn: station?.nameEn ?? "",
      nameBn: station?.nameBn ?? "",
      stopOrder: stop.stopOrder,
      arrivalTime: stop.arrivalTime ?? null,
      departureTime: stop.departureTime ?? null,
      dayOffset: stop.dayOffset ?? 0,
      isOrigin: stop.stopOrder === context.fromStop.stopOrder,
      isDestination: stop.stopOrder === context.toStop.stopOrder,
    };
  });

  return {
    scheduleId: String(context.schedule._id),
    status: context.schedule.status,
    bookable: scheduleBookable,
    journeyDate: context.serviceDate,
    train: {
      id: String(context.train._id),
      number: context.train.trainNumber,
      nameEn: context.train.nameEn,
      nameBn: context.train.nameBn,
      type: context.train.trainType,
    },
    fromStation: stationView(context.fromStation),
    toStation: stationView(context.toStation),
    fromStopOrder: context.fromStop.stopOrder,
    toStopOrder: context.toStop.stopOrder,
    departureAt: context.departureAt.toISOString(),
    arrivalAt: context.arrivalAt.toISOString(),
    departureTime: context.departureTime,
    arrivalTime: context.arrivalTime,
    arrivalDayOffset: context.arrivalDayOffset,
    durationMinutes: context.durationMinutes,
    passengers: query.passengers,
    stops,
    classes,
  };
}

// Public timetable board for one Dhaka date — full-route schedules with class fares/availability.
export async function listPublicSchedules(query: PublicSchedulesQuery) {
  const today = getDhakaDateString();
  const date = query.date ? parseDateString(query.date) : today;
  if (date < today) {
    throw new AppError("Date cannot be in the past", 400);
  }

  const schedules = await ScheduleModel.find({
    serviceDate: toServiceDate(date),
    status: { $in: ["SCHEDULED", "DELAYED"] },
  })
    .sort({ departureAt: 1 })
    .lean();

  if (schedules.length === 0) {
    return {
      timezone: "Asia/Dhaka",
      date,
      summary: { schedules: 0, trains: 0, routes: 0, bookable: 0 },
      schedules: [],
    };
  }

  const [trains, routes, inventories] = await Promise.all([
    TrainModel.find({
      _id: { $in: [...new Set(schedules.map((schedule) => String(schedule.trainId)))] },
      isActive: true,
    }).lean(),
    RouteModel.find({
      _id: { $in: [...new Set(schedules.map((schedule) => String(schedule.routeId)))] },
    }).lean(),
    SeatInventoryModel.find({
      scheduleId: { $in: schedules.map((schedule) => schedule._id) },
    }).lean(),
  ]);

  const trainMap = new Map(trains.map((train) => [String(train._id), train]));
  const routeMap = new Map(routes.map((route) => [String(route._id), route]));

  const inventoryMap = new Map<string, typeof inventories>();
  for (const inventory of inventories) {
    const key = String(inventory.scheduleId);
    const list = inventoryMap.get(key) ?? [];
    list.push(inventory);
    inventoryMap.set(key, list);
  }

  const allStopStationIds = routes.flatMap((route) =>
    route.stops.map((stop) => String(stop.stationId)),
  );
  const stopStations = await StationModel.find({
    _id: { $in: [...new Set(allStopStationIds)] },
    isActive: true,
  }).lean();
  const stopStationMap = new Map(
    stopStations.map((station) => [String(station._id), station]),
  );

  const now = Date.now();
  const scheduleViews: Array<Record<string, unknown>> = [];
  const routeKeys = new Set<string>();

  for (const schedule of schedules) {
    const train = trainMap.get(String(schedule.trainId));
    const route = routeMap.get(String(schedule.routeId));
    if (!train || !route) continue;

    const ordered = [...route.stops].sort((a, b) => a.stopOrder - b.stopOrder);
    if (ordered.length < 2) continue;

    const origin = stopStationMap.get(String(ordered[0].stationId));
    const destination = stopStationMap.get(
      String(ordered[ordered.length - 1].stationId),
    );
    if (!origin || !destination) continue;

    const totalDistanceKm = Math.max(
      0,
      (ordered[ordered.length - 1].distanceKm ?? 0) - (ordered[0].distanceKm ?? 0),
    );
    const futureDeparture = schedule.departureAt.getTime() > now;
    const classes = (inventoryMap.get(String(schedule._id)) ?? [])
      .sort((a, b) => coachTypeSortIndex(a.coachType) - coachTypeSortIndex(b.coachType))
      .map((inventory) => {
        const farePerPassenger = calculateSegmentFare(
          inventory.fare,
          Math.max(1, totalDistanceKm),
          Math.max(1, totalDistanceKm),
        );
        return {
          coachType: inventory.coachType,
          coachLabel: getCoachMeta(inventory.coachType).label,
          farePerPassenger,
          availableSeats: inventory.availableSeats,
          totalSeats: inventory.totalSeats,
          bookable: futureDeparture && inventory.availableSeats >= 1,
        };
      });
    const bookable = classes.some((coachClass) => coachClass.bookable);
    const routeKey = `${String(origin._id)}-${String(destination._id)}`;
    routeKeys.add(routeKey);

    scheduleViews.push({
      scheduleId: String(schedule._id),
      status: schedule.status,
      bookable,
      journeyDate: fromServiceDate(schedule.serviceDate),
      train: {
        id: String(train._id),
        number: train.trainNumber,
        nameEn: train.nameEn,
        nameBn: train.nameBn,
        type: train.trainType,
      },
      fromStation: stationView(origin),
      toStation: stationView(destination),
      departureAt: schedule.departureAt.toISOString(),
      arrivalAt: schedule.arrivalAt.toISOString(),
      departureTime: formatDhakaTime(schedule.departureAt),
      arrivalTime: formatDhakaTime(schedule.arrivalAt),
      arrivalDayOffset: getDhakaDayOffset(schedule.serviceDate, schedule.arrivalAt),
      durationMinutes: getDurationMinutes(schedule.departureAt, schedule.arrivalAt),
      fullRouteDistanceKm: totalDistanceKm,
      stops: ordered.map((stop) => {
        const station = stopStationMap.get(String(stop.stationId));
        return {
          stationId: String(stop.stationId),
          code: station?.stationCode ?? "",
          nameEn: station?.nameEn ?? "",
          nameBn: station?.nameBn ?? "",
          stopOrder: stop.stopOrder,
          arrivalTime: stop.arrivalTime ?? null,
          departureTime: stop.departureTime ?? null,
          dayOffset: stop.dayOffset ?? 0,
        };
      }),
      classes,
    });
  }

  return {
    timezone: "Asia/Dhaka",
    date,
    summary: {
      schedules: scheduleViews.length,
      trains: new Set(scheduleViews.map((view) => (view.train as { id: string }).id)).size,
      routes: routeKeys.size,
      bookable: scheduleViews.filter((view) => view.bookable).length,
    },
    schedules: scheduleViews,
  };
}
