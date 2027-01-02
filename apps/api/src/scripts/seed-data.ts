// What: Demo railway master data — districts, stations, trains, routes and class inventories.
// Why: The public UI and booking APIs need real database-backed records; these seeded
//      values are clearly sample pilot data, not official Bangladesh Railway figures.
// How: The seed runner upserts each record by its stable business key and generates
//      upcoming dated schedules from the route stop times.

export interface SeedDistrict {
  nameEn: string;
  nameBn: string;
  division: string;
}

export interface SeedStation {
  stationCode: string;
  nameEn: string;
  nameBn: string;
  district: string;
  division: string;
}

export interface SeedStop {
  stationCode: string;
  stopOrder: number;
  arrivalTime?: string;
  departureTime?: string;
  dayOffset: number;
  distanceKm: number;
}

export interface SeedCoachClass {
  coachType: string;
  totalSeats: number;
  fullRouteFare: number;
}

export interface SeedTrainRoute {
  trainNumber: string;
  nameEn: string;
  nameBn: string;
  trainType: string;
  classes: SeedCoachClass[];
  stops: SeedStop[];
}

export const SEED_DISTRICTS: SeedDistrict[] = [
  { nameEn: "Dhaka", nameBn: "ঢাকা", division: "Dhaka" },
  { nameEn: "Chattogram", nameBn: "চট্টগ্রাম", division: "Chattogram" },
  { nameEn: "Cox's Bazar", nameBn: "কক্সবাজার", division: "Chattogram" },
  { nameEn: "Cumilla", nameBn: "কুমিল্লা", division: "Chattogram" },
  { nameEn: "Feni", nameBn: "ফেনী", division: "Chattogram" },
  { nameEn: "Brahmanbaria", nameBn: "ব্রাহ্মণবাড়িয়া", division: "Chattogram" },
  { nameEn: "Sylhet", nameBn: "সিলেট", division: "Sylhet" },
  { nameEn: "Khulna", nameBn: "খুলনা", division: "Khulna" },
  { nameEn: "Jashore", nameBn: "যশোর", division: "Khulna" },
  { nameEn: "Rajshahi", nameBn: "রাজশাহী", division: "Rajshahi" },
  { nameEn: "Pabna", nameBn: "পাবনা", division: "Rajshahi" },
];

export const SEED_STATIONS: SeedStation[] = [
  { stationCode: "DAC", nameEn: "Dhaka", nameBn: "ঢাকা", district: "Dhaka", division: "Dhaka" },
  { stationCode: "DA", nameEn: "Airport", nameBn: "বিমানবন্দর", district: "Dhaka", division: "Dhaka" },
  { stationCode: "CGP", nameEn: "Chattogram", nameBn: "চট্টগ্রাম", district: "Chattogram", division: "Chattogram" },
  { stationCode: "CXB", nameEn: "Cox's Bazar", nameBn: "কক্সবাজার", district: "Cox's Bazar", division: "Chattogram" },
  { stationCode: "CML", nameEn: "Cumilla", nameBn: "কুমিল্লা", district: "Cumilla", division: "Chattogram" },
  { stationCode: "FNI", nameEn: "Feni", nameBn: "ফেনী", district: "Feni", division: "Chattogram" },
  { stationCode: "AKH", nameEn: "Akhaura", nameBn: "আখাউড়া", district: "Brahmanbaria", division: "Chattogram" },
  { stationCode: "SYL", nameEn: "Sylhet", nameBn: "সিলেট", district: "Sylhet", division: "Sylhet" },
  { stationCode: "JSR", nameEn: "Jashore", nameBn: "যশোর", district: "Jashore", division: "Khulna" },
  { stationCode: "KHL", nameEn: "Khulna", nameBn: "খুলনা", district: "Khulna", division: "Khulna" },
  { stationCode: "ISD", nameEn: "Ishwardi", nameBn: "ঈশ্বরদী", district: "Pabna", division: "Rajshahi" },
  { stationCode: "RJH", nameEn: "Rajshahi", nameBn: "রাজশাহী", district: "Rajshahi", division: "Rajshahi" },
];

export const SEED_TRAIN_ROUTES: SeedTrainRoute[] = [
  {
    trainNumber: "701",
    nameEn: "Subarna Express",
    nameBn: "সুবর্ণ এক্সপ্রেস",
    trainType: "Intercity Express",
    classes: [
      { coachType: "SNIGDHA", totalSeats: 60, fullRouteFare: 855 },
      { coachType: "AC_S", totalSeats: 40, fullRouteFare: 655 },
      { coachType: "S_CHAIR", totalSeats: 80, fullRouteFare: 450 },
    ],
    stops: [
      { stationCode: "DAC", stopOrder: 1, departureTime: "07:00", dayOffset: 0, distanceKm: 0 },
      { stationCode: "DA", stopOrder: 2, arrivalTime: "07:35", departureTime: "07:37", dayOffset: 0, distanceKm: 25 },
      { stationCode: "CML", stopOrder: 3, arrivalTime: "09:25", departureTime: "09:30", dayOffset: 0, distanceKm: 110 },
      { stationCode: "FNI", stopOrder: 4, arrivalTime: "10:35", departureTime: "10:37", dayOffset: 0, distanceKm: 165 },
      { stationCode: "CGP", stopOrder: 5, arrivalTime: "12:15", dayOffset: 0, distanceKm: 280 },
    ],
  },
  {
    trainNumber: "788",
    nameEn: "Sonar Bangla Express",
    nameBn: "সোনার বাংলা এক্সপ্রেস",
    trainType: "Intercity Express",
    classes: [
      { coachType: "SNIGDHA", totalSeats: 60, fullRouteFare: 855 },
      { coachType: "AC_S", totalSeats: 40, fullRouteFare: 655 },
      { coachType: "S_CHAIR", totalSeats: 80, fullRouteFare: 450 },
    ],
    stops: [
      { stationCode: "DAC", stopOrder: 1, departureTime: "15:00", dayOffset: 0, distanceKm: 0 },
      { stationCode: "DA", stopOrder: 2, arrivalTime: "15:35", departureTime: "15:37", dayOffset: 0, distanceKm: 25 },
      { stationCode: "CML", stopOrder: 3, arrivalTime: "17:25", departureTime: "17:30", dayOffset: 0, distanceKm: 110 },
      { stationCode: "FNI", stopOrder: 4, arrivalTime: "18:35", departureTime: "18:37", dayOffset: 0, distanceKm: 165 },
      { stationCode: "CGP", stopOrder: 5, arrivalTime: "20:10", dayOffset: 0, distanceKm: 280 },
    ],
  },
  {
    trainNumber: "709",
    nameEn: "Parabat Express",
    nameBn: "পারাবত এক্সপ্রেস",
    trainType: "Intercity Express",
    classes: [
      { coachType: "SNIGDHA", totalSeats: 60, fullRouteFare: 740 },
      { coachType: "AC_S", totalSeats: 40, fullRouteFare: 560 },
      { coachType: "S_CHAIR", totalSeats: 80, fullRouteFare: 380 },
    ],
    stops: [
      { stationCode: "DAC", stopOrder: 1, departureTime: "06:20", dayOffset: 0, distanceKm: 0 },
      { stationCode: "DA", stopOrder: 2, arrivalTime: "06:55", departureTime: "06:57", dayOffset: 0, distanceKm: 25 },
      { stationCode: "AKH", stopOrder: 3, arrivalTime: "09:15", departureTime: "09:20", dayOffset: 0, distanceKm: 120 },
      { stationCode: "SYL", stopOrder: 4, arrivalTime: "13:00", dayOffset: 0, distanceKm: 300 },
    ],
  },
  {
    trainNumber: "725",
    nameEn: "Sundarban Express",
    nameBn: "সুন্দরবন এক্সপ্রেস",
    trainType: "Intercity Express",
    classes: [
      { coachType: "SNIGDHA", totalSeats: 60, fullRouteFare: 890 },
      { coachType: "AC_B", totalSeats: 32, fullRouteFare: 1250 },
      { coachType: "S_CHAIR", totalSeats: 80, fullRouteFare: 480 },
    ],
    stops: [
      { stationCode: "DAC", stopOrder: 1, departureTime: "08:15", dayOffset: 0, distanceKm: 0 },
      { stationCode: "JSR", stopOrder: 2, arrivalTime: "12:20", departureTime: "12:25", dayOffset: 0, distanceKm: 200 },
      { stationCode: "KHL", stopOrder: 3, arrivalTime: "14:40", dayOffset: 0, distanceKm: 280 },
    ],
  },
  {
    trainNumber: "759",
    nameEn: "Padma Express",
    nameBn: "পদ্মা এক্সপ্রেস",
    trainType: "Intercity Express",
    classes: [
      { coachType: "SNIGDHA", totalSeats: 60, fullRouteFare: 940 },
      { coachType: "AC_S", totalSeats: 40, fullRouteFare: 720 },
      { coachType: "S_CHAIR", totalSeats: 80, fullRouteFare: 510 },
    ],
    stops: [
      { stationCode: "DAC", stopOrder: 1, departureTime: "07:45", dayOffset: 0, distanceKm: 0 },
      { stationCode: "ISD", stopOrder: 2, arrivalTime: "11:00", departureTime: "11:05", dayOffset: 0, distanceKm: 190 },
      { stationCode: "RJH", stopOrder: 3, arrivalTime: "13:25", dayOffset: 0, distanceKm: 290 },
    ],
  },
  {
    trainNumber: "781",
    nameEn: "Cox's Bazar Express",
    nameBn: "কক্সবাজার এক্সপ্রেস",
    trainType: "Intercity Express",
    classes: [
      { coachType: "SNIGDHA", totalSeats: 60, fullRouteFare: 1035 },
      { coachType: "AC_S", totalSeats: 40, fullRouteFare: 810 },
      { coachType: "S_CHAIR", totalSeats: 80, fullRouteFare: 550 },
    ],
    stops: [
      { stationCode: "DAC", stopOrder: 1, departureTime: "06:15", dayOffset: 0, distanceKm: 0 },
      { stationCode: "DA", stopOrder: 2, arrivalTime: "06:50", departureTime: "06:52", dayOffset: 0, distanceKm: 25 },
      { stationCode: "CML", stopOrder: 3, arrivalTime: "08:40", departureTime: "08:45", dayOffset: 0, distanceKm: 110 },
      { stationCode: "FNI", stopOrder: 4, arrivalTime: "09:50", departureTime: "09:52", dayOffset: 0, distanceKm: 165 },
      { stationCode: "CGP", stopOrder: 5, arrivalTime: "11:00", departureTime: "11:15", dayOffset: 0, distanceKm: 280 },
      { stationCode: "CXB", stopOrder: 6, arrivalTime: "13:30", dayOffset: 0, distanceKm: 420 },
    ],
  },
];

// How many future days of schedules the seed script generates.
export const SEED_UPCOMING_DAYS = 45;
