import { createApp } from "./app.js";
import { connectToMongoDB } from "./config/db.js";

// Server entry — PORT env theke port nibe, na thakle 8000 default.
// Why separate: app.ts test-able, server.ts shudhu listen kore.
const port = Number(process.env.PORT) || 8000;

// Startup-e DB connect check — route call er agei connection status bujhte parbo.
// connectToMongoDB nijei try/catch kore, tai eta call safe.
void connectToMongoDB();

createApp().listen(port, () => {
  console.log(`[api] listening on http://localhost:${port}`);
});
