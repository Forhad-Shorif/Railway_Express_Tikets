import { Router } from "express";

import { authRouter } from "../modules/authentication/auth.route.js";
import { meRouter } from "../modules/authentication/me.route.js";
import { adminMasterRouter } from "../modules/master-data/master-data.route.js";

// What: version router — `/api/v1` er sob module ek jaygay wire hoy.
// Why: app.ts slim thake, ar prottek module er URL segment ekhanei dekha jay
//      (pore v2 banale module file touch na kore notun router banano jabe).
// How: module router nijer vitore shudhu route likhe ("/", "/:id"), segment
//      ekhane mount hoy — tai path ek jaygay theke control hoy.
export const apiV1Router = Router();

// Authentication — password dry-check (`POST /api/v1/auth/verify-password`).
apiV1Router.use("/auth", authRouter);

// Session identity — login kora user er safe profile.
apiV1Router.use("/me", meRouter);

// Admin master data — districts, stations, trains (auth + ADMIN role).
apiV1Router.use("/admin", adminMasterRouter);

// NOTE: notun module (users, stations, trains, schedules, bookings, payments,
// operator, admin) implement howar sathe ei file e add hobe — kono route
// mount korar age authentication/authorization middleware bosate hobe.
