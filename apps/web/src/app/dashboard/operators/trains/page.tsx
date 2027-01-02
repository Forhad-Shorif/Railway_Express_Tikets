import type { Metadata } from "next";

import TrainsManager from "@/components/Dashboards/Operator/TrainsManager";

export const metadata: Metadata = {
  title: "Operator Train Management | World Railway",
  description: "Sample train roster, coach configuration, and local train management form.",
};

export default function OperatorTrainsPage() {
  return <TrainsManager />;
}
