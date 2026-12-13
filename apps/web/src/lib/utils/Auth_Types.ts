// What: API auth-এর সাথে মেলে এমন role code ও payload types।
// Why: API users.role docs matrix অনুযায়ী R-* code পাঠায় — পুরনো 'USER'/'OPERATOR' মিলছিল না।
// How: Register-এ role পাঠানো হয় না — server সবসময় R-01 (Passenger) বলে দেয় (নিরাপত্তা)।

export type userRole = 'passenger' | 'operator' | 'admin' | 'superadmin';
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: userRole;
  status?: 'active' | 'suspended';
  emailVerified?: boolean;
}

export interface SignInPayload {
  email: string;
  password: string;
}

/** Signup-এ শুধু name/email/password — id MongoDB দেয়, role server বলে দেয়। */
export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}
