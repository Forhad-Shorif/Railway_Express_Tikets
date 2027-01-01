// Static sample data for public pages until schedule/status/notice APIs exist.

export interface TrainStop {
  station: string;
  time: string;
}

export type ScheduleStatus = "on-time" | "delayed" | "non-stop";

export interface ScheduleService {
  id: string;
  name: string;
  number: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  departure: string;
  arrival: string;
  arrivalNextDay?: boolean;
  duration: string;
  offDay: string;
  status: ScheduleStatus;
  statusNote?: string;
  corridor: string;
  window: "morning" | "afternoon" | "night";
  summary: string;
  classes: string[];
  fareFrom: number;
  stops: TrainStop[];
}

export const CORRIDORS = [
  "All Corridors",
  "Dhaka → Chattogram",
  "Dhaka → Sylhet",
  "Dhaka → Khulna",
  "Dhaka → Rajshahi",
] as const;

export const DEPARTURE_WINDOWS = [
  { id: "all", label: "All Day" },
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "night", label: "Night" },
] as const;

export const SCHEDULE_SERVICES: ScheduleService[] = [
  {
    id: "701",
    name: "Suborno Express",
    number: "701",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    departure: "07:00",
    arrival: "12:15",
    duration: "5h 15m",
    offDay: "Monday",
    status: "on-time",
    corridor: "Dhaka → Chattogram",
    window: "morning",
    summary: "5h 15m · 4 stops",
    classes: ["AC Berth", "Snigdha", "Shovon Chair"],
    fareFrom: 405,
    stops: [
      { station: "Dhaka", time: "07:00" },
      { station: "Airport", time: "07:22" },
      { station: "Cumilla", time: "09:40" },
      { station: "Chattogram", time: "12:15" },
    ],
  },
  {
    id: "709",
    name: "Parabat Express",
    number: "709",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "SYL",
    toCity: "Sylhet",
    departure: "06:35",
    arrival: "13:10",
    duration: "6h 35m",
    offDay: "Tuesday",
    status: "delayed",
    statusNote: "+15m notice",
    corridor: "Dhaka → Sylhet",
    window: "morning",
    summary: "6h 35m · 6 stops",
    classes: ["Snigdha", "Shovon Chair"],
    fareFrom: 375,
    stops: [
      { station: "Dhaka", time: "06:35" },
      { station: "Bhairab Bazar", time: "08:05" },
      { station: "Srimangal", time: "10:55" },
      { station: "Sylhet", time: "13:10" },
    ],
  },
  {
    id: "725",
    name: "Sundarban Express",
    number: "725",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "KHL",
    toCity: "Khulna",
    departure: "08:15",
    arrival: "14:40",
    duration: "6h 25m",
    offDay: "Wednesday",
    status: "on-time",
    corridor: "Dhaka → Khulna",
    window: "morning",
    summary: "6h 25m · Padma Bridge",
    classes: ["Snigdha", "AC Berth", "Shovon Chair"],
    fareFrom: 500,
    stops: [
      { station: "Dhaka", time: "08:15" },
      { station: "Mawa / Padma Bridge", time: "09:05" },
      { station: "Bhanga", time: "09:42" },
      { station: "Jashore", time: "13:15" },
      { station: "Khulna", time: "14:40" },
    ],
  },
  {
    id: "791",
    name: "Banalata Express",
    number: "791",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "RAJ",
    toCity: "Rajshahi",
    departure: "13:30",
    arrival: "18:15",
    duration: "4h 45m",
    offDay: "Friday",
    status: "non-stop",
    corridor: "Dhaka → Rajshahi",
    window: "afternoon",
    summary: "4h 45m · Direct",
    classes: ["Snigdha", "Shovon Chair"],
    fareFrom: 375,
    stops: [
      { station: "Dhaka", time: "13:30" },
      { station: "Biman Bandar", time: "13:55" },
      { station: "Rajshahi", time: "18:15" },
    ],
  },
  {
    id: "759",
    name: "Padma Express",
    number: "759",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "RAJ",
    toCity: "Rajshahi",
    departure: "22:45",
    arrival: "04:30",
    arrivalNextDay: true,
    duration: "5h 45m",
    offDay: "Tuesday",
    status: "on-time",
    corridor: "Dhaka → Rajshahi",
    window: "night",
    summary: "5h 45m · 5 stops",
    classes: ["Snigdha", "AC Berth", "Shovon Chair"],
    fareFrom: 415,
    stops: [
      { station: "Dhaka", time: "22:45" },
      { station: "Airport", time: "23:10" },
      { station: "Tangail", time: "00:20" },
      { station: "Ishwardi", time: "02:45" },
      { station: "Rajshahi", time: "04:30" },
    ],
  },
  {
    id: "788",
    name: "Sonar Bangla Express",
    number: "788",
    fromCode: "DAC",
    fromCity: "Dhaka",
    toCode: "CGP",
    toCity: "Chattogram",
    departure: "15:00",
    arrival: "20:10",
    duration: "5h 10m",
    offDay: "Sunday",
    status: "on-time",
    corridor: "Dhaka → Chattogram",
    window: "afternoon",
    summary: "5h 10m · 4 stops",
    classes: ["Snigdha", "AC Berth", "Shovon Chair"],
    fareFrom: 405,
    stops: [
      { station: "Dhaka", time: "15:00" },
      { station: "Airport", time: "15:22" },
      { station: "Feni", time: "17:50" },
      { station: "Chattogram", time: "20:10" },
    ],
  },
];

export type LiveStatus = "on-time" | "delayed" | "boarding" | "suspended";

export interface LiveStop {
  station: string;
  time: string;
  state: "passed" | "next" | "eta" | "boarding" | "skipped";
  note: string;
}

export interface LiveTrain {
  id: string;
  name: string;
  number: string;
  route: string;
  status: LiveStatus;
  statusLabel: string;
  message: string;
  speed: number;
  signalBlock: string;
  progress: number;
  remaining: string;
  consist: string;
  boardSummary: string;
  boardNote: string;
  stops: LiveStop[];
}

export const LIVE_TRAINS: LiveTrain[] = [
  {
    id: "701",
    name: "Suborno Express",
    number: "701",
    route: "DAC → CGP",
    status: "on-time",
    statusLabel: "ON TIME",
    message: "Departed Dhaka Platform 02 · Cruising near Brahmanbaria · Next stop: Cumilla (09:38)",
    speed: 108,
    signalBlock: "BLK-CML-14",
    progress: 58,
    remaining: "58% completed · 112 km remaining",
    consist: "AC_B · AC_S · Snigdha · S_Chair (16 coaches)",
    boardSummary: "Cruising at 108 km/h · Next stop Cumilla (09:38)",
    boardNote: "ON TIME",
    stops: [
      { station: "Dhaka (DAC)", time: "07:00", state: "passed", note: "Platform 02 · Departed" },
      { station: "Airport (DA)", time: "07:22", state: "passed", note: "On schedule" },
      { station: "Cumilla (CML)", time: "09:38", state: "next", note: "Approaching · 2m halt" },
      { station: "Chattogram (CGP)", time: "12:15", state: "eta", note: "Final destination" },
    ],
  },
  {
    id: "725",
    name: "Sundarban Express",
    number: "725",
    route: "DAC → KHL",
    status: "boarding",
    statusLabel: "BOARDING · 08:15",
    message: "Boarding at Dhaka Platform 05 · Padma Bridge corridor",
    speed: 0,
    signalBlock: "BLK-DHK-05",
    progress: 0,
    remaining: "0% completed · Not departed",
    consist: "Snigdha · AC_B · S_Chair (14 coaches)",
    boardSummary: "Boarding at Dhaka Platform 05 · Padma Bridge corridor",
    boardNote: "BOARDING · 08:15",
    stops: [
      { station: "Dhaka (DAC)", time: "08:15", state: "boarding", note: "Platform 05 · Boarding" },
      { station: "Mawa / Padma Bridge", time: "09:05", state: "eta", note: "Estimated" },
      { station: "Bhanga", time: "09:42", state: "eta", note: "Estimated" },
      { station: "Khulna (KHL)", time: "14:40", state: "eta", note: "Final destination" },
    ],
  },
  {
    id: "709",
    name: "Parabat Express",
    number: "709",
    route: "DAC → SYL",
    status: "delayed",
    statusLabel: "DELAYED · +15M",
    message: "Signal clearance near Bhairab · +15m operational offset",
    speed: 42,
    signalBlock: "BLK-BRB-03",
    progress: 12,
    remaining: "12% completed · +15m offset",
    consist: "Snigdha · S_Chair (12 coaches)",
    boardSummary: "Signal clearance near Bhairab · +15m operational offset",
    boardNote: "DELAYED · +15M",
    stops: [
      { station: "Dhaka (DAC)", time: "06:35", state: "passed", note: "Departed +15m late" },
      { station: "Bhairab Bazar", time: "08:20", state: "next", note: "Signal clearance" },
      { station: "Srimangal", time: "10:55", state: "eta", note: "Estimated" },
      { station: "Sylhet (SYL)", time: "13:10", state: "eta", note: "Final destination" },
    ],
  },
  {
    id: "788",
    name: "Sonar Bangla Express",
    number: "788",
    route: "DAC → CGP",
    status: "on-time",
    statusLabel: "ON TIME",
    message: "Cruising at 112 km/h · Passed Feni · Next stop Dhaka Airport",
    speed: 112,
    signalBlock: "BLK-FEN-07",
    progress: 64,
    remaining: "64% completed · 96 km remaining",
    consist: "Snigdha · AC_B · S_Chair (16 coaches)",
    boardSummary: "Cruising at 112 km/h · Passed Feni",
    boardNote: "ON TIME",
    stops: [
      { station: "Dhaka (DAC)", time: "15:00", state: "passed", note: "On schedule" },
      { station: "Airport (DA)", time: "17:45", state: "next", note: "Approaching" },
      { station: "Feni", time: "19:02", state: "passed", note: "Passed" },
      { station: "Chattogram (CGP)", time: "20:10", state: "eta", note: "Final destination" },
    ],
  },
  {
    id: "703",
    name: "Mohanagar Godhuli",
    number: "703",
    route: "CGP → DAC",
    status: "suspended",
    statusLabel: "SUSPENDED",
    message: "Suspended today due to a maintenance block between Akhaura and Laksam",
    speed: 0,
    signalBlock: "—",
    progress: 0,
    remaining: "Service not running",
    consist: "Snigdha · AC_B · S_Chair (14 coaches)",
    boardSummary: "Suspended today due to track maintenance block",
    boardNote: "SUSPENDED",
    stops: [
      { station: "Chattogram (CGP)", time: "—", state: "skipped", note: "Suspended" },
      { station: "Laksam", time: "—", state: "skipped", note: "Suspended" },
      { station: "Dhaka (DAC)", time: "—", state: "skipped", note: "Suspended" },
    ],
  },
];

export interface ServiceNotice {
  id: string;
  category: "cancelled" | "offset" | "normal";
  badge: string;
  trainRef: string;
  date: string;
  title: string;
  body: string;
  actions: { label: string; href: string }[];
}

export const SERVICE_NOTICES: ServiceNotice[] = [
  {
    id: "703-cancelled",
    category: "cancelled",
    badge: "TRAIN CANCELLED",
    trainRef: "703 · CGP → DAC",
    date: "09 Dec 2026 · Asia/Dhaka",
    title: "Mohanagar Godhuli (703) suspended for track maintenance",
    body: "Scheduled track replacement between Akhaura and Laksam suspends today's 703 service. In a live deployment, confirmed bookings would be eligible for a full refund to the original payment channel and pending journey reminders would be cancelled automatically.",
    actions: [
      { label: "Check refund status", href: "/refunds" },
      { label: "Find alternate train", href: "/schedules" },
    ],
  },
  {
    id: "709-offset",
    category: "offset",
    badge: "SCHEDULE OFFSET",
    trainRef: "709 · DAC → SYL",
    date: "09 Dec 2026 · Asia/Dhaka",
    title: "Parabat Express (709) departing 15 minutes later",
    body: "Departure from Dhaka Kamalapur shifts from 06:20 to 06:35 due to a signal inspection. In a live deployment, 24h and 4h passenger reminders would be recalculated automatically.",
    actions: [{ label: "View timetable", href: "/schedules" }],
  },
  {
    id: "padma-normal",
    category: "normal",
    badge: "CORRIDOR NORMAL",
    trainRef: "Padma Bridge Link",
    date: "09 Dec 2026 · Asia/Dhaka",
    title: "Dhaka → Khulna & Rajshahi corridors operating normally",
    body: "Padma Bridge rail services are shown as running on schedule in this sample feed, with no holiday or weather closures listed.",
    actions: [{ label: "Check live status", href: "/train-status" }],
  },
];

export interface Destination {
  id: string;
  title: string;
  hubCode: string;
  description: string;
  href: string;
  image: string;
  alt: string;
  highlights: string[];
  railNote: string;
  relatedScheduleIds: string[];
}

export const DESTINATIONS: Destination[] = [
  {
    id: "coxs-bazar",
    title: "Cox's Bazar",
    hubCode: "CXB",
    description:
      "Direct rail access to the world's longest natural sea beach and coastal hills.",
    href: "/routes?to=coxs-bazar",
    image: "/destination_cox_s_bazar.jpeg",
    alt: "Railway station architecture at Cox's Bazar at sunset",
    highlights: ["Coastal rail gateway", "Beach and hill day trips"],
    railNote: "Cox's Bazar services are not loaded in the sample timetable yet.",
    relatedScheduleIds: [],
  },
  {
    id: "sylhet",
    title: "Sylhet",
    hubCode: "ZYL",
    description: "Emerald tea gardens, haor wetlands, and serene northeastern valleys.",
    href: "/routes?to=sylhet",
    image: "/Image/route_visual_sylhet_tea_valley/screen.jpeg",
    alt: "Passenger train crossing misty emerald tea gardens in Sylhet",
    highlights: ["Tea garden valleys", "Srimangal stop on Parabat Express"],
    railNote: "Sample timetable includes Parabat Express via Srimangal.",
    relatedScheduleIds: ["709"],
  },
  {
    id: "chattogram",
    title: "Chattogram",
    hubCode: "CGP",
    description:
      "Bangladesh's vibrant port city surrounded by lush hills and Patenga coast.",
    href: "/routes?to=chattogram",
    image: "/Image/route_visual_chattogram_coast/screen.jpeg",
    alt: "Intercity train curving along coastal hills near Chattogram at dusk",
    highlights: ["Port city coastal corridor", "Frequent intercity services"],
    railNote: "Sample timetable includes Suborno Express and Sonar Bangla Express.",
    relatedScheduleIds: ["701", "788"],
  },
  {
    id: "rajshahi",
    title: "Rajshahi",
    hubCode: "RJH",
    description: "Historic Padma riverfront, silk heritage, and ancient terracotta temples.",
    href: "/routes?to=rajshahi",
    image: "/destination_rajshahi.jpeg",
    alt: "Terracotta temples and boats on the Padma riverfront in Rajshahi",
    highlights: ["Padma riverfront", "Silk and heritage circuit"],
    railNote: "Sample timetable includes Banalata Express and Padma Express.",
    relatedScheduleIds: ["791", "759"],
  },
  {
    id: "khulna",
    title: "Khulna",
    hubCode: "KHL",
    description:
      "Gateway to the Sundarbans mangrove forest and Bagerhat's historic mosques.",
    href: "/routes?to=khulna",
    image: "/destination_khulna.jpeg",
    alt: "Steel truss railway bridge over a southern Bangladesh river at sunset",
    highlights: ["Gateway to the Sundarbans", "Padma Bridge crossing"],
    railNote: "Sample timetable includes Sundarban Express via Padma Bridge.",
    relatedScheduleIds: ["725"],
  },
  {
    id: "rangpur",
    title: "Rangpur",
    hubCode: "RDP",
    description: "Northern cultural hub home to Tajhat Palace and expansive green plains.",
    href: "/routes?to=rangpur",
    image: "/bangladesh_train.jpeg",
    alt: "Train crossing green plains at sunrise in northern Bangladesh",
    highlights: ["Northern plains", "Tajhat Palace heritage"],
    railNote: "Rangpur services are not loaded in the sample timetable yet.",
    relatedScheduleIds: [],
  },
  {
    id: "mymensingh",
    title: "Mymensingh",
    hubCode: "MJA",
    description:
      "Scenic Brahmaputra riverbanks, Shashi Lodge, and historic university town.",
    href: "/routes?to=mymensingh",
    image: "/Image/forgot_password_visual_signal_viaduct/screen.jpeg",
    alt: "Railway viaduct glowing across the river at night near Mymensingh",
    highlights: ["Brahmaputra riverfront", "Historic university town"],
    railNote: "Mymensingh services are not loaded in the sample timetable yet.",
    relatedScheduleIds: [],
  },
  {
    id: "srimangal",
    title: "Srimangal",
    hubCode: "SRM",
    description: "Bangladesh's tea capital bordering Lawachara National Park's rainforest.",
    href: "/routes?to=srimangal",
    image: "/destination_srimangal.jpeg",
    alt: "Train passing through tea gardens in Srimangal",
    highlights: ["Tea capital", "Lawachara rainforest"],
    railNote: "Parabat Express stops at Srimangal in the sample timetable.",
    relatedScheduleIds: ["709"],
  },
];

export type FleetStatus = "active" | "maintenance";

export interface FleetTrain {
  id: string;
  name: string;
  number: string;
  fromCity: string;
  toCity: string;
  departure: string;
  arrival: string;
  arrivalNextDay?: boolean;
  duration: string;
  coaches: number;
  seats: number;
  fareFrom: number;
  classes: string[];
  status: FleetStatus;
  statusNote: string;
}

export const FLEET_TRAINS: FleetTrain[] = [
  {
    id: "701",
    name: "Suborno Express",
    number: "701",
    fromCity: "Dhaka (DAC)",
    toCity: "Chattogram (CGP)",
    departure: "07:00",
    arrival: "12:15",
    duration: "5h 15m",
    coaches: 14,
    seats: 820,
    fareFrom: 405,
    classes: ["AC Berth", "Snigdha", "Shovon Chair"],
    status: "active",
    statusNote: "In service",
  },
  {
    id: "742",
    name: "Turna Express",
    number: "742",
    fromCity: "Dhaka (DAC)",
    toCity: "Chattogram (CGP)",
    departure: "23:15",
    arrival: "05:10",
    arrivalNextDay: true,
    duration: "5h 55m",
    coaches: 16,
    seats: 910,
    fareFrom: 405,
    classes: ["Snigdha", "AC Berth", "Shovon Chair"],
    status: "active",
    statusNote: "In service",
  },
  {
    id: "788",
    name: "Sonar Bangla Express",
    number: "788",
    fromCity: "Dhaka (DAC)",
    toCity: "Chattogram (CGP)",
    departure: "15:00",
    arrival: "20:10",
    duration: "5h 10m",
    coaches: 16,
    seats: 880,
    fareFrom: 405,
    classes: ["Snigdha", "AC Berth", "Shovon Chair"],
    status: "active",
    statusNote: "In service",
  },
  {
    id: "709",
    name: "Parabat Express",
    number: "709",
    fromCity: "Dhaka (DAC)",
    toCity: "Sylhet (SYL)",
    departure: "06:35",
    arrival: "13:10",
    duration: "6h 35m",
    coaches: 12,
    seats: 640,
    fareFrom: 375,
    classes: ["Snigdha", "Shovon Chair"],
    status: "active",
    statusNote: "Running with +15m notice",
  },
  {
    id: "753",
    name: "Silkcity Express",
    number: "753",
    fromCity: "Dhaka (DAC)",
    toCity: "Rajshahi (RJH)",
    departure: "14:30",
    arrival: "20:20",
    duration: "5h 50m",
    coaches: 13,
    seats: 760,
    fareFrom: 415,
    classes: ["Snigdha", "AC Berth", "Shovon Chair"],
    status: "active",
    statusNote: "In service",
  },
  {
    id: "703",
    name: "Mohanagar Godhuli",
    number: "703",
    fromCity: "Chattogram (CGP)",
    toCity: "Dhaka (DAC)",
    departure: "16:00",
    arrival: "21:40",
    duration: "5h 40m",
    coaches: 14,
    seats: 780,
    fareFrom: 405,
    classes: ["Snigdha", "AC Berth", "Shovon Chair"],
    status: "maintenance",
    statusNote: "Suspended today for track maintenance",
  },
];
