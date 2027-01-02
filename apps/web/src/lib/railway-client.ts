import { API_BASE } from "./api";
import type {
  ApiEnvelope,
  BookingPassengerInput,
  BookingRecord,
  CreateBookingPayload,
  ScheduleAvailability,
} from "./railway-types";

export interface ClientResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  status?: number;
}

// Client-side API wrapper — always sends session cookies so booking calls stay authenticated.
async function requestJson<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: unknown } = {},
): Promise<ClientResult<T>> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? "GET",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

    const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
    if (response.ok && body?.success && body.data !== undefined) {
      return { ok: true, data: body.data, status: response.status };
    }
    return {
      ok: false,
      error: body?.error?.message || "Request could not be completed.",
      status: response.status,
    };
  } catch {
    return {
      ok: false,
      error: "Railway service is unavailable right now. Please try again.",
    };
  }
}

// Refreshes class availability/fares for the current passenger count.
export function fetchScheduleAvailability(
  scheduleId: string,
  params: { fromStationId: string; toStationId: string; passengers: number },
): Promise<ClientResult<ScheduleAvailability>> {
  const query = new URLSearchParams({
    fromStationId: params.fromStationId,
    toStationId: params.toStationId,
    passengers: String(params.passengers),
  });
  return requestJson<ScheduleAvailability>(
    `/api/v1/schedules/${encodeURIComponent(scheduleId)}/availability?${query.toString()}`,
  );
}

// Submits a booking; the API calculates fare, seat availability and ticket status.
export function createBookingRequest(
  payload: CreateBookingPayload,
): Promise<ClientResult<BookingRecord>> {
  return requestJson<BookingRecord>("/api/v1/bookings", {
    method: "POST",
    body: payload,
  });
}

// Lists only the signed-in passenger's bookings.
export function listBookingsRequest(): Promise<ClientResult<BookingRecord[]>> {
  return requestJson<BookingRecord[]>("/api/v1/bookings");
}

// Cancels an owned booking and releases its inventory on the server.
export function cancelBookingRequest(
  bookingId: string,
): Promise<ClientResult<BookingRecord>> {
  return requestJson<BookingRecord>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { method: "POST" },
  );
}

export type { BookingPassengerInput };
