import { MongoClient } from "mongodb";
import dns from "node:dns";

import { env } from "./env.js";

// Public DNS — kichu local network e SRV resolve fail kore, tai explicit.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Client ekbar create hoy (module load-e), pool sob module share kore.
const client = new MongoClient(env.mongoUri);

/**
 * What: MongoDB connect kore, client return kore.
 * Why: server.ts startup-e call kore; fail hole error log kore (server tate o
 *      boot kore, jate health check e "DB down" bojha jay).
 * How: native driver connect; catch e detail log kore return.
 */
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.error("[db] MongoDB connection failed:", err);
    return;
  }
}

// Shared db handle — Better Auth adapter ar sob module ei instance use kore.
export const db = client.db(env.mongoDbName);
