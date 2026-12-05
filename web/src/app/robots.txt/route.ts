import { NextRequest, NextResponse } from "next/server";
import { api } from "@/lib/api";
import {
  getCanonicalBaseUrl,
  isProductionIndexableHost,
  NOINDEX_HEADER_VALUE,
} from "@/lib/host";

export const dynamic = "force-dynamic";

function blocksPublicProductApi(robotsTxt: string): boolean {
  const lines = robotsTxt
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*$/, "").trim())
    .filter(Boolean);

  let disallowsApiAll = false;
  let allowsApiProducts = false;
  let disallowsApiProducts = false;

  for (const line of lines) {
    const match = line.match(/^(allow|disallow)\s*:\s*(.*)$/i);
    if (!match) {
      continue;
    }
    const directive = match[1].toLowerCase();
    const path = match[2].trim();

    if (directive === "disallow" && (path === "/api" || path === "/api/")) {
      disallowsApiAll = true;
    }
    if (directive === "disallow" && /^\/api\/products(\/|$|\*)/i.test(path)) {
      disallowsApiProducts = true;
    }
    if (directive === "allow" && /^\/api\/products(\/|$|\*)/i.test(path)) {
      allowsApiProducts = true;
    }
  }

  if (disallowsApiProducts) {
    return true;
  }
  return disallowsApiAll && !allowsApiProducts;
}

function buildDefaultProductionRobots(baseUrl: string): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Allow: /api/products",
    "Allow: /api/product-categories",
    "Allow: /api/news",
    "Allow: /api/banners",
    "Allow: /api/settings",
    "Allow: /api/recruitment",
    "Disallow: /api/leads",
    "Disallow: /api/redirects",
    "Disallow: /api/contact",
    "Disallow: /admin/",
    "Disallow: /docs/",
    "Disallow: /search",
    "",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    "",
  ].join("\n");
}

export async function GET(request: NextRequest) {
  const hostHeader =
    request.headers.get("x-forwarded-host") || request.headers.get("host");

  if (!isProductionIndexableHost(hostHeader)) {
    return new NextResponse("User-agent: *\nDisallow: /\n", {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": NOINDEX_HEADER_VALUE,
        "Cache-Control": "no-store",
      },
    });
  }

  const baseUrl = getCanonicalBaseUrl();
  let robotsTxt = buildDefaultProductionRobots(baseUrl);

  try {
    const settings = await api.getSettings();
    const customRobots = settings?.seo_robots_txt?.trim();
    if (customRobots && !blocksPublicProductApi(customRobots)) {
      robotsTxt = customRobots;

      // If sitemap isn't declared in the user's robots.txt, append it automatically
      if (!robotsTxt.toLowerCase().includes("sitemap:")) {
        robotsTxt += `\n\nSitemap: ${baseUrl}/sitemap.xml`;
      }
      if (!robotsTxt.endsWith("\n")) {
        robotsTxt += "\n";
      }
    }
  } catch (error) {
    console.error("Robots.txt generation error:", error);
  }

  return new NextResponse(robotsTxt, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}
