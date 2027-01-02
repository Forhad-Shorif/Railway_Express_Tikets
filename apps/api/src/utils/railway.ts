import { AppError } from "./http-error.js";

// What: Railway-wide constants/helpers — Dhaka timezone, date-only service dates, coach metadata and segment fare math.
// Why: Seed, search, availability and booking all need the exact same calculations; keeping one source avoids
//      fare/date drift between public results and server-side booking totals.
// How: Service dates are stored as UTC midnight of the Dhaka calendar date; local departure/arrival times are
//      converted from Asia/Dhaka (UTC+6, no DST) to real UTC instants.

export const DHAKA_TIMEZONE = "Asia/Dhaka";
const DHAKA_OFFSET_MINUTES = 6 * 60;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface CoachClassMeta {
  code: string;
  label: string;
  shortLabel: string;
  coachCode: string;
}

export const COACH_CLASSES: CoachClassMeta[] = [
  { code: "SNIGDHA", label: "Snigdha (AC Chair)", shortLabel: "Snigdha", coachCode: "SN" },
  { code: "AC_S", label: "AC Seat (AC_S)", shortLabel: "AC Seat", coachCode: "AS" },
  { code: "AC_B", label: "AC Berth (AC_B)", shortLabel: "AC Berth", coachCode: "AB" },
  { code: "F_CHAIR", label: "First Chair (F_Chair)", shortLabel: "First Chair", coachCode: "FC" },
  { code: "S_CHAIR", label: "Shovon Chair (S_Chair)", shortLabel: "Shovon Chair", coachCode: "SC" },
  { code: "SHOVAN", label: "Shovon (Non-AC)", shortLabel: "Shovon", coachCode: "SV" },
];

const COACH_CLASS_MAP = new Map(COACH_CLASSES.map((item) => [item.code, item]));

// Returns display metadata for a coach class; unknown codes still render safely.
export function getCoachMeta(code: string): CoachClassMeta {
  const normalized = code.trim().toUpperCase();
  return (
    COACH_CLASS_MAP.get(normalized) ?? {
      code: normalized,
      label: normalized,
      shortLabel: normalized,
      coachCode: normalized.slice(0, 2) || "SE",
    }
  );
}

// Sorts any list of coachType codes in the canonical display order.
export function coachTypeSortIndex(code: string): number {
  const index = COACH_CLASSES.findIndex((item) => item.code === code.toUpperCase());
  return index === -1 ? COACH_CLASSES.length : index;
}

// Validates a real calendar YYYY-MM-DD date and returns its normalised string.
export function parseDateString(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new AppError("date: Use YYYY-MM-DD format", 400);
  }
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new AppError("date: Invalid calendar date", 400);
  }
  return value;
}

// Current calendar date in Bangladesh time (YYYY-MM-DD).
export function getDhakaDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DHAKA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

// Adds days to a YYYY-MM-DD date string without timezone drift.
export function addDaysToDateString(dateString: string, days: number): string {
  const [year, month, day] = parseDateString(dateString).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

// Stored serviceDate convention: UTC midnight of the Dhaka journey date.
export function toServiceDate(dateString: string): Date {
  return new Date(`${parseDateString(dateString)}T00:00:00.000Z`);
}

// Reads the stored serviceDate back as YYYY-MM-DD.
export function fromServiceDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Converts a Dhaka local date + HH:mm + optional dayOffset into a real UTC instant.
export function buildDhakaDateTime(dateString: string, time: string, dayOffset = 0): Date {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new AppError("Invalid railway time format", 500);
  }
  const [year, month, day] = parseDateString(dateString).split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const utcMillis =
    Date.UTC(year, month - 1, day, hour, minute) -
    DHAKA_OFFSET_MINUTES * 60 * 1000 +
    dayOffset * DAY_MS;
  return new Date(utcMillis);
}

// Formats any timestamp as 24-hour HH:mm in Asia/Dhaka.
export function formatDhakaTime(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("hour")}:${get("minute")}`;
}

// Calendar-day offset of a timestamp compared to a service date in Dhaka.
export function getDhakaDayOffset(serviceDate: Date, instant: Date): number {
  const serviceStart = buildDhakaDateTime(fromServiceDate(serviceDate), "00:00");
  const instantDate = getDhakaDateString(instant);
  const instantStart = buildDhakaDateTime(instantDate, "00:00");
  return Math.round((instantStart.getTime() - serviceStart.getTime()) / DAY_MS);
}

// Whole-minute duration between departure and arrival.
export function getDurationMinutes(departureAt: Date, arrivalAt: Date): number {
  return Math.max(0, Math.round((arrivalAt.getTime() - departureAt.getTime()) / 60000));
}

// Server-authoritative segment fare: proportional to distance along the route, rounded to whole taka.
export function calculateSegmentFare(
  fullRouteFare: number,
  segmentDistanceKm: number,
  totalDistanceKm: number,
): number {
  if (!Number.isFinite(fullRouteFare) || fullRouteFare < 0) {
    throw new AppError("Invalid fare configuration", 500);
  }
  if (totalDistanceKm <= 0) return Math.round(fullRouteFare);
  const ratio = Math.min(1, Math.max(0, segmentDistanceKm / totalDistanceKm));
  return Math.max(1, Math.round(fullRouteFare * ratio));
}
