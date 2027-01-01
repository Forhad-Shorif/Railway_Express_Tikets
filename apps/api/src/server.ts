import { createApp } from "./app.js";
import { connectToMongoDB } from "./config/db.js";
import { connectMongoose } from "./config/mongoose.js";
import { env } from "./config/env.js";

// Server entry — env theke port/DB nai, app.ts shudhu listen kore.
void connectToMongoDB();
void connectMongoose();

createApp().listen(env.port, () => {
  console.log(`[api] listening on http://localhost:${env.port}`);
});
