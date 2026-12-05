import ProductListingClient from "@/components/ProductListingClient";
import type { Metadata } from "next";
import { getLocaleServer } from "@/lib/get-locale-server";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import { api } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");
  const title = `${t.header.foodIngredients} - Sophchem Vietnam`;
  const description = locale === "vi"
    ? "Cung cấp đa dạng nguyên liệu thực phẩm, phụ gia thực phẩm chất lượng cao, an toàn và đạt các tiêu chuẩn quốc tế cho ngành chế biến thực phẩm."
    : "Providing diverse high-quality food ingredients, food additives, and safe solutions matching international standards for food processing.";
  const canonicalUrl = `${baseUrl}/nguyen-lieu-thuc-pham`;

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

export default async function FoodIngredients({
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
    api.getProducts("food").catch((err) => {
      console.error("Failed to fetch food products on SSR:", err);
      return [];
    }),
    api.getProductCategories("food").catch((err) => {
      console.error("Failed to fetch food categories on SSR:", err);
      return [];
    }),
    api.getPageBanner("food").catch((err) => {
      console.error("Failed to fetch food page banner on SSR:", err);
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
        "name": t.header.foodIngredients,
        "item": `${baseUrl}/nguyen-lieu-thuc-pham`,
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
        type="food"
        currentPage={currentPage}
        selectedCategory={category}
        basePath={locale === "vi" ? "/nguyen-lieu-thuc-pham" : "/food-ingredients"}
        bannerImage="/images/banner-food.png"
        initialProducts={products}
        initialCategories={categories}
        initialBannerImage={initialBannerImage}
      />
    </>
  );
}
