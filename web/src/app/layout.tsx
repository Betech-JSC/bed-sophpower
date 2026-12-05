import type { Metadata, Viewport } from "next";
import { Google_Sans_Flex, Merriweather_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/i18n/provider";
import { applyDynamicTranslations } from "@/i18n/dynamic-translations";
import SophchemHeader from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Toolbar from "@/components/layout/toolbar";
import { api } from "@/lib/api";
import NextTopLoader from "nextjs-toploader";

const googleSansFlex = Google_Sans_Flex({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-google-sans",
  display: "swap",
  adjustFontFallback: false,
});

const merriweatherSans = Merriweather_Sans({
  weight: ["400", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-merriweather-sans",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#106d38",
  width: "device-width",
  initialScale: 1,
};

import { getLocaleServer } from "@/lib/get-locale-server";
import {
  BRAND_NAME,
  BRAND_SHORT,
  DEFAULT_ADDRESS_VI,
  DEFAULT_EMAIL,
  DEFAULT_PHONE,
  LEGAL_NAME,
  PARENT_ORG_NAME,
  PARENT_ORG_URL,
  getSettingValue,
  getSiteUrl,
  sanitizePhone,
  toAbsoluteUrl,
} from "@/lib/brand";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocaleServer();
  let settings: Awaited<ReturnType<typeof api.getSettings>> | null = null;
  try {
    settings = await api.getSettings();
  } catch (e) {
    console.error("Failed to load settings for metadata:", e);
  }

  const title = locale === "vi"
    ? (settings?.meta_title_vi || `${BRAND_NAME} - Nguyên liệu Thực phẩm & Mỹ phẩm`)
    : (settings?.meta_title_en || `${BRAND_NAME} - Premium Food & Cosmetic Ingredients`);

  const description = locale === "vi"
    ? (settings?.meta_desc_vi || "Sophchem là công ty thương mại đa quốc gia có trụ sở tại Việt Nam, chuyên cung cấp các giải pháp nguyên liệu thực phẩm và mỹ phẩm chất lượng cao, an toàn và đạt tiêu chuẩn quốc tế.")
    : (settings?.meta_desc_en || "Sophchem is a multinational trading company based in Vietnam, supplying premium, safe, and internationally certified food and cosmetic ingredients.");

  const keywords = locale === "vi"
    ? (settings?.meta_keywords_vi || "phụ gia thực phẩm, nguyên liệu mỹ phẩm, Beta-carotene, Carmine, Niacinamide")
    : (settings?.meta_keywords_en || "food additives, cosmetic ingredients, Beta-carotene, Carmine, Niacinamide");

  const baseUrl = getSiteUrl();
  const shareImageUrl =
    toAbsoluteUrl(settings?.site_logo ? api.getImageUrl(settings.site_logo) : "/images/logo.png", baseUrl) ||
    `${baseUrl}/images/logo.png`;

  const googleVerification =
    getSettingValue(settings, "google_site_verification") ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
    undefined;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords,
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
    icons: {
      icon: settings?.site_favicon ? api.getImageUrl(settings.site_favicon) : "/favicon.ico",
    },
    openGraph: {
      type: "website",
      title,
      description,
      siteName: BRAND_NAME,
      images: [{
        url: shareImageUrl,
        width: 800,
        height: 800,
        alt: `${BRAND_NAME} Logo`,
      }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [shareImageUrl],
    }
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocaleServer();
  const [settings, translations, categories] = await Promise.all([
    api.getSettings().catch((e) => {
      console.error("Failed to load settings in RootLayout:", e);
      return undefined;
    }),
    api.getTranslations().catch(() => null),
    api.getProductCategories().catch((e) => {
      console.error("Failed to load product categories in RootLayout:", e);
      return undefined;
    }),
  ]);

  if (translations) {
    applyDynamicTranslations(translations);
  }

  const baseUrl = getSiteUrl();
  const logoUrl =
    toAbsoluteUrl(settings?.site_logo ? api.getImageUrl(settings.site_logo) : "/images/logo.png", baseUrl) ||
    `${baseUrl}/images/logo.png`;
  const contactPhone = getSettingValue(settings, "contact_phone") || DEFAULT_PHONE;
  const contactEmail = getSettingValue(settings, "contact_email") || DEFAULT_EMAIL;
  const contactAddress = getSettingValue(settings, "contact_address_vi") || DEFAULT_ADDRESS_VI;

  const rawZalo = getSettingValue(settings, "social_zalo");
  const normalizedZalo = rawZalo
    ? (/^https?:\/\//i.test(rawZalo)
        ? rawZalo
        : sanitizePhone(rawZalo)
        ? `https://zalo.me/${sanitizePhone(rawZalo)}`
        : undefined)
    : undefined;

  const sameAs = [
    getSettingValue(settings, "social_facebook"),
    getSettingValue(settings, "social_linkedin"),
    getSettingValue(settings, "social_youtube"),
    normalizedZalo,
  ].filter((url): url is string => Boolean(url && /^https?:\/\//i.test(url)));

  const orgSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    alternateName: BRAND_SHORT,
    legalName: LEGAL_NAME,
    url: baseUrl,
    logo: logoUrl,
    email: contactEmail,
    parentOrganization: {
      "@type": "Organization",
      name: PARENT_ORG_NAME,
      url: PARENT_ORG_URL,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: contactAddress,
      addressLocality: "Ho Chi Minh City",
      addressCountry: "VN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: contactPhone,
      email: contactEmail,
      contactType: "customer service",
      areaServed: "VN",
      availableLanguage: ["Vietnamese", "English"],
    },
  };

  if (sameAs.length > 0) {
    orgSchema.sameAs = sameAs;
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND_NAME,
    alternateName: BRAND_SHORT,
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/search?keyword={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang={locale} suppressHydrationWarning className={`${googleSansFlex.variable} ${merriweatherSans.variable}`}>
      <body className="antialiased font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        {settings?.header_scripts && (
          <div
            id="header-scripts-container"
            style={{ display: "none" }}
            dangerouslySetInnerHTML={{ __html: settings.header_scripts }}
          />
        )}
        <I18nProvider initialTranslations={translations}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            <NextTopLoader
              color="#106d38"
              initialPosition={0.08}
              crawlSpeed={200}
              height={3}
              crawl={true}
              showSpinner={false}
              easing="ease"
              speed={200}
              shadow="0 0 10px #106d38,0 0 5px #106d38"
            />
            <div className="flex min-h-screen flex-col bg-white text-gray-900">
              <SophchemHeader initialSettings={settings} initialCategories={categories} />
              <main className="flex-1">{children}</main>
              <Footer initialSettings={settings} initialCategories={categories} />
              <Toolbar initialSettings={settings} />
            </div>
          </ThemeProvider>
        </I18nProvider>
        {settings?.footer_scripts && (
          <div
            id="footer-scripts-container"
            style={{ display: "none" }}
            dangerouslySetInnerHTML={{ __html: settings.footer_scripts }}
          />
        )}
      </body>
    </html>
  );
}
