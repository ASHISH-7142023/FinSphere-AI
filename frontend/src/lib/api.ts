const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export interface Session {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    monthlyIncome: number;
    createdAt: string;
    upiId?: string;
    upiQr?: string;
    tier?: "free" | "pro" | "elite";
  };
}

export function getStoredSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("finsphere.session");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (!parsed?.token || !parsed?.user) return null;
    return parsed;
  } catch {
    localStorage.removeItem("finsphere.session");
    return null;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  if (!response.ok) {
    if (response.status === 401) {
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login") &&
        !window.location.pathname.includes("/forgot-password") &&
        !window.location.pathname.includes("/verify-otp") &&
        !window.location.pathname.includes("/reset-password")
      ) {
        localStorage.removeItem("finsphere.session");
        window.location.reload();
      }
    }
    const body = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(body.message ?? "Request failed");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
