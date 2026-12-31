// ইমেইল ঠিক আছে কি না চেক করে; ভুল ফরম্যাট শুরুতেই আটকায় যাতে অকারণে API কল না যায়।
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// ১১ ডিজিটের BD ফোন নম্বর (013... থেকে 019...) চেক করে এবং ভুয়া/রিপিটেড নম্বর বাদ দেয়।
export function isValidBdPhone(value: string): boolean {
  const cleaned = value.replace(/[\s-]/g, '');
  if (!/^01[3-9]\d{8}$/.test(cleaned)) return false;
  if (/^01(\d)\1{8}$/.test(cleaned)) return false;
  return cleaned !== '01234567890';
}

// ফোন নম্বর থেকে স্পেস/ড্যাশ সরিয়ে পরিষ্কার ১১ ডিজিটের স্ট্রিং বানায়।
export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, '');
}

// OTP ঠিক ৬ ডিজিটের সংখ্যা কি না যাচাই করে।
export function isValidOtp(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}

// নতুন পাসওয়ার্ড অন্তত ৮ অক্ষরের কি না এবং Confirm পাসওয়ার্ডের সাথে মিলে কি না চেক করে।
export function isPasswordMatch(password: string, confirmPassword: string): boolean {
  return password.length >= 8 && password === confirmPassword;
}

// Internal redirect path safe kina — `//evil.com` ba backslash open redirect block kore.
export function isSafeInternalPath(value: string): boolean {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return false;
  }
  try {
    return new URL(value, "http://localhost").origin === "http://localhost";
  } catch {
    return false;
  }
}