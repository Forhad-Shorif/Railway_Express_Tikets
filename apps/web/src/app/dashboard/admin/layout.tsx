import { requireServerRole } from "@/lib/server-auth";

// Admin dashboard guard — server-side role check (API-enforced role-r upor UX gate).
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerRole("admin");
  return children;
}
