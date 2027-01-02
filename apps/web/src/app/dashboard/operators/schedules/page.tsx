import type { Metadata } from "next";

import SchedulesManager from "@/components/Dashboards/Operator/SchedulesManager";

export const metadata: Metadata = {
  title: "Operator Schedule Management | World Railway",
  description: "Sample schedule list, route stop editor, and dispatch change workflow.",
};

export default function OperatorSchedulesPage() {
  return <SchedulesManager />;
}
