import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { API_BASE } from "./api";

export type UserRole = "passengers" | "operators" | "admin";

export type ServerUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  status?: string | null;
  emailVerified?: boolean;
};

// Ki: API /api/v1/me theke asha safe user shape — web-e DB/auth logic nei.
// Keno: Authentication-er EKMATRO owner API; Next.js shudhu session verify kore.
// Kivabe: incoming cookie forward kore fetch; fail hole null (fail closed).
export async function getServerUser(): Promise<ServerUser | null> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) return null;

  try {
    const response = await fetch(`${API_BASE}/api/v1/me`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!response.ok) return null;

    const body = (await response.json()) as {
      success?: boolean;
      data?: { user?: ServerUser };
    };
    if (!body.success || !body.data?.user) return null;

    return body.data.user;
  } catch {
    // API down/network error — fail closed, user ke login-e pathai.
    return null;
  }
}

// Role normalize — DB value "passengers" | "operators" | "admin".
export function getRole(value?: string | null): UserRole | null {
  const role = String(value ?? "").toLowerCase();
  if (role === "passengers" || role === "passenger") return "passengers";
  if (role === "operators" || role === "operator") return "operators";
  if (role === "admin") return "admin";
  return null;
}

// Role onujayi dashboard path — unknown role hole home.
export function getDashboardPath(value?: string | null): string {
  const role = getRole(value);
  return role ? `/dashboard/${role}` : "/";
}

// Login na thakle sign-in-e pathai — protected layout/page-er jonno.
export async function requireServerUser(): Promise<ServerUser> {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  return user;
}

// Role mismatch hole nijer dashboard-e pathai (403 page na, simple UX).
export async function requireServerRole(role: UserRole): Promise<ServerUser> {
  const user = await requireServerUser();
  if (getRole(user.role) !== role) {
    redirect(getDashboardPath(user.role));
  }
  return user;
}
