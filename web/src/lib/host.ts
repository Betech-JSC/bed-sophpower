export const NOINDEX_HEADER_VALUE = "noindex, nofollow, noarchive";

const DEFAULT_CANONICAL_SITE_URL = "https://sophchem.com";

export function getCanonicalBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return DEFAULT_CANONICAL_SITE_URL;
  }
  return raw.replace(/\/+$/, "") || DEFAULT_CANONICAL_SITE_URL;
}

function normalizeHost(raw: string | null | undefined): string {
  if (!raw) {
    return "";
  }
  const first = raw.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first) {
    return "";
  }
  const withoutProtocol = first.replace(/^https?:\/\//, "").split("/")[0] ?? "";
  if (withoutProtocol.startsWith("[")) {
    const endBracket = withoutProtocol.indexOf("]");
    return endBracket !== -1 ? withoutProtocol.slice(1, endBracket) : withoutProtocol;
  }
  return withoutProtocol.replace(/:\d+$/, "");
}

function getCanonicalHost(): string {
  const baseUrl = getCanonicalBaseUrl();
  try {
    return new URL(baseUrl).hostname.toLowerCase();
  } catch {
    return normalizeHost(baseUrl) || "sophchem.com";
  }
}

export function isProductionIndexableHost(hostHeader: string | null): boolean {
  if (process.env.VERCEL === "1" || process.env.VERCEL_ENV === "preview") {
    return false;
  }

  const normalizedHost = normalizeHost(hostHeader);
  if (!normalizedHost) {
    return false;
  }

  if (normalizedHost.endsWith(".vercel.app")) {
    return false;
  }

  const allowedHosts = new Set<string>([getCanonicalHost()]);
  const extraHosts = process.env.ALLOWED_INDEX_HOSTS;
  if (extraHosts) {
    for (const entry of extraHosts.split(",")) {
      const normalized = normalizeHost(entry);
      if (normalized) {
        allowedHosts.add(normalized);
      }
    }
  }

  return allowedHosts.has(normalizedHost);
}
