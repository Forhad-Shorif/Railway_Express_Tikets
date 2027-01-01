import mongoose from "mongoose";

import { env } from "./env.js";

/**
 * What: Mongoose connection open kore application models er jonno.
 * Why: Better Auth native driver use kore, tai app data er schema/index
 *      validation Mongoose diye alada connection e handle kori.
 * How: env theke URI + DB name niye connect; fail hole native DB er moto log
 *      kore return, jate /health diye DB down bujha jay.
 */
export async function connectMongoose() {
  try {
    await mongoose.connect(env.mongoUri, { dbName: env.mongoDbName });
    console.log("[db] Mongoose connected");
  } catch (error) {
    console.error("[db] Mongoose connection failed:", error);
  }
}
