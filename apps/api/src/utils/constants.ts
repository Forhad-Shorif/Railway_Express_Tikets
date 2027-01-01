// What: Project-wide fixed values — EKMATRO source (docs MAINTENANCE §1.4).
// Why: role string ("passengers") route, middleware ar DB te alada alada
//      likhle typo hobe; type-safe const theke import korle bhul ghore na.
// How: `as const` object theke value + union type duitai pawa jay.

/** Role value gulo DB te lowercase — web navbar/sidebar ei value compare kore. */
export const ROLES = {
  PASSENGER: "passengers",
  OPERATOR: "operators",
  ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

// Booking/schedule states — docs Backend 11/12 er canonical values.
export const SCHEDULE_STATUSES = [
  "SCHEDULED",
  "DELAYED",
  "CANCELLED",
  "COMPLETED",
] as const;

export const BOOKING_STATUSES = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "CANCELLED",
  "EXPIRED",
  "FAILED",
] as const;

export const PAYMENT_STATUSES = [
  "NOT_REQUIRED",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

export const TICKET_STATUSES = ["ISSUED", "CANCELLED"] as const;

export type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number];
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type TicketStatus = (typeof TICKET_STATUSES)[number];
