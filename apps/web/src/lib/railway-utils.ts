// Client-safe formatting helpers for Dhaka journey dates, fares and durations.

const DHAKA_TIMEZONE = "Asia/Dhaka";

export function getDhakaDateString(offsetDays = 0, base = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DHAKA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(base);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const [year, month, day] = [Number(get("year")), Number(get("month")), Number(get("day"))];
  const shifted = new Date(Date.UTC(year, month - 1, day + offsetDays));
  return shifted.toISOString().slice(0, 10);
}

export function formatJourneyDate(dateString: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
  const date = new Date(`${dateString}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export function formatCurrency(amount: number): string {
  return `৳ ${new Intl.NumberFormat("en-US").format(amount)}`;
}

export function formatDhakaDateTime(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(date)
    .replace(",", " ·");
}

export function arrivalSuffix(dayOffset: number): string {
  return dayOffset > 0 ? `+${dayOffset}d` : "";
}
