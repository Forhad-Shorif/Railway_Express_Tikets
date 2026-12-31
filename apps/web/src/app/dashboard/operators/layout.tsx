import { requireServerRole } from "@/lib/server-auth";

// Operators dashboard guard — server-side role check.
export default async function OperatorsDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerRole("operators");
  return children;
}
