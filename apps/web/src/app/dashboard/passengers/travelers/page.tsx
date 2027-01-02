import type { Metadata } from "next";

import SavedPassengersManager from "@/components/Dashboards/Passenger/SavedPassengersManager";

export const metadata: Metadata = {
  title: "Saved Passengers | World Railway",
  description: "Sample companion records with local add, archive, and restore controls.",
};

export default function PassengerSavedPassengersPage() {
  return <SavedPassengersManager />;
}
