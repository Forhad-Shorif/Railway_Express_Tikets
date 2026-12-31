// What: process.env ek jaygay read + validate kori (keys: apps/api/src/.env.example).
// Why: env key string puro codebase e scatter thakle typo/miss silent bug hoy;
//      required key missing hole startup-ei clear error deya better (fail-fast).
// How: module load-ei value gulo read hoy — required na thakle throw,
//      tai bhul config diye server chalu hoy na.

const isProduction = process.env.NODE_ENV === "production";

/** Required env — na thakle startup abort, message e key name clear thake. */
function required(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(`[env] Missing required environment variable: ${key}`);
  }
  return value;
}

// Origin validate + normalize — wildcard/path/query reject, trailing slash trim.
function originUrl(key: string): string {
  const raw = required(key);
  if (raw === "*") {
    throw new Error(`[env] ${key} must be an exact web origin, wildcard not allowed`);
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`[env] ${key} must be a valid URL`);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`[env] ${key} must use http or https`);
  }
  if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw new Error(`[env] ${key} must be a base origin without path/query`);
  }

  return parsed.origin;
}

/** Auth secret — Better Auth minimum 32 char chay, tai ekhanei check. */
function authSecret(key: string): string {
  const value = required(key);
  if (value.length < 32) {
    throw new Error(`[env] ${key} must be at least 32 characters long`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction,

  // API port — default 8000 (docs er dev URL).
  port: Number(process.env.PORT) || 8000,

  // MongoDB — DB name ekhono purono spelling-ei ache (rename korle data split hoy).
  mongoUri: required("MONGODB_CONNECTION_STRING"),
  mongoDbName: process.env.MONGODB_DB_NAME || "Raylway_Express",

  // Auth server origin (Better Auth baseURL) — API er nijer URL: localhost:8000.
  // Web (localhost:3000) er jonno alada instance/env, tai ekhane 8000.
  authUrl: originUrl("BETTER_AUTH_URL"),
  authSecret: authSecret("BETTER_AUTH_SECRET"),

  // Web origin — CORS allowlist + Better Auth trustedOrigins (exact match,
  // wildcard na). NEXT_PUBLIC_APP_BASE_URL = http://localhost:3000.
  webOrigin: originUrl("NEXT_PUBLIC_APP_BASE_URL"),

  // SMTP — optional: na thakle OTP console-e print hoy (dev fallback).
  smtp: {
    host: process.env.SMTP_HOST ?? "",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER ?? "",
    pass: process.env.SMTP_PASS ?? "",
    from: process.env.SMTP_FROM ?? "",
  },
} as const;
