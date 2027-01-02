import type { Metadata } from "next";

import BookingsManager from "@/components/Dashboards/Operator/BookingsManager";

export const metadata: Metadata = {
  title: "Operator Booking Management | World Railway",
  description: "Sample scoped booking queue, cancellation requests, and booking allocation editor.",
};

export default function OperatorBookingsPage() {
  return <BookingsManager />;
}
