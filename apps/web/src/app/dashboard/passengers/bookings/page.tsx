import type { Metadata } from "next";

import BookingsManager from "@/components/Dashboards/Passenger/BookingsManager";

export const metadata: Metadata = {
  title: "My Bookings | World Railway",
  description: "Live passenger bookings with ticket records and cancellation.",
};

export default function PassengerBookingsPage() {
  return <BookingsManager />;
}
