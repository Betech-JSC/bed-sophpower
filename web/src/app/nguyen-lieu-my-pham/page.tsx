import ProductListingClient from "@/components/ProductListingClient";
import type { Metadata } from "next";
import { getLocaleServer } from "@/lib/get-locale-server";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import { api } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");
  const title = `${t.header.cosmeticIngredients} - Sophchem Vietnam`;
  const description = locale === "vi"
    ? "Cung cấp trọn gói giải pháp nguyên liệu mỹ phẩm chất lượng cao, hoạt chất thế hệ mới, đa dạng và an toàn cho sản xuất mỹ phẩm."
    : "Providing comprehensive high-quality cosmetic ingredients, active ingredients, and safe solutions for cosmetic manufacturing.";
  const canonicalUrl = `${baseUrl}/nguyen-lieu-my-pham`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "Sophchem Vietnam",
      title,
      description,
    },
  };
}

export default async function CosmeticIngredients({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const { page = "1", category } = await searchParams;
  const currentPage = parseInt(page) || 1;
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");

  const [products, categories, pageBanner] = await Promise.all([
    api.getProducts("cosmetic").catch((err) => {
      console.error("Failed to fetch cosmetic products on SSR:", err);
      return [];
    }),
    api.getProductCategories("cosmetic").catch((err) => {
      console.error("Failed to fetch cosmetic categories on SSR:", err);
      return [];
    }),
    api.getPageBanner("cosmetic").catch((err) => {
      console.error("Failed to fetch cosmetic page banner on SSR:", err);
      return null;
    }),
  ]);

  const initialBannerImage = pageBanner?.image ? api.getImageUrl(pageBanner.image) : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": t.products.homeBreadcrumb,
        "item": `${baseUrl}/`,
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": t.header.cosmeticIngredients,
        "item": `${baseUrl}/nguyen-lieu-my-pham`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductListingClient
        type="cosmetic"
        currentPage={currentPage}
        selectedCategory={category}
        basePath={locale === "vi" ? "/nguyen-lieu-my-pham" : "/cosmetic-ingredients"}
        bannerImage="/images/banner-cosmetic.png"
        initialProducts={products}
        initialCategories={categories}
        initialBannerImage={initialBannerImage}
      />
    </>
  );
}
