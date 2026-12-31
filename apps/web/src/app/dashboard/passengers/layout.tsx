import { requireServerRole } from "@/lib/server-auth";

// Passengers dashboard guard — server-side role check.
export default async function PassengersDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerRole("passengers");
  return children;
}
