// Authentication layout — sign-in / sign-up / verify / reset page gula
// ekta shared wrapper-e rakhe. Login kora user already thakle tar role
// dashboard-e redirect — duplicate login page dekhay na.

import { redirect } from "next/navigation";

import { getDashboardPath, getServerUser } from "@/lib/server-auth";

const AuthLayout = async ({ children }: { children: React.ReactNode }) => {
  const user = await getServerUser();
  if (user) redirect(getDashboardPath(user.role));

  return <>{children}</>;
};

export default AuthLayout;
