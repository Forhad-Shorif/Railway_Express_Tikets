import type { NextFunction, Request, Response } from "express";

import { sendError } from "../utils/response.js";

type RateLimitOptions = {
  windowMs: number;
  max: number;
  key?: (req: Request) => string;
};

type Bucket = {
  count: number;
  resetAt: number;
};

// Memory abort cap — random-key attack e map unbounded boro na hoy.
const MAX_BUCKETS = 10_000;

// Default key: client IP. Express `req.ip` e trust proxy respect kore.
function defaultKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

// What: Reusable fixed-window rate limiter — per-key request count track kore.
// Why: Auth/booking er moto sensitive endpoint brute-force theke bachate;
//      custom `verify-password` Better Auth-er rate limit-er baire tai lage.
// How: key-wise bucket (count + resetAt) memory te rakhe; window sesh hole
//      reset; limit cross korle 429 + Retry-After, tarpor next() call kore.
// NOTE: single-instance memory store — multi-instance deploy hole shared
//       store (DB/Redis) dorkar hobe, tab e ei interface same thakbe.
export function rateLimit(options: RateLimitOptions) {
  const getKey = options.key ?? defaultKey;
  const buckets = new Map<string, Bucket>();

  // Periodic cleanup — expired bucket gulo remove, timer process bondho kore na.
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }, Math.max(1_000, Math.min(options.windowMs, 60_000)));
  cleanupTimer.unref?.();

  return function rateLimitMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ): void {
    const now = Date.now();
    const key = getKey(req);
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      // Memory protection — map full hole expired/oldest bucket remove.
      if (buckets.size >= MAX_BUCKETS) {
        for (const [oldKey, oldBucket] of buckets) {
          if (oldBucket.resetAt <= now) buckets.delete(oldKey);
        }
        while (buckets.size >= MAX_BUCKETS) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey === undefined) break;
          buckets.delete(oldestKey);
        }
      }

      bucket = { count: 0, resetAt: now + options.windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    const remaining = Math.max(0, options.max - bucket.count);
    res.setHeader("RateLimit-Limit", String(options.max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(Math.ceil(bucket.resetAt / 1000)));

    if (bucket.count > options.max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      sendError(res, "Too many requests. Please try again later.", 429);
      return;
    }

    next();
  };
}
