import { Router, type Request } from "express";

import { requireAuth } from "../../middleware/authentication/require-auth.js";
import { requireRole } from "../../middleware/authentication/require-role.js";
import { ROLES } from "../../utils/constants.js";
import { AppError } from "../../utils/http-error.js";
import { sendOk } from "../../utils/response.js";
import { parseInput } from "../../utils/validation.js";
import {
  createDistrictSchema,
  createStationSchema,
  createTrainSchema,
  districtListQuerySchema,
  idParamsSchema,
  stationListQuerySchema,
  trainListQuerySchema,
  updateDistrictSchema,
  updateStationSchema,
  updateTrainSchema,
} from "./master-data.schema.js";
import {
  createDistrict,
  createStation,
  createTrain,
  getDistrict,
  getStation,
  getTrain,
  listDistricts,
  listStations,
  listTrains,
  updateDistrict,
  updateStation,
  updateTrain,
} from "./master-data.service.js";

// What: Admin master-data router — districts, stations, trains.
// Why: Reference data only ADMIN maintain korbe; read/write same service
//      reuse korle future operator/public read layer duplicate logic chara add hoy.
// How: `/api/v1/admin` e mount; requireAuth + requireRole(ADMIN) first, then
//      Zod validation, thin handler, service call.
export const adminMasterRouter = Router();

adminMasterRouter.use(requireAuth, requireRole(ROLES.ADMIN));

// Actor id session theke — client body/query theke kokhono na.
function actorId(req: Request): string {
  if (!req.user?.id) throw new AppError("Authentication required", 401);
  return req.user.id;
}

// Districts.
adminMasterRouter.get("/districts", async (req, res) => {
  const query = parseInput(districtListQuerySchema, req.query);
  sendOk(res, await listDistricts(query));
});

adminMasterRouter.post("/districts", async (req, res) => {
  const body = parseInput(createDistrictSchema, req.body);
  sendOk(res, await createDistrict(actorId(req), body), 201);
});

adminMasterRouter.get("/districts/:id", async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  sendOk(res, await getDistrict(id));
});

adminMasterRouter.patch("/districts/:id", async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  const body = parseInput(updateDistrictSchema, req.body);
  sendOk(res, await updateDistrict(actorId(req), id, body));
});

// Stations.
adminMasterRouter.get("/stations", async (req, res) => {
  const query = parseInput(stationListQuerySchema, req.query);
  sendOk(res, await listStations(query));
});

adminMasterRouter.post("/stations", async (req, res) => {
  const body = parseInput(createStationSchema, req.body);
  sendOk(res, await createStation(actorId(req), body), 201);
});

adminMasterRouter.get("/stations/:id", async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  sendOk(res, await getStation(id));
});

adminMasterRouter.patch("/stations/:id", async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  const body = parseInput(updateStationSchema, req.body);
  sendOk(res, await updateStation(actorId(req), id, body));
});

// Trains.
adminMasterRouter.get("/trains", async (req, res) => {
  const query = parseInput(trainListQuerySchema, req.query);
  sendOk(res, await listTrains(query));
});

adminMasterRouter.post("/trains", async (req, res) => {
  const body = parseInput(createTrainSchema, req.body);
  sendOk(res, await createTrain(actorId(req), body), 201);
});

adminMasterRouter.get("/trains/:id", async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  sendOk(res, await getTrain(id));
});

adminMasterRouter.patch("/trains/:id", async (req, res) => {
  const { id } = parseInput(idParamsSchema, req.params);
  const body = parseInput(updateTrainSchema, req.body);
  sendOk(res, await updateTrain(actorId(req), id, body));
});
