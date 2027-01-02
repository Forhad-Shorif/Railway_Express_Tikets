import type { Metadata } from "next";

import PassengersManager from "@/components/Dashboards/Operator/PassengersManager";

export const metadata: Metadata = {
  title: "Operator Passenger Management | World Railway",
  description: "Sample least-privilege passenger manifest and local check-in controls.",
};

export default function OperatorPassengersPage() {
  return <PassengersManager />;
}
