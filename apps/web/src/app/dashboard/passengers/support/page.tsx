import type { Metadata } from "next";

import PassengerSupportManager from "@/components/Dashboards/Passenger/PassengerSupportManager";

export const metadata: Metadata = {
  title: "Support & Reviews | World Railway",
  description: "Sample passenger support tickets, local replies, and completed journey reviews.",
};

export default function PassengerSupportPage() {
  return <PassengerSupportManager />;
}
