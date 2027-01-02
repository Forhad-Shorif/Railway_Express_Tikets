import { headers } from "next/headers";

import { API_BASE } from "./api";
import type {
  ApiEnvelope,
  BookingRecord,
  PublicCatalog,
  PublicSchedulesResponse,
  ScheduleAvailability,
  TrainSearchResponse,
} from "./railway-types";

export interface FetchResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  status?: number;
}

// Parses the shared API envelope and turns network/parse failures into UI-safe messages.
async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<FetchResult<T>> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      cache: "no-store",
    });
    const body = (await response.json()) as ApiEnvelope<T>;
    if (response.ok && body.success && body.data !== undefined) {
      return { ok: true, data: body.data, status: response.status };
    }
    return {
      ok: false,
      error: body.error?.message || "Request could not be completed",
      status: response.status,
    };
  } catch {
    return {
      ok: false,
      error: "Railway service is unavailable right now. Please try again.",
    };
  }
}

export function getPublicCatalog(): Promise<FetchResult<PublicCatalog>> {
  return requestJson<PublicCatalog>("/api/v1/public/catalog");
}

export function searchTrains(params: {
  fromStationId: string;
  toStationId: string;
  date: string;
  passengers: number;
  coachType?: string | null;
}): Promise<FetchResult<TrainSearchResponse>> {
  const query = new URLSearchParams({
    fromStationId: params.fromStationId,
    toStationId: params.toStationId,
    date: params.date,
    passengers: String(params.passengers),
  });
  if (params.coachType && params.coachType !== "ALL") {
    query.set("coachType", params.coachType);
  }
  return requestJson<TrainSearchResponse>(`/api/v1/trains/search?${query.toString()}`);
}

export function getPublicSchedules(
  date?: string,
): Promise<FetchResult<PublicSchedulesResponse>> {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  return requestJson<PublicSchedulesResponse>(`/api/v1/schedules${query}`);
}

export function getScheduleAvailability(
  scheduleId: string,
  params: { fromStationId: string; toStationId: string; passengers: number },
): Promise<FetchResult<ScheduleAvailability>> {
  const query = new URLSearchParams({
    fromStationId: params.fromStationId,
    toStationId: params.toStationId,
    passengers: String(params.passengers),
  });
  return requestJson<ScheduleAvailability>(
    `/api/v1/schedules/${encodeURIComponent(scheduleId)}/availability?${query.toString()}`,
  );
}

// Fetch one owned booking on the server by forwarding the incoming session cookie.
export async function getServerBooking(bookingId: string): Promise<FetchResult<BookingRecord>> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) return { ok: false, error: "Authentication required", status: 401 };
  return requestJson<BookingRecord>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}`,
    { headers: { cookie } },
  );
}
