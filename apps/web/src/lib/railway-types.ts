// Shared shapes for the public catalog, search, booking and passenger booking APIs.

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { message?: string };
}

export interface StationSummary {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
}

export interface PublicStation extends StationSummary {
  division: string;
}

export interface CoachClassOption {
  code: string;
  label: string;
  shortLabel: string;
}

export interface PopularRoute {
  id: string;
  corridorKey: string;
  train: { id: string; number: string; nameEn: string; nameBn: string };
  fromStation: StationSummary;
  toStation: StationSummary;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  fare: number;
  coachType: string;
  coachLabel: string;
}

export interface PublicCatalog {
  timezone: string;
  stations: PublicStation[];
  coachClasses: CoachClassOption[];
  popularRoutes: PopularRoute[];
  summary: { stations: number; trains: number; routes: number };
}

export interface TrainClassOption {
  coachType: string;
  coachLabel: string;
  farePerPassenger: number;
  totalFare: number;
  availableSeats: number;
  totalSeats: number;
  bookable: boolean;
}

export interface RouteStopView {
  stationId: string;
  code: string;
  nameEn: string;
  nameBn: string;
  stopOrder: number;
  arrivalTime: string | null;
  departureTime: string | null;
  dayOffset: number;
  isOrigin?: boolean;
  isDestination?: boolean;
}

export interface TrainSummary {
  id: string;
  number: string;
  nameEn: string;
  nameBn: string;
  type: string;
}

export interface TrainSearchResult {
  scheduleId: string;
  train: TrainSummary;
  fromStation: StationSummary;
  toStation: StationSummary;
  journeyDate: string;
  fromStopOrder: number;
  toStopOrder: number;
  departureAt: string;
  arrivalAt: string;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  stops: RouteStopView[];
  classes: TrainClassOption[];
}

export interface TrainSearchResponse {
  query: {
    fromStation: StationSummary;
    toStation: StationSummary;
    journeyDate: string;
    passengers: number;
    coachType: string | null;
  };
  results: TrainSearchResult[];
}

export interface PublicScheduleStop {
  stationId: string;
  code: string;
  nameEn: string;
  nameBn: string;
  stopOrder: number;
  arrivalTime: string | null;
  departureTime: string | null;
  dayOffset: number;
}

export interface PublicScheduleClass {
  coachType: string;
  coachLabel: string;
  farePerPassenger: number;
  availableSeats: number;
  totalSeats: number;
  bookable: boolean;
}

export interface PublicSchedule {
  scheduleId: string;
  status: string;
  bookable: boolean;
  journeyDate: string;
  train: TrainSummary;
  fromStation: StationSummary;
  toStation: StationSummary;
  departureAt: string;
  arrivalAt: string;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  fullRouteDistanceKm: number;
  stops: PublicScheduleStop[];
  classes: PublicScheduleClass[];
}

export interface PublicSchedulesResponse {
  timezone: string;
  date: string;
  summary: { schedules: number; trains: number; routes: number; bookable: number };
  schedules: PublicSchedule[];
}

export interface ScheduleAvailability {
  scheduleId: string;
  status: string;
  bookable: boolean;
  journeyDate: string;
  train: TrainSummary;
  fromStation: StationSummary;
  toStation: StationSummary;
  fromStopOrder: number;
  toStopOrder: number;
  departureAt: string;
  arrivalAt: string;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  passengers: number;
  stops: RouteStopView[];
  classes: TrainClassOption[];
}

export interface BookingPassenger {
  sequence: number;
  fullName: string;
  passengerType: string;
  age: number | null;
  gender: string | null;
  seatNumber: string;
}

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CANCELLED"
  | "EXPIRED"
  | "FAILED";

export interface BookingRecord {
  id: string;
  bookingCode: string;
  status: BookingStatus;
  paymentStatus: string;
  amount: number;
  currency: string;
  journeyDate: string;
  createdAt: string;
  updatedAt: string;
  train: TrainSummary;
  fromStation: StationSummary;
  toStation: StationSummary;
  coachType: string;
  coachLabel: string;
  departureAt: string | null;
  arrivalAt: string | null;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  farePerPassenger: number;
  passengers: BookingPassenger[];
  seats: string[];
  ticket: {
    id: string;
    ticketNumber: string;
    issuedAt: string;
    status: "ISSUED" | "CANCELLED";
  } | null;
}

export interface BookingPassengerInput {
  fullName: string;
  passengerType: "ADULT" | "CHILD" | "SENIOR" | "STUDENT";
  age?: number;
  gender?: string;
}

export interface CreateBookingPayload {
  scheduleId: string;
  fromStationId: string;
  toStationId: string;
  coachType: string;
  passengers: BookingPassengerInput[];
  idempotencyKey: string;
}
