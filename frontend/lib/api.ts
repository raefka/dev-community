import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import type { User } from "@/store/userStore";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const CHAT_WS_URL =
  process.env.NEXT_PUBLIC_CHAT_WS_URL ?? "http://localhost:3002";

export const NOTIFICATIONS_WS_URL =
  process.env.NEXT_PUBLIC_NOTIFICATIONS_WS_URL ?? "http://localhost:5002";

const locales = ["en", "fr", "ar"] as const;

export function getCurrentLocale(): string {
  if (typeof window === "undefined") return "en";
  const first = window.location.pathname.split("/")[1];
  return (locales as readonly string[]).includes(first) ? first : "en";
}

const NO_RETRY_PATHS = ["/auth/login", "/auth/refresh", "/auth/signup"];

function isNoRetry(path: string): boolean {
  return NO_RETRY_PATHS.some((prefix) => path.startsWith(prefix));
}

let refreshPromise: Promise<boolean> | null = null;

export function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export function clearAuthState(): void {
  useAuthStore.getState().clear();
  useUserStore.getState().clearUser();
}

export function handleSessionExpired(): void {
  clearAuthState();

  if (
    typeof window !== "undefined" &&
    !window.location.pathname.endsWith("/login")
  ) {
    window.location.href = `/${getCurrentLocale()}/login`;
  }
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit & { silent?: boolean } = {},
  base: string = API_BASE,
): Promise<T> {
  const noRetry = isNoRetry(path);
  const silent = options.silent ?? false;

  let res = await fetch(`${base}${path}`, {
    ...options,
    credentials: "include",
  });

  if (res.status === 401 && !noRetry) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      res = await fetch(`${base}${path}`, {
        ...options,
        credentials: "include",
      });
    } else if (!silent) {
      handleSessionExpired();
    }
  }

  if (!res.ok) {
    if (!silent && res.status === 401 && !noRetry) {
      handleSessionExpired();
    }

    const body = await res.json().catch(() => null);
    const message =
      (typeof body?.message === "string" && body.message) ||
      (Array.isArray(body?.message) && body.message[0]) ||
      `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function fetchMe(): Promise<User> {
  return apiFetch<User>(
    "/auth/me",
    { method: "GET", silent: true },
  );
}

export async function logout(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch {
    // Clearing the local state is still required even if the call fails.
  } finally {
    clearAuthState();
  }
}
