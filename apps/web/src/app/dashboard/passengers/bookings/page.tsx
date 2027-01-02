import type { Metadata } from "next";

import BookingsManager from "@/components/Dashboards/Passenger/BookingsManager";

export const metadata: Metadata = {
  title: "My Bookings | World Railway",
  description: "Sample passenger booking wallet with tickets, filters, and demo-only actions.",
};

export default function PassengerBookingsPage() {
  return <BookingsManager />;
}
