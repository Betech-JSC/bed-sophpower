import type { SystemSettings } from "@/lib/api";

export const BRAND_NAME = "Sophchem Vietnam";
export const BRAND_SHORT = "Sophchem";
export const LEGAL_NAME = "Công ty TNHH Công nghiệp Sophpower Việt Nam";
export const PARENT_ORG_NAME = "SOPHPOWER";
export const PARENT_ORG_URL = "https://www.sophpower.net/";

export const DEFAULT_PHONE = "0969 700 520";
export const DEFAULT_EMAIL = "info@sophchem.com";
export const DEFAULT_ADDRESS_VI = "Số 37, Đường 19E, Phường An Lạc, Quận Bình Tân, TP.HCM";
export const DEFAULT_ADDRESS_EN =
  "No. 37, 19E Street, An Lac Ward, Binh Tan District, Ho Chi Minh City, Vietnam";

export type SettingsRecord =
  | SystemSettings
  | Record<string, string | undefined>
  | null
  | undefined;

export function getSettingValue(settings: SettingsRecord, key: string): string | undefined {
  if (!settings) return undefined;
  const value = (settings as Record<string, unknown>)[key];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/+$/, "");
}

export function toAbsoluteUrl(
  url: string | null | undefined,
  baseUrl: string = getSiteUrl()
): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9]/g, "");
}

export function getZaloUrl(settings?: SettingsRecord): string {
  const socialZalo = getSettingValue(settings, "social_zalo");
  if (socialZalo) {
    if (/^https?:\/\//i.test(socialZalo)) return socialZalo;
    const digits = sanitizePhone(socialZalo);
    if (digits) return `https://zalo.me/${digits}`;
  }
  const phone = getSettingValue(settings, "contact_phone") || DEFAULT_PHONE;
  const digits = sanitizePhone(phone) || sanitizePhone(DEFAULT_PHONE);
  return `https://zalo.me/${digits}`;
}

export function formatBrandTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) return BRAND_NAME;
  if (/sophchem/i.test(trimmed)) return trimmed;
  return `${trimmed} - ${BRAND_NAME}`;
}

export function stripHtml(html: string | null | undefined, maxLength = 250): string {
  if (!html) return "";
  const cleaned = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return maxLength > 0 ? cleaned.slice(0, maxLength).trim() : cleaned;
}

export interface ProductJsonLdInput {
  name: string;
  description?: string | null;
  image?: string | null;
  url: string;
  category?: string | null;
  baseUrl?: string;
  price?: number | string | null;
  priceCurrency?: string;
  availability?: string;
}

export function buildProductJsonLd(input: ProductJsonLdInput): Record<string, unknown> {
  const baseUrl = input.baseUrl || getSiteUrl();
  const absoluteImage = toAbsoluteUrl(input.image, baseUrl);
  const cleanDescription = stripHtml(input.description, 250);

  const numericPrice =
    typeof input.price === "number"
      ? input.price
      : typeof input.price === "string" && input.price.trim() !== ""
      ? Number(input.price)
      : NaN;
  const hasValidPrice = Number.isFinite(numericPrice) && numericPrice > 0;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    url: input.url,
    brand: {
      "@type": "Brand",
      name: BRAND_NAME,
    },
    manufacturer: {
      "@type": "Organization",
      name: BRAND_NAME,
    },
  };

  if (cleanDescription) {
    schema.description = cleanDescription;
  }
  if (absoluteImage) {
    schema.image = absoluteImage;
  }
  if (input.category) {
    schema.category = input.category;
  }
  if (hasValidPrice) {
    schema.offers = {
      "@type": "Offer",
      price: numericPrice,
      priceCurrency: input.priceCurrency || "VND",
      availability: input.availability || "https://schema.org/InStock",
      url: input.url,
    };
  }

  return schema;
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
