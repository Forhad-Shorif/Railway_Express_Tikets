import type { Metadata } from "next";

import InvoicesManager from "@/components/Dashboards/Passenger/InvoicesManager";

export const metadata: Metadata = {
  title: "Payments & Invoices | World Railway",
  description: "Sample passenger payment ledger and refund records with demo receipts.",
};

export default function PassengerInvoicesPage() {
  return <InvoicesManager />;
}
