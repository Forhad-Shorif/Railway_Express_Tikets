// Authentication layout — sign-in / sign-up / verify / reset page gula
// ekta shared wrapper-e rakhe (future-e global loader ya redirect guard thakle

import { Authoraization, ServerUser } from "@/lib/Server-Side";

// ekhanei lagbe). Ekhon shudhu children pass-through.
const AuthLayout = async ({ children }: { children: React.ReactNode }) => {

  const user = await ServerUser()
  if(user){
    await Authoraization(user?.id)
  }

  return <>{children}</>;
};

export default AuthLayout;
