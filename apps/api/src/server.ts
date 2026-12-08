import { createApp } from "./app.js";

// Server entry — PORT env theke port nibe, na thakle 8000 default.
// Why separate: app.ts test-able, server.ts shudhu listen kore.
const port = Number(process.env.PORT) || 8000;

createApp().listen(port, () => {
  console.log(`[api] listening on http://localhost:${port}`);
});
