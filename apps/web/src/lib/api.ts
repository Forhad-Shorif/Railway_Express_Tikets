// Project-wide API base — sob backend fetch EKHAN theke `${API_BASE}/...` pattern.
// Why: env-driven (NEXT_PUBLIC_API_BASE_URL) — deploy/host change hole code na,
// shudhu env. Hardcoded URL/kono arekta key na.
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

// Sends JSON requests and attaches Bearer token automatically when provided.
// credentials: "include" — session-cookie auth (Better Auth) cross-origin-eo kaj kore.
export async function sendApi<TResponse, TBody = undefined>(
  endpoint: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: TBody;
    token?: string | null;
  } = {}
): Promise<{ ok: boolean; data: TResponse }> {
  const { method = "POST", body, token } = options;

  // Build headers cleanly; include Bearer token only if user has one.
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = (await response.json()) as TResponse;
  return { ok: response.ok, data };
}
