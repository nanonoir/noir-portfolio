import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { isLocale, type Locale } from "@/i18n/locales";
import { resolvePublicPath } from "@/i18n/routes";
import { routing } from "@/i18n/routing";
import {
  LANGUAGE_COOKIE,
  SWITCH_QUERY_PARAM,
  shouldRedirectHomeToEnglish,
} from "@/lib/locale-routing";

const intlMiddleware = createMiddleware(routing);

function isPrefetchOrFlightRequest(request: NextRequest): boolean {
  const headers = request.headers;
  const accept = headers.get("accept") ?? "";
  const purpose = (headers.get("purpose") ?? headers.get("sec-purpose") ?? "").toLowerCase();

  return (
    headers.has("next-router-prefetch") ||
    headers.has("rsc") ||
    headers.has("next-action") ||
    purpose.includes("prefetch") ||
    accept.includes("text/x-component")
  );
}

function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

function setLocalePreferenceCookie(response: NextResponse, locale: Locale, secure: boolean) {
  response.cookies.set(LANGUAGE_COOKIE, locale, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure,
  });
  response.headers.set("Cache-Control", "private, no-store");
}

function appendVary(response: NextResponse, value: string) {
  const current = response.headers.get("Vary");
  if (!current) {
    response.headers.set("Vary", value);
    return;
  }
  const existing = new Set(current.split(",").map((part) => part.trim().toLowerCase()));
  const additions = value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => !existing.has(part.toLowerCase()));
  if (additions.length > 0) {
    response.headers.set("Vary", `${current}, ${additions.join(", ")}`);
  }
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = url;

  if (pathname === "/es" || pathname === "/es/") {
    const destination = new URL("/", request.url);
    destination.search = url.search;
    return NextResponse.redirect(destination, 301);
  }

  if (pathname === "/en/") {
    const destination = new URL("/en", request.url);
    destination.search = url.search;
    return NextResponse.redirect(destination, 301);
  }

  // Only route known public portfolio pages through next-intl; unknown paths return a real 404.
  const resolved = resolvePublicPath(pathname);
  if (!resolved) {
    return NextResponse.next();
  }

  const secure = isHttpsRequest(request);
  const switchParam = url.searchParams.get(SWITCH_QUERY_PARAM);
  const hasValidSwitch = isLocale(switchParam) && switchParam === resolved.locale;

  if (hasValidSwitch) {
    if (request.method === "HEAD") {
      const ack = new NextResponse(null, { status: 200 });
      setLocalePreferenceCookie(ack, switchParam, secure);
      if (pathname === "/") {
        appendVary(ack, "Accept-Language, Cookie");
      }
      return ack;
    }

    const response = intlMiddleware(request);
    setLocalePreferenceCookie(response, switchParam, secure);
    if (pathname === "/") {
      appendVary(response, "Accept-Language, Cookie");
    }
    return response;
  }

  if (pathname === "/") {
    const isDocumentRequest = (request.method === "GET" || request.method === "HEAD") && !isPrefetchOrFlightRequest(request);
    const cookieLocale = request.cookies.get(LANGUAGE_COOKIE)?.value;

    if (
      shouldRedirectHomeToEnglish({
        acceptLanguage: request.headers.get("accept-language"),
        cookieLocale,
        method: request.method,
        isPrefetchOrRsc: !isDocumentRequest,
      })
    ) {
      const destination = new URL("/en", request.url);
      destination.search = url.search;
      const redirectResponse = NextResponse.redirect(destination, 307);
      appendVary(redirectResponse, "Accept-Language, Cookie");
      setLocalePreferenceCookie(redirectResponse, "en", secure);
      return redirectResponse;
    }

    const response = intlMiddleware(request);
    appendVary(response, "Accept-Language, Cookie");
    response.headers.set("Cache-Control", "private, no-store");
    if (isDocumentRequest && !isLocale(cookieLocale)) {
      setLocalePreferenceCookie(response, "es", secure);
    }
    return response;
  }

  return intlMiddleware(request);
}

export const config = {
  // Exclude API, private meeting pages, Next internals, metadata/OG/llms handlers, and public static files.
  // Keep segment-prefetch (.rsc / .segments) routable by matching explicit static extensions rather than all dots.
  matcher: [
    "/((?!api|meetings|og|_next|_vercel|robots\\.txt|sitemap\\.xml|llms\\.txt|en/llms\\.txt|icon\\.svg|favicon\\.ico|.*\\.(?:png|jpg|jpeg|webp|avif|svg|gif|ico|mp4|webm|pdf|woff|woff2|otf|ttf|css|js|map)$).*)",
  ],
};
