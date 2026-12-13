// Authentication layout — sign-in / sign-up / verify / reset page gula
// ekta shared wrapper-e rakhe (future-e global loader ya redirect guard thakle
// ekhanei lagbe). Ekhon shudhu children pass-through.
const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default AuthLayout;
