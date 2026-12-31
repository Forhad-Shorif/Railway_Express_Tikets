import { redirect } from "next/navigation";

import { getDashboardPath, requireServerUser } from "@/lib/server-auth";

// `/dashboard` — login thakle role onujayi nijer dashboard-e redirect.
// Login na thakle requireServerUser sign-in-e pathay.
export default async function DashboardRedirectPage() {
  const user = await requireServerUser();
  redirect(getDashboardPath(user.role));
}
