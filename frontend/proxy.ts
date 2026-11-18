import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

const ACCESS_TOKEN_COOKIE = "access_token";
const REFRESH_TOKEN_COOKIE = "refresh_token";

const locales = ["en", "fr", "ar"] as const;
const defaultLocale = "en";

const protectedRoutes = ["/events", "/chat", "/event", "/profile", "/admin"];

type AccessTokenPayload = {
  exp?: number;
  role?: "USER" | "ADMIN";
};

function decodeToken(token: string): AccessTokenPayload | null {
  try {
    const payload = token.split(".")[1];
    const json = Buffer.from(payload, "base64url").toString("utf8");
    return JSON.parse(json) as AccessTokenPayload;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const decoded = decodeToken(token);
  if (!decoded?.exp) return true;
  return decoded.exp * 1000 < Date.now();
}

function isAdminRoute(pathWithoutLocale: string): boolean {
  return (
    pathWithoutLocale === "/admin" ||
    pathWithoutLocale.startsWith("/admin/")
  );
}

function redirectToLogin(request: NextRequest, locale: string) {
  const response = NextResponse.redirect(
    new URL(`/${locale}/login`, request.url),
  );
  const deleteOptions = {
    path: "/",
    ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
  };
  response.cookies.delete({ name: ACCESS_TOKEN_COOKIE, ...deleteOptions });
  response.cookies.delete({ name: REFRESH_TOKEN_COOKIE, ...deleteOptions });
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const first = pathname.split("/")[1];
  const pathnameHasLocale = (locales as readonly string[]).includes(first);

  if (!pathnameHasLocale) {
    request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  const locale = first;
  const pathWithoutLocale = pathname.slice(locale.length + 1) || "/";

  const isProtected = protectedRoutes.some((route) =>
    pathWithoutLocale.startsWith(route),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (accessToken && !isTokenExpired(accessToken)) {
    const payload = decodeToken(accessToken);

    if (isAdminRoute(pathWithoutLocale) && payload?.role !== "ADMIN") {
      return NextResponse.redirect(new URL(`/${locale}`, request.url));
    }

    return NextResponse.next();
  }

  if (!refreshToken) {
    return redirectToLogin(request, locale);
  }

  try {
    const res = await fetch(`${BACKEND_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: request.headers.get("cookie") ?? "",
      },
    });

    if (!res.ok) {
      return redirectToLogin(request, locale);
    }

    const response = NextResponse.next();

    // Forward the new HttpOnly auth cookies set by the backend so the
    // browser receives the rotated tokens without exposing them to JS.
    const getSetCookie = (res.headers as Headers & {
      getSetCookie?: () => string[];
    }).getSetCookie?.bind(res.headers);

    for (const setCookie of getSetCookie?.() ?? []) {
      response.headers.append("Set-Cookie", setCookie);
    }

    return response;
  } catch {
    return redirectToLogin(request, locale);
  }
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/signup",
    "/events/:path*",
    "/event/:path*",
    "/chat/:path*",
    "/profile/:path*",
    "/admin/:path*",
    "/en/:path*",
    "/fr/:path*",
    "/ar/:path*",
  ],
};
