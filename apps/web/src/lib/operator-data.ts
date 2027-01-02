// Static sample data for operator dashboard pages until operator APIs exist.
// All records are illustrative and scoped to the demo operator desk.

export type OperatorTrainStatus = "active" | "maintenance" | "draft";

export interface OperatorCoach {
  code: string;
  label: string;
  seats: number;
  booked: number;
}

export interface OperatorTrain {
  id: string;
  name: string;
  number: string;
  type: string;
  category: string;
  status: OperatorTrainStatus;
  statusNote?: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  distanceKm: number;
  departure: string;
  arrival: string;
  arrivalNextDay?: boolean;
  duration: string;
  platform: string;
  coaches: OperatorCoach[];
  updatedAt: string;
}

export const OPERATOR_TRAINS: OperatorTrain[] = [
  {
    id: "701",
    name: "Suborno Express",
    number: "701",
    type: "Intercity Express",
    category: "Express",
    status: "active",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Chattogram",
    toCode: "CGP",
    distanceKm: 320,
    departure: "07:00",
    arrival: "12:15",
    duration: "5h 15m",
    platform: "3",
    coaches: [
      { code: "KA", label: "Snigdha", seats: 60, booked: 28 },
      { code: "KHA", label: "Shovon Chair", seats: 80, booked: 62 },
      { code: "GA", label: "AC Seat", seats: 36, booked: 35 },
    ],
    updatedAt: "Today · 06:20",
  },
  {
    id: "709",
    name: "Parabat Express",
    number: "709",
    type: "Intercity",
    category: "Express",
    status: "active",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Sylhet",
    toCode: "SYL",
    distanceKm: 294,
    departure: "06:35",
    arrival: "13:10",
    duration: "6h 35m",
    platform: "2",
    coaches: [
      { code: "KA", label: "Snigdha", seats: 60, booked: 24 },
      { code: "KHA", label: "Shovon Chair", seats: 80, booked: 51 },
    ],
    updatedAt: "Today · 05:55",
  },
  {
    id: "725",
    name: "Sundarban Express",
    number: "725",
    type: "Intercity",
    category: "Express",
    status: "active",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Khulna",
    toCode: "KHL",
    distanceKm: 348,
    departure: "08:15",
    arrival: "14:40",
    duration: "6h 25m",
    platform: "5",
    coaches: [
      { code: "KA", label: "Snigdha", seats: 60, booked: 18 },
      { code: "KHA", label: "Shovon Chair", seats: 80, booked: 44 },
      { code: "GA", label: "AC Seat", seats: 36, booked: 12 },
    ],
    updatedAt: "Today · 06:05",
  },
  {
    id: "742",
    name: "Turna Express",
    number: "742",
    type: "Night Intercity",
    category: "Express",
    status: "active",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Chattogram",
    toCode: "CGP",
    distanceKm: 320,
    departure: "23:15",
    arrival: "05:10",
    arrivalNextDay: true,
    duration: "5h 55m",
    platform: "4",
    coaches: [
      { code: "KA", label: "Snigdha", seats: 60, booked: 34 },
      { code: "KHA", label: "AC Berth", seats: 48, booked: 40 },
      { code: "GA", label: "Shovon Chair", seats: 80, booked: 55 },
    ],
    updatedAt: "Yesterday · 21:40",
  },
  {
    id: "703",
    name: "Mohanagar Godhuli",
    number: "703",
    type: "Intercity",
    category: "Express",
    status: "maintenance",
    statusNote: "Track maintenance block · 05 Dec",
    fromCity: "Chattogram",
    fromCode: "CGP",
    toCity: "Dhaka",
    toCode: "DAC",
    distanceKm: 320,
    departure: "16:00",
    arrival: "21:40",
    duration: "5h 40m",
    platform: "1",
    coaches: [
      { code: "KA", label: "Snigdha", seats: 60, booked: 0 },
      { code: "KHA", label: "Shovon Chair", seats: 80, booked: 0 },
    ],
    updatedAt: "02 Dec · 17:15",
  },
];

export type OperatorScheduleStatus = "published" | "pending_approval" | "draft";

export interface OperatorStop {
  sequence: number;
  code: string;
  station: string;
  arrival?: string;
  departure?: string;
  dayOffset?: number;
}

export interface OperatorSchedule {
  id: string;
  trainId: string;
  trainName: string;
  trainNumber: string;
  date: string;
  serviceDate: string;
  fromCity: string;
  fromCode: string;
  toCity: string;
  toCode: string;
  departure: string;
  arrival: string;
  duration: string;
  platform: string;
  status: OperatorScheduleStatus;
  delayMinutes: number;
  note: string;
  stops: OperatorStop[];
}

export const OPERATOR_SCHEDULES: OperatorSchedule[] = [
  {
    id: "SCH-701-1205",
    trainId: "701",
    trainName: "Suborno Express",
    trainNumber: "701",
    date: "05 Dec 2026",
    serviceDate: "2026-12-05",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Chattogram",
    toCode: "CGP",
    departure: "07:00",
    arrival: "12:15",
    duration: "5h 15m",
    platform: "3",
    status: "published",
    delayMinutes: 0,
    note: "Published and visible to passengers.",
    stops: [
      { sequence: 1, code: "DAC", station: "Dhaka Kamalapur", departure: "07:00" },
      { sequence: 2, code: "DA", station: "Dhaka Airport", arrival: "07:20", departure: "07:22" },
      { sequence: 3, code: "CML", station: "Cumilla", arrival: "09:38", departure: "09:40" },
      { sequence: 4, code: "CGP", station: "Chattogram", arrival: "12:15" },
    ],
  },
  {
    id: "SCH-709-1206",
    trainId: "709",
    trainName: "Parabat Express",
    trainNumber: "709",
    date: "06 Dec 2026",
    serviceDate: "2026-12-06",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Sylhet",
    toCode: "SYL",
    departure: "06:35",
    arrival: "13:10",
    duration: "6h 35m",
    platform: "2",
    status: "pending_approval",
    delayMinutes: 15,
    note: "Departure offset +15m pending approval · notifies 142 confirmed bookings.",
    stops: [
      { sequence: 1, code: "DAC", station: "Dhaka Kamalapur", departure: "06:35" },
      { sequence: 2, code: "BZL", station: "Bhairab Bazar", arrival: "07:55", departure: "07:58" },
      { sequence: 3, code: "SRM", station: "Srimangal", arrival: "10:35", departure: "10:39" },
      { sequence: 4, code: "SYL", station: "Sylhet", arrival: "13:10" },
    ],
  },
  {
    id: "SCH-725-1205",
    trainId: "725",
    trainName: "Sundarban Express",
    trainNumber: "725",
    date: "05 Dec 2026",
    serviceDate: "2026-12-05",
    fromCity: "Dhaka",
    fromCode: "DAC",
    toCity: "Khulna",
    toCode: "KHL",
    departure: "08:15",
    arrival: "14:40",
    duration: "6h 25m",
    platform: "5",
    status: "published",
    delayMinutes: 0,
    note: "Platform reassignment applied · operational note logged.",
    stops: [
      { sequence: 1, code: "DAC", station: "Dhaka Kamalapur", departure: "08:15" },
      { sequence: 2, code: "FRI", station: "Faridpur", arrival: "09:55", departure: "09:58" },
      { sequence: 3, code: "JSH", station: "Jessore", arrival: "12:50", departure: "12:55" },
      { sequence: 4, code: "KHL", station: "Khulna", arrival: "14:40" },
    ],
  },
  {
    id: "SCH-703-1205",
    trainId: "703",
    trainName: "Mohanagar Godhuli",
    trainNumber: "703",
    date: "05 Dec 2026",
    serviceDate: "2026-12-05",
    fromCity: "Chattogram",
    fromCode: "CGP",
    toCity: "Dhaka",
    toCode: "DAC",
    departure: "16:00",
    arrival: "21:40",
    duration: "5h 40m",
    platform: "1",
    status: "draft",
    delayMinutes: 0,
    note: "Held in draft while maintenance block is active.",
    stops: [
      { sequence: 1, code: "CGP", station: "Chattogram", departure: "16:00" },
      { sequence: 2, code: "CML", station: "Cumilla", arrival: "18:10", departure: "18:13" },
      { sequence: 3, code: "DAC", station: "Dhaka Kamalapur", arrival: "21:40" },
    ],
  },
];

export interface OperatorScheduleChange {
  id: string;
  scheduleId: string;
  title: string;
  detail: string;
  status: "pending_approval" | "applied";
  impact: string;
}

export const OPERATOR_SCHEDULE_CHANGES: OperatorScheduleChange[] = [
  {
    id: "CHG-709",
    scheduleId: "SCH-709-1206",
    title: "Schedule departure offset · Parabat Express (709)",
    detail: "06 Dec 2026 · Departure +15m (06:20 → 06:35)",
    status: "pending_approval",
    impact: "Notifies 142 confirmed bookings after approval.",
  },
  {
    id: "CHG-725",
    scheduleId: "SCH-725-1205",
    title: "Platform reassignment · Sundarban Express (725)",
    detail: "05 Dec 2026 · DAC Platform 4 → Platform 6",
    status: "applied",
    impact: "Operational note logged; no fare impact.",
  },
];

export type OperatorBookingStatus = "confirmed" | "checked_in" | "pending_review" | "cancelled";
export type OperatorPaymentStatus = "paid" | "refunded" | "pending";

export interface OperatorBooking {
  ref: string;
  status: OperatorBookingStatus;
  travelDate: string;
  trainId: string;
  trainName: string;
  trainNumber: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  coach: string;
  seats: string[];
  segment: string;
  passengerCount: number;
  passengerNames: string[];
  fare: number;
  bookedAt: string;
  payment: {
    transactionId: string;
    status: OperatorPaymentStatus;
    method: string;
  };
  note?: string;
}

export const OPERATOR_BOOKINGS: OperatorBooking[] = [
  {
    ref: "WR-2026-001198",
    status: "pending_review",
    travelDate: "05 Dec 2026",
    trainId: "701",
    trainName: "Suborno Express",
    trainNumber: "701",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    coach: "KA",
    seats: ["B1", "B2"],
    segment: "[1, 4)",
    passengerCount: 2,
    passengerNames: ["Sadia Islam", "Rafiq Hasan"],
    fare: 1710,
    bookedAt: "02 Dec 2026 · 18:40",
    payment: { transactionId: "TXN-88402", status: "paid", method: "bKash" },
    note: "Cancellation requested by passenger · review seat release.",
  },
  {
    ref: "WR-2026-001234",
    status: "confirmed",
    travelDate: "05 Dec 2026",
    trainId: "701",
    trainName: "Suborno Express",
    trainNumber: "701",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    coach: "KA",
    seats: ["C2", "C3"],
    segment: "[1, 4)",
    passengerCount: 2,
    passengerNames: ["Tanvir Ahmed", "Nusrat Jahan"],
    fare: 1750,
    bookedAt: "03 Dec 2026 · 10:15",
    payment: { transactionId: "TXN-88412", status: "paid", method: "bKash" },
  },
  {
    ref: "WR-2026-001241",
    status: "confirmed",
    travelDate: "05 Dec 2026",
    trainId: "742",
    trainName: "Turna Express",
    trainNumber: "742",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    coach: "KHA",
    seats: ["D1", "D2", "D3", "D4"],
    segment: "[1, 5)",
    passengerCount: 4,
    passengerNames: ["Ayan Rahman", "Farhana Akter", "Tahmid Chowdhury", "Mahmudul Karim"],
    fare: 2400,
    bookedAt: "03 Dec 2026 · 14:20",
    payment: { transactionId: "TXN-88420", status: "paid", method: "Nagad" },
  },
  {
    ref: "WR-2026-001255",
    status: "cancelled",
    travelDate: "05 Dec 2026",
    trainId: "725",
    trainName: "Sundarban Express",
    trainNumber: "725",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "KHL",
    toCity: "Khulna",
    coach: "KA",
    seats: ["A4"],
    segment: "[1, 4)",
    passengerCount: 1,
    passengerNames: ["Sharmin Sultana"],
    fare: 890,
    bookedAt: "01 Dec 2026 · 09:30",
    payment: { transactionId: "TXN-88430", status: "refunded", method: "SSLCommerz Card" },
    note: "Refund settled to original payment channel.",
  },
  {
    ref: "WR-2026-001267",
    status: "confirmed",
    travelDate: "06 Dec 2026",
    trainId: "709",
    trainName: "Parabat Express",
    trainNumber: "709",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "SYL",
    toCity: "Sylhet",
    coach: "KHA",
    seats: ["B1", "B2", "B3"],
    segment: "[1, 4)",
    passengerCount: 3,
    passengerNames: ["Imran Hossain", "Sadia Afrin", "Rakibul Alam"],
    fare: 2220,
    bookedAt: "04 Dec 2026 · 08:05",
    payment: { transactionId: "TXN-88441", status: "paid", method: "bKash" },
  },
];

export interface OperatorManifest {
  id: string;
  trainId: string;
  trainName: string;
  trainNumber: string;
  date: string;
  platform: string;
  route: string;
}

export const OPERATOR_MANIFESTS: OperatorManifest[] = [
  {
    id: "701-1205",
    trainId: "701",
    trainName: "Suborno Express",
    trainNumber: "701",
    date: "05 Dec 2026",
    platform: "3",
    route: "Dhaka → Chattogram",
  },
  {
    id: "742-1205",
    trainId: "742",
    trainName: "Turna Express",
    trainNumber: "742",
    date: "05 Dec 2026",
    platform: "4",
    route: "Dhaka → Chattogram",
  },
];

export interface OperatorPassenger {
  id: string;
  manifestId: string;
  name: string;
  initials: string;
  type: "ADULT" | "CHILD";
  bookingRef: string;
  coach: string;
  seat: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  segment: string;
  idMasked: string;
  phoneMasked: string;
  boarded: boolean;
}

export const OPERATOR_PASSENGERS: OperatorPassenger[] = [
  {
    id: "PSG-01",
    manifestId: "701-1205",
    name: "Tanvir Ahmed",
    initials: "TA",
    type: "ADULT",
    bookingRef: "WR-2026-001234",
    coach: "KA",
    seat: "C2",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    segment: "[1, 4)",
    idMasked: "****-****-4821",
    phoneMasked: "+880 •••••• 4231",
    boarded: true,
  },
  {
    id: "PSG-02",
    manifestId: "701-1205",
    name: "Nusrat Jahan",
    initials: "NJ",
    type: "ADULT",
    bookingRef: "WR-2026-001234",
    coach: "KA",
    seat: "C3",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    segment: "[1, 4)",
    idMasked: "****-****-9134",
    phoneMasked: "+880 •••••• 8872",
    boarded: false,
  },
  {
    id: "PSG-03",
    manifestId: "701-1205",
    name: "Sadia Islam",
    initials: "SI",
    type: "ADULT",
    bookingRef: "WR-2026-001198",
    coach: "KA",
    seat: "B1",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    segment: "[1, 4)",
    idMasked: "****-****-2270",
    phoneMasked: "+880 •••••• 1194",
    boarded: false,
  },
  {
    id: "PSG-04",
    manifestId: "701-1205",
    name: "Rafiq Hasan",
    initials: "RH",
    type: "ADULT",
    bookingRef: "WR-2026-001198",
    coach: "KA",
    seat: "B2",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    segment: "[1, 4)",
    idMasked: "****-****-6605",
    phoneMasked: "+880 •••••• 7703",
    boarded: true,
  },
  {
    id: "PSG-05",
    manifestId: "701-1205",
    name: "Mahmudul Karim",
    initials: "MK",
    type: "ADULT",
    bookingRef: "WR-2026-001234",
    coach: "GA",
    seat: "E1",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    segment: "[1, 4)",
    idMasked: "****-****-1189",
    phoneMasked: "+880 •••••• 5608",
    boarded: true,
  },
  {
    id: "PSG-06",
    manifestId: "742-1205",
    name: "Ayan Rahman",
    initials: "AR",
    type: "CHILD",
    bookingRef: "WR-2026-001241",
    coach: "KHA",
    seat: "D2",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CML",
    toCity: "Cumilla",
    segment: "[1, 3)",
    idMasked: "****-****-3042",
    phoneMasked: "+880 •••••• 6619",
    boarded: false,
  },
  {
    id: "PSG-07",
    manifestId: "742-1205",
    name: "Farhana Akter",
    initials: "FA",
    type: "ADULT",
    bookingRef: "WR-2026-001241",
    coach: "KHA",
    seat: "D1",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    segment: "[1, 5)",
    idMasked: "****-****-7712",
    phoneMasked: "+880 •••••• 4320",
    boarded: true,
  },
  {
    id: "PSG-08",
    manifestId: "742-1205",
    name: "Tahmid Chowdhury",
    initials: "TC",
    type: "ADULT",
    bookingRef: "WR-2026-001241",
    coach: "KHA",
    seat: "D3",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    segment: "[1, 5)",
    idMasked: "****-****-9950",
    phoneMasked: "+880 •••••• 2087",
    boarded: false,
  },
];

export type OperatorSupportStatus = "open" | "in_progress" | "resolved";
export type OperatorSupportPriority = "high" | "medium" | "low";

export interface OperatorSupportMessage {
  id: string;
  author: string;
  role: "Passenger" | "Operator" | "Operations Desk";
  time: string;
  body: string;
}

export interface OperatorSupportTicket {
  id: string;
  subject: string;
  category: string;
  status: OperatorSupportStatus;
  priority: OperatorSupportPriority;
  requester: string;
  bookingRef?: string;
  trainRef: string;
  createdAt: string;
  messages: OperatorSupportMessage[];
}

export const OPERATOR_SUPPORT_TICKETS: OperatorSupportTicket[] = [
  {
    id: "SUP-409",
    subject: "Seat refund & coach reassignment",
    category: "Refund & reassignment",
    status: "open",
    priority: "high",
    requester: "Tanvir Ahmed",
    bookingRef: "WR-2026-001198",
    trainRef: "Suborno Express (701)",
    createdAt: "12 Nov 2026 · 09:10",
    messages: [
      {
        id: "MSG-01",
        author: "Tanvir Ahmed",
        role: "Passenger",
        time: "12 Nov 2026 · 09:10",
        body: "Checking settlement status for cancelled booking WR-2026-001198.",
      },
      {
        id: "MSG-02",
        author: "Operations Desk",
        role: "Operations Desk",
        time: "12 Nov 2026 · 10:05",
        body: "Refund RF-2026-019 (৳855) has been settled to your original payment channel.",
      },
    ],
  },
  {
    id: "SUP-412",
    subject: "Coach KA AC cooling check",
    category: "Onboard comfort",
    status: "in_progress",
    priority: "medium",
    requester: "Nusrat Jahan",
    bookingRef: "WR-2026-001234",
    trainRef: "Suborno Express (701)",
    createdAt: "05 Dec 2026 · 07:45",
    messages: [
      {
        id: "MSG-03",
        author: "Nusrat Jahan",
        role: "Passenger",
        time: "05 Dec 2026 · 07:45",
        body: "Coach KA feels warmer than usual after Dhaka Airport. Could the crew check the AC unit?",
      },
      {
        id: "MSG-04",
        author: "Ops Desk",
        role: "Operator",
        time: "05 Dec 2026 · 08:02",
        body: "Assigned to Dhaka Mechanical Desk for an onboard check at Cumilla.",
      },
    ],
  },
  {
    id: "SUP-418",
    subject: "Luggage rack request in coach KHA",
    category: "Boarding & comfort",
    status: "open",
    priority: "medium",
    requester: "Farhana Akter",
    bookingRef: "WR-2026-001241",
    trainRef: "Turna Express (742)",
    createdAt: "05 Dec 2026 · 22:35",
    messages: [
      {
        id: "MSG-05",
        author: "Farhana Akter",
        role: "Passenger",
        time: "05 Dec 2026 · 22:35",
        body: "Travelling with a large suitcase. Is there extra luggage space in coach KHA?",
      },
    ],
  },
  {
    id: "SUP-421",
    subject: "Wheelchair assistance at Dhaka platform",
    category: "Accessibility",
    status: "resolved",
    priority: "low",
    requester: "Rafiq Hasan",
    bookingRef: "WR-2026-001198",
    trainRef: "Suborno Express (701)",
    createdAt: "04 Dec 2026 · 16:20",
    messages: [
      {
        id: "MSG-06",
        author: "Rafiq Hasan",
        role: "Passenger",
        time: "04 Dec 2026 · 16:20",
        body: "Requesting wheelchair assistance to Platform 3 before departure.",
      },
      {
        id: "MSG-07",
        author: "Ops Desk",
        role: "Operator",
        time: "04 Dec 2026 · 16:48",
        body: "Confirmed with station staff. Assistance will meet you at the main gate at 06:20.",
      },
    ],
  },
];

export interface OperatorAdvisory {
  id: string;
  title: string;
  detail: string;
  severity: "info" | "warning" | "critical";
  scope: string;
  issuedAt: string;
}

export const OPERATOR_ADVISORIES: OperatorAdvisory[] = [
  {
    id: "ADV-01",
    title: "Padma corridor signal calibration",
    detail: "Sundarban Express (725) may run +10 min during signal calibration near Faridpur.",
    severity: "warning",
    scope: "Dhaka → Khulna",
    issuedAt: "05 Dec 2026 · 06:30",
  },
  {
    id: "ADV-02",
    title: "Platform change at Dhaka Kamalapur",
    detail: "Suborno Express (701) departs from Platform 3. Confirm coach KA boarding queue.",
    severity: "info",
    scope: "Dhaka → Chattogram",
    issuedAt: "05 Dec 2026 · 06:05",
  },
  {
    id: "ADV-03",
    title: "Maintenance block on Chattogram return",
    detail: "Mohanagar Godhuli (703) is held in draft while the track maintenance block is active.",
    severity: "critical",
    scope: "Chattogram → Dhaka",
    issuedAt: "04 Dec 2026 · 21:10",
  },
];

export const OPERATOR_SUMMARY = {
  totalBookings: 12480,
  totalDelta: "+8.2% this week",
  todayBookings: 418,
  upcomingTrains: 24,
  activeSchedules: 38,
  availableSeats: 3142,
  pendingTasks: 7,
  onTimeRate: "94.6%",
} as const;
