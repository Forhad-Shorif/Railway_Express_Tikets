import type { Metadata } from "next";

import TravelPlannerManager from "@/components/Dashboards/Passenger/TravelPlannerManager";

export const metadata: Metadata = {
  title: "Travel Planner | World Railway",
  description: "Sample travel planner with wishlist favorites, saved searches, and local trip plans.",
};

export default function PassengerTravelPlannerPage() {
  return <TravelPlannerManager />;
}
