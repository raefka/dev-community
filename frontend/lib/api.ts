export const API_BASE = "http://localhost:4000";

const ACCESS_TOKEN_KEY = "token";

const locales = ["en", "fr", "ar"] as const;

export function getCurrentLocale(): string {
  if (typeof window === "undefined") return "en";
  const first = window.location.pathname.split("/")[1];
  return (locales as readonly string[]).includes(first) ? first : "en";
}

export type TokenPayload = {
  sub: number;
  email: string;
  exp: number;
  iat: number;
};

let refreshPromise: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  else window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function decodeToken(token: string): TokenPayload | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) {
          setAccessToken(null);
          return null;
        }
        const data = await res.json();
        if (data.accessToken) setAccessToken(data.accessToken);
        return data.accessToken ?? null;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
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
  options: RequestInit = {},
  base: string = API_BASE,
): Promise<T> {
  const isAuthRoute = path.startsWith("/auth/");
  const token = getAccessToken();

  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && !isAuthRoute) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      const retryHeaders = new Headers(options.headers);
      retryHeaders.set("Authorization", `Bearer ${newToken}`);
      res = await fetch(`${base}${path}`, {
        ...options,
        headers: retryHeaders,
        credentials: "include",
      });
    }
  }

  if (!res.ok) {
    if (res.status === 401 && !isAuthRoute) {
      setAccessToken(null);
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/login")
      ) {
        window.location.href = `/${getCurrentLocale()}/login`;
      }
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
