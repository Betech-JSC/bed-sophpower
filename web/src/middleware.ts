import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { api } from "@/lib/api";
import { isProductionIndexableHost, NOINDEX_HEADER_VALUE } from "@/lib/host";

type RedirectRule = {
  source_url: string;
  target_url: string;
  http_code: number;
};

const REDIRECT_CACHE_TTL_MS = 60_000;
const REDIRECT_ERROR_BACKOFF_MS = 10_000;

let cachedRedirects: RedirectRule[] | null = null;
let redirectsExpiresAt = 0;
let redirectsInFlight: Promise<RedirectRule[]> | null = null;

async function getCachedRedirects(): Promise<RedirectRule[]> {
  const now = Date.now();
  if (cachedRedirects !== null && now < redirectsExpiresAt) {
    return cachedRedirects;
  }

  if (!redirectsInFlight) {
    redirectsInFlight = api
      .getRedirects()
      .then((list) => {
        const normalized = Array.isArray(list) ? list : [];
        cachedRedirects = normalized;
        redirectsExpiresAt = Date.now() + REDIRECT_CACHE_TTL_MS;
        return normalized;
      })
      .catch((error) => {
        console.error("SEO Redirect middleware error:", error);
        redirectsExpiresAt = Date.now() + REDIRECT_ERROR_BACKOFF_MS;
        return cachedRedirects ?? [];
      })
      .finally(() => {
        redirectsInFlight = null;
      });
  }

  return redirectsInFlight;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  let response = NextResponse.next();

  try {
    // Fetch active redirects list from CMS backend (cached in-memory for 60s)
    const redirects = await getCachedRedirects();

    // Find if the current pathname matches a source_url
    const match = redirects.find(
      (r) => r.source_url === pathname || r.source_url === pathname + "/"
    );

    if (match) {
      // Perform 301 (Permanent) or 302 (Temporary) redirect
      const redirectUrl = new URL(match.target_url, request.url);
      response = NextResponse.redirect(redirectUrl, match.http_code);
    }
  } catch (error) {
    console.error("SEO Redirect middleware error:", error);
  }

  const hostHeader =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!isProductionIndexableHost(hostHeader)) {
    response.headers.set("X-Robots-Tag", NOINDEX_HEADER_VALUE);
  }

  // Prevent browser and proxy caching to ensure CMS updates are immediately visible
  response.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, proxy-revalidate"
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - images, flags (public assets)
     * - favicon.ico, robots.txt, sitemap.xml, llms.txt (crawler/meta files)
     */
    "/((?!api|_next/static|_next/image|images|flags|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt).*)",
  ],
};
