import { redirect } from "next/navigation";

import { getDashboardPath, getRole, requireServerUser } from "@/lib/server-auth";

// Shared `/profile` entry point used by navbar/topbar menus: send passengers to
// their profile page and other roles to their dashboard home until theirs exists.
export default async function ProfileRedirectPage() {
  const user = await requireServerUser();

  if (getRole(user.role) === "passengers") {
    redirect("/dashboard/passengers/profile");
  }

  redirect(getDashboardPath(user.role));
}
