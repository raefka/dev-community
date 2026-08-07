import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

const locales = ["en", "fr", "ar"] as const;
const defaultLocale = "en";

const protectedRoutes = ["/events", "/chat"];

function isTokenExpired(token: string): boolean {
  try {
    const payload = token.split(".")[1];
    const json = Buffer.from(payload, "base64url").toString("utf8");
    const decoded = JSON.parse(json) as { exp?: number };
    if (!decoded.exp) return true;
    return decoded.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function redirectToLogin(request: NextRequest, locale: string) {
  const response = NextResponse.redirect(
    new URL(`/${locale}/login`, request.url),
  );
  response.cookies.delete("access_token");
  response.cookies.delete("refresh_token");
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

  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  if (accessToken && !isTokenExpired(accessToken)) {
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

    const data = await res.json();

    const response = NextResponse.next();
    response.cookies.set("access_token", data.accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60,
      path: "/",
    });
    response.cookies.set("refresh_token", data.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 24 * 7,
      path: "/",
    });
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
    "/en/:path*",
    "/fr/:path*",
    "/ar/:path*",
  ],
};
