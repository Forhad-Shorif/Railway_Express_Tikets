import { Router } from "express";

import { sendOk } from "../../utils/response.js";
import { parseInput } from "../../utils/validation.js";
import {
  publicSchedulesQuerySchema,
  scheduleAvailabilityQuerySchema,
  scheduleIdParamsSchema,
  trainSearchQuerySchema,
} from "./catalog.schema.js";
import {
  getPublicCatalog,
  getScheduleAvailability,
  listPublicSchedules,
  searchTrains,
} from "./catalog.service.js";

// Public read-only catalog/search routes — no auth required, no client mutation here.
export const catalogRouter = Router();

catalogRouter.get("/public/catalog", async (_req, res) => {
  sendOk(res, await getPublicCatalog());
});

catalogRouter.get("/trains/search", async (req, res) => {
  const query = parseInput(trainSearchQuerySchema, req.query);
  sendOk(res, await searchTrains(query));
});

catalogRouter.get("/schedules", async (req, res) => {
  const query = parseInput(publicSchedulesQuerySchema, req.query);
  sendOk(res, await listPublicSchedules(query));
});

catalogRouter.get("/schedules/:id/availability", async (req, res) => {
  const { id } = parseInput(scheduleIdParamsSchema, req.params);
  const query = parseInput(scheduleAvailabilityQuerySchema, req.query);
  sendOk(res, await getScheduleAvailability(id, query));
});
