import type { Metadata } from "next";

import SavedRoutesManager from "@/components/Dashboards/Passenger/SavedRoutesManager";

export const metadata: Metadata = {
  title: "Saved Routes | World Railway",
  description: "Sample saved passenger routes with local-only bookmark controls.",
};

export default function PassengerSavedRoutesPage() {
  return <SavedRoutesManager />;
}
