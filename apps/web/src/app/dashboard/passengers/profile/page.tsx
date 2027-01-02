import type { Metadata } from "next";

import ProfileManager from "@/components/Dashboards/Passenger/ProfileManager";

export const metadata: Metadata = {
  title: "Passenger Profile | World Railway",
  description: "Sample passenger profile, travel preferences, and account security controls.",
};

export default function PassengerProfilePage() {
  return <ProfileManager />;
}
