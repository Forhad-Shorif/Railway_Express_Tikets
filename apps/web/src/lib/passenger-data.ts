// Static sample data for passenger dashboard pages until passenger APIs exist.
// Every record is illustrative and owner-scoped to the demo passenger account.

export type PassengerBookingStatus =
  | "confirmed"
  | "pending_payment"
  | "completed"
  | "cancelled";

export type PassengerType = "ADULT" | "CHILD" | "SENIOR" | "STUDENT";

export interface PassengerBookingPassenger {
  name: string;
  type: PassengerType;
  seat: string;
}

export interface PassengerBookingStop {
  time: string;
  station: string;
  code: string;
  day?: string;
}

export interface PassengerBooking {
  ref: string;
  trainName: string;
  trainNumber: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  date: string;
  serviceDate: string;
  departure: string;
  arrival: string;
  duration: string;
  platform: string;
  coachCode: string;
  coachClass: string;
  seats: string[];
  fare: number;
  status: PassengerBookingStatus;
  issuedAt?: string;
  paymentMethod: string;
  breakdown: {
    base: number;
    vat: number;
    levy: number;
    fee: number;
  };
  passengers: PassengerBookingPassenger[];
  stops: PassengerBookingStop[];
  ticketCode: string;
  cancellationEligibleUntil?: string;
  reviewed?: boolean;
}

export const PASSENGER_BOOKINGS: PassengerBooking[] = [
  {
    ref: "RP-8942",
    trainName: "Suborno Express",
    trainNumber: "701",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Chattogram",
    toCode: "CGP",
    date: "18 Dec 2026",
    serviceDate: "2026-12-18",
    departure: "07:00",
    arrival: "12:15",
    duration: "5h 15m",
    platform: "3",
    coachCode: "KA",
    coachClass: "Snigdha (AC Chair)",
    seats: ["KA-14", "KA-15"],
    fare: 2380,
    status: "confirmed",
    issuedAt: "09 Dec 2026 · 22:48",
    paymentMethod: "bKash Digital Wallet",
    breakdown: { base: 2280, vat: 0, levy: 60, fee: 40 },
    passengers: [
      { name: "Tanvir Ahmed", type: "ADULT", seat: "KA-14" },
      { name: "Nusrat Jahan", type: "ADULT", seat: "KA-15" },
    ],
    stops: [
      { time: "07:00", station: "Dhaka", code: "DAC" },
      { time: "07:22", station: "Airport", code: "DA" },
      { time: "09:40", station: "Cumilla", code: "CMA" },
      { time: "12:15", station: "Chattogram", code: "CGP" },
    ],
    ticketCode: "RP-8942-BD-701-KA",
    cancellationEligibleUntil: "17 Dec 2026 · 19:00",
    reviewed: false,
  },
  {
    ref: "RP-8975",
    trainName: "Parabat Express",
    trainNumber: "709",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Sylhet",
    toCode: "SYL",
    date: "22 Dec 2026",
    serviceDate: "2026-12-22",
    departure: "06:20",
    arrival: "13:00",
    duration: "6h 40m",
    platform: "2",
    coachCode: "GHA",
    coachClass: "AC Seat (AC_S)",
    seats: ["GHA-08"],
    fare: 1075,
    status: "pending_payment",
    paymentMethod: "Awaiting payment method",
    breakdown: { base: 1000, vat: 15, levy: 30, fee: 30 },
    passengers: [{ name: "Tanvir Ahmed", type: "ADULT", seat: "GHA-08" }],
    stops: [
      { time: "06:20", station: "Dhaka", code: "DAC" },
      { time: "08:05", station: "Mymensingh", code: "MYM" },
      { time: "10:30", station: "Kulaura", code: "KLR" },
      { time: "13:00", station: "Sylhet", code: "SYL" },
    ],
    ticketCode: "RP-8975-BD-709-GHA",
    reviewed: false,
  },
  {
    ref: "RP-8610",
    trainName: "Silkcity Express",
    trainNumber: "753",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Rajshahi",
    toCode: "RJ",
    date: "29 Nov 2026",
    serviceDate: "2026-11-29",
    departure: "14:40",
    arrival: "20:25",
    duration: "5h 45m",
    platform: "4",
    coachCode: "CHHA",
    coachClass: "Shovon Chair (S_CHAIR)",
    seats: ["CHHA-11", "CHHA-12"],
    fare: 940,
    status: "completed",
    issuedAt: "25 Nov 2026 · 18:12",
    paymentMethod: "Card · Visa •••• 4821",
    breakdown: { base: 880, vat: 20, levy: 20, fee: 20 },
    passengers: [
      { name: "Tanvir Ahmed", type: "ADULT", seat: "CHHA-11" },
      { name: "Nusrat Jahan", type: "ADULT", seat: "CHHA-12" },
    ],
    stops: [
      { time: "14:40", station: "Dhaka", code: "DAC" },
      { time: "16:55", station: "Tangail", code: "TGL" },
      { time: "18:35", station: "Ishwardi", code: "ISD" },
      { time: "20:25", station: "Rajshahi", code: "RJ" },
    ],
    ticketCode: "RP-8610-BD-753-CHHA",
    reviewed: true,
  },
  {
    ref: "RP-8490",
    trainName: "Turna Express",
    trainNumber: "742",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Chattogram",
    toCode: "CGP",
    date: "18 Nov 2026",
    serviceDate: "2026-11-18",
    departure: "23:15",
    arrival: "05:10",
    duration: "5h 55m",
    platform: "5",
    coachCode: "UMO",
    coachClass: "AC Berth (AC_B)",
    seats: ["UMO-03"],
    fare: 1588,
    status: "completed",
    issuedAt: "14 Nov 2026 · 09:30",
    paymentMethod: "bKash Digital Wallet",
    breakdown: { base: 1480, vat: 28, levy: 40, fee: 40 },
    passengers: [{ name: "Tanvir Ahmed", type: "ADULT", seat: "UMO-03" }],
    stops: [
      { time: "23:15", station: "Dhaka", code: "DAC" },
      { time: "01:10", station: "Comilla", code: "CMA", day: "+1" },
      { time: "03:40", station: "Feni", code: "FNI", day: "+1" },
      { time: "05:10", station: "Chattogram", code: "CGP", day: "+1" },
    ],
    ticketCode: "RP-8490-BD-742-UMO",
    reviewed: false,
  },
  {
    ref: "RP-8402",
    trainName: "Turna Express",
    trainNumber: "742",
    fromCity: "Chattogram",
    fromCode: "CGP",
    toCity: "Dhaka",
    toCode: "DAC",
    date: "21 Nov 2026",
    serviceDate: "2026-11-21",
    departure: "23:15",
    arrival: "05:10",
    duration: "5h 55m",
    platform: "1",
    coachCode: "UMO",
    coachClass: "AC Berth (AC_B)",
    seats: ["UMO-03"],
    fare: 1588,
    status: "cancelled",
    issuedAt: "16 Nov 2026 · 12:05",
    paymentMethod: "bKash Digital Wallet",
    breakdown: { base: 1480, vat: 28, levy: 40, fee: 40 },
    passengers: [{ name: "Tanvir Ahmed", type: "ADULT", seat: "UMO-03" }],
    stops: [
      { time: "23:15", station: "Chattogram", code: "CGP" },
      { time: "01:10", station: "Feni", code: "FNI", day: "+1" },
      { time: "03:40", station: "Comilla", code: "CMA", day: "+1" },
      { time: "05:10", station: "Dhaka", code: "DAC", day: "+1" },
    ],
    ticketCode: "RP-8402-BD-742-UMO",
    reviewed: false,
  },
];

export type PassengerTransactionStatus = "paid" | "refunded" | "pending";

export interface PassengerTransaction {
  id: string;
  type: "payment" | "refund";
  bookingRef: string;
  trainName: string;
  trainNumber: string;
  route: string;
  date: string;
  amount: number;
  status: PassengerTransactionStatus;
  method: string;
  note: string;
  breakdown: { label: string; value: number }[];
}

export const PASSENGER_TRANSACTIONS: PassengerTransaction[] = [
  {
    id: "TXN-88412",
    type: "payment",
    bookingRef: "RP-8942",
    trainName: "Suborno Express",
    trainNumber: "701",
    route: "DAC → CGP",
    date: "01 Dec 2026",
    amount: 2380,
    status: "paid",
    method: "bKash Digital Wallet",
    note: "Base fare ৳2,280 + levy ৳60 + platform fee ৳40",
    breakdown: [
      { label: "Base fare (2 × Snigdha)", value: 2280 },
      { label: "Railway levy", value: 60 },
      { label: "Digital platform fee", value: 40 },
    ],
  },
  {
    id: "TXN-87104",
    type: "payment",
    bookingRef: "RP-8975",
    trainName: "Parabat Express",
    trainNumber: "709",
    route: "DAC → SYL",
    date: "02 Dec 2026",
    amount: 1075,
    status: "pending",
    method: "Payment method not selected",
    note: "Seat hold is illustrative only; no live reservation exists in this demo.",
    breakdown: [
      { label: "Base fare (1 × AC_S)", value: 1000 },
      { label: "VAT", value: 15 },
      { label: "Railway levy", value: 30 },
      { label: "Digital platform fee", value: 30 },
    ],
  },
  {
    id: "TXN-86620",
    type: "payment",
    bookingRef: "RP-8610",
    trainName: "Silkcity Express",
    trainNumber: "753",
    route: "DAC → RJ",
    date: "20 Nov 2026",
    amount: 940,
    status: "paid",
    method: "Card · Visa •••• 4821",
    note: "Base fare ৳880 + VAT ৳20 + levy ৳20 + platform fee ৳20",
    breakdown: [
      { label: "Base fare (2 × S_CHAIR)", value: 880 },
      { label: "VAT", value: 20 },
      { label: "Railway levy", value: 20 },
      { label: "Digital platform fee", value: 20 },
    ],
  },
  {
    id: "RF-2026-019",
    type: "refund",
    bookingRef: "RP-8402",
    trainName: "Turna Express",
    trainNumber: "742",
    route: "CGP → DAC",
    date: "22 Nov 2026",
    amount: 855,
    status: "refunded",
    method: "Original channel · bKash",
    note: "Separate refund record linked to cancelled booking RP-8402.",
    breakdown: [{ label: "Refund amount", value: 855 }],
  },
  {
    id: "TXN-85210",
    type: "payment",
    bookingRef: "RP-8490",
    trainName: "Turna Express",
    trainNumber: "742",
    route: "DAC → CGP",
    date: "12 Nov 2026",
    amount: 1588,
    status: "paid",
    method: "bKash Digital Wallet",
    note: "Base fare ৳1,480 + VAT ৳28 + levy ৳40 + platform fee ৳40",
    breakdown: [
      { label: "Base fare (1 × AC_B)", value: 1480 },
      { label: "VAT", value: 28 },
      { label: "Railway levy", value: 40 },
      { label: "Digital platform fee", value: 40 },
    ],
  },
];

export interface SavedRoute {
  id: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  preferredClass: string;
  note: string;
  savedAt: string;
}

export const PASSENGER_SAVED_ROUTES: SavedRoute[] = [
  {
    id: "SR-01",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Chattogram",
    toCode: "CGP",
    preferredClass: "Snigdha (AC Chair)",
    note: "Weekend trips — window seat preferred.",
    savedAt: "28 Nov 2026",
  },
  {
    id: "SR-02",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Sylhet",
    toCode: "SYL",
    preferredClass: "AC Seat (AC_S)",
    note: "Morning train for tea garden visits.",
    savedAt: "20 Nov 2026",
  },
  {
    id: "SR-03",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Rajshahi",
    toCode: "RJ",
    preferredClass: "Shovon Chair (S_CHAIR)",
    note: "Afternoon departure, budget option.",
    savedAt: "14 Nov 2026",
  },
];

export type PassengerSupportStatus = "open" | "resolved";

export interface PassengerSupportMessage {
  id: string;
  author: string;
  role: "Passenger" | "Support";
  time: string;
  body: string;
}

export interface PassengerSupportTicket {
  id: string;
  subject: string;
  category: string;
  status: PassengerSupportStatus;
  createdAt: string;
  bookingRef?: string;
  trainRef?: string;
  messages: PassengerSupportMessage[];
}

export const PASSENGER_SUPPORT_TICKETS: PassengerSupportTicket[] = [
  {
    id: "SUP-409",
    subject: "Seat refund timeline",
    category: "Refund",
    status: "open",
    createdAt: "12 Nov 2026",
    bookingRef: "RP-8402",
    trainRef: "Turna Express (742)",
    messages: [
      {
        id: "MSG-409-1",
        author: "Tanvir Ahmed",
        role: "Passenger",
        time: "12 Nov 2026 · 10:14",
        body: "Checking settlement status for cancelled booking RP-8402.",
      },
      {
        id: "MSG-409-2",
        author: "Support Ops",
        role: "Support",
        time: "12 Nov 2026 · 11:02",
        body: "Refund RF-2026-019 (৳ 855) has been settled to your original payment channel.",
      },
    ],
  },
  {
    id: "SUP-405",
    subject: "Boarding platform changed",
    category: "Journey",
    status: "resolved",
    createdAt: "16 Nov 2026",
    bookingRef: "RP-8490",
    trainRef: "Turna Express (742)",
    messages: [
      {
        id: "MSG-405-1",
        author: "Tanvir Ahmed",
        role: "Passenger",
        time: "16 Nov 2026 · 19:40",
        body: "The boarding platform changed at the last minute. Can you confirm the new platform?",
      },
      {
        id: "MSG-405-2",
        author: "Support Ops",
        role: "Support",
        time: "16 Nov 2026 · 20:15",
        body: "Confirmed: platform 5 at Dhaka Kamalapur. Please reach the gate 20 minutes before departure.",
      },
    ],
  },
];

export interface PassengerReview {
  bookingRef: string;
  trainName: string;
  trainNumber: string;
  date: string;
  reviewed: boolean;
}

export const PASSENGER_REVIEWS: PassengerReview[] = PASSENGER_BOOKINGS.filter(
  (booking) => booking.status === "completed"
).map((booking) => ({
  bookingRef: booking.ref,
  trainName: booking.trainName,
  trainNumber: booking.trainNumber,
  date: booking.date,
  reviewed: Boolean(booking.reviewed),
}));

export interface PassengerProfileChannelPrefs {
  email: boolean;
  sms: boolean;
  push: boolean;
}

export interface PassengerProfileReminderPrefs {
  departure: boolean;
  delay: boolean;
  refund: boolean;
}

export interface PassengerProfile {
  fullName: string;
  phone: string;
  locale: string;
  avatarUrl: string;
  emergencyName: string;
  emergencyPhone: string;
  emergencyRelation: string;
  preferredClass: string;
  channels: PassengerProfileChannelPrefs;
  reminders: PassengerProfileReminderPrefs;
}

// Sample profile defaults for the demo profile page; real account name/email/phone
// come from the live auth session, and edits stay in browser tab state only.
export const PASSENGER_PROFILE_DEFAULTS: PassengerProfile = {
  fullName: "Tanvir Ahmed",
  phone: "01712345678",
  locale: "en-BD",
  avatarUrl: "https://cdn.worldrailway.com.bd/avatars/tanvir.jpg",
  emergencyName: "Nusrat Jahan",
  emergencyPhone: "01812345678",
  emergencyRelation: "Spouse",
  preferredClass: "Snigdha (AC Chair)",
  channels: { email: true, sms: true, push: false },
  reminders: { departure: true, delay: true, refund: true },
};

export const PASSENGER_LOCALE_OPTIONS = [
  { value: "en-BD", label: "en-BD — English (Bangladesh)" },
  { value: "bn-BD", label: "bn-BD — বাংলা (বাংলাদেশ)" },
];

export const PASSENGER_CLASS_OPTIONS = [
  "No preference",
  "Snigdha (AC Chair)",
  "AC_B (AC Berth)",
  "S_Chair (Shovon Chair)",
  "F_Berth (First Berth)",
];

export type SavedPassengerType = "ADULT" | "CHILD" | "SENIOR" | "STUDENT";

export const SAVED_PASSENGER_TYPES: SavedPassengerType[] = [
  "ADULT",
  "CHILD",
  "SENIOR",
  "STUDENT",
];

export const SAVED_PASSENGER_GENDERS = [
  "Prefer not to say",
  "Male",
  "Female",
  "Other",
];

export interface SavedPassengerRecord {
  id: string;
  fullName: string;
  type: SavedPassengerType;
  age?: number;
  gender: string;
  phone?: string;
  contactEmail?: string;
  archived: boolean;
  updatedAt: string;
}

// Sample companion records for the saved-passengers demo; no identity documents are stored.
export const PASSENGER_SAVED_PASSENGERS: SavedPassengerRecord[] = [
  {
    id: "SP-01",
    fullName: "Nusrat Jahan",
    type: "ADULT",
    age: 29,
    gender: "Female",
    phone: "01812345678",
    contactEmail: "nusrat.jahan@example.com",
    archived: false,
    updatedAt: "2026-11-28",
  },
  {
    id: "SP-02",
    fullName: "Rayan Ahmed",
    type: "CHILD",
    age: 8,
    gender: "Male",
    archived: false,
    updatedAt: "2026-10-14",
  },
  {
    id: "SP-03",
    fullName: "Kamal Uddin",
    type: "SENIOR",
    age: 66,
    gender: "Male",
    phone: "01911223344",
    contactEmail: "01911223344",
    archived: false,
    updatedAt: "2026-09-02",
  },
  {
    id: "SP-04",
    fullName: "Farhan Hossain",
    type: "STUDENT",
    age: 21,
    gender: "Male",
    archived: true,
    updatedAt: "2026-08-19",
  },
];

export interface PlannerWishlistItem {
  id: string;
  trainName: string;
  trainNumber: string;
  route: string;
  className: string;
}

export const PASSENGER_PLANNER_WISHLIST: PlannerWishlistItem[] = [
  {
    id: "WL-01",
    trainName: "Suborno Express",
    trainNumber: "701",
    route: "DAC ↔ CGP",
    className: "Snigdha",
  },
  {
    id: "WL-02",
    trainName: "Parabat Express",
    trainNumber: "709",
    route: "DAC ↔ SYL",
    className: "S_Chair",
  },
];

export interface PlannerSavedSearch {
  id: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  date: string;
  className: string;
  passengers: number;
}

export const PASSENGER_PLANNER_SAVED_SEARCHES: PlannerSavedSearch[] = [
  {
    id: "SS-01",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Khulna",
    toCode: "KHL",
    date: "14 Dec 2026",
    className: "Snigdha",
    passengers: 2,
  },
];

export interface PlannerTravelPlan {
  id: string;
  title: string;
  date: string;
  route?: string;
  note?: string;
  reminder: boolean;
}

export const PASSENGER_PLANNER_TRAVEL_PLANS: PlannerTravelPlan[] = [
  {
    id: "TP-01",
    title: "Sylhet Tea Valley Weekend",
    date: "20 Dec 2026",
    route: "Dhaka → Sylhet",
    note: "Reminder set for 24h & 4h before departure (Asia/Dhaka)",
    reminder: true,
  },
];
