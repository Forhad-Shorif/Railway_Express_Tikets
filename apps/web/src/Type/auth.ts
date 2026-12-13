// রিকভারি মাধ্যম: ইউজার ইমেইল নাকি ১১ ডিজিটের বাংলাদেশি ফোন নম্বর দিয়ে রিসেট করতে চায়।
export type RecoveryMethod = 'email' | 'phone';

// ইমেইল দিয়ে রিসেট কোড চাওয়ার পেলোড (ইমেইল সবসময় string)।
export interface EmailRecoveryPayload {
  method: 'email';
  email: string;
}

// ফোন নম্বর দিয়ে রিসেট কোড চাওয়ার পেলোড (১১ ডিজিটের BD নম্বর)।
export interface PhoneRecoveryPayload {
  method: 'phone';
  phone: string;
}

// ফ্রন্টএন্ড থেকে Forgot Password কল করার সময় এই দুটোর যেকোনো একটাই যাবে।
export type ForgotPasswordPayload = EmailRecoveryPayload | PhoneRecoveryPayload;

// ব্যাকএন্ড থেকে Forgot Password-এর সাধারণ রেসপন্স।
export interface ForgotPasswordResponse {
  ok: boolean;
  message: string;
}

// ৬ ডিজিটের OTP ও নতুন পাসওয়ার্ড পাঠানোর পেলোড (ইমেইল অথবা ফোনের যেকোনো একটা দিয়ে ভেরিফাই হবে)।
export interface ResetPasswordPayload {
  method: RecoveryMethod;
  email?: string;
  phone?: string;
  otp: string;
  newPassword: string;
}

// পাসওয়ার্ড রিসেট হওয়ার পর ব্যাকএন্ডের রেসপন্স।
export interface ResetPasswordResponse {
  ok: boolean;
  message: string;
}