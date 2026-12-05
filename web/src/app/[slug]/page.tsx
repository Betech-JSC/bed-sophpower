import ProductListingClient from "@/components/ProductListingClient";
import type { Metadata } from "next";
import { getLocaleServer } from "@/lib/get-locale-server";
import { getVal } from "@/lib/i18n-utils";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import { api, findCategoryBySlug } from "@/lib/api";
import { notFound } from "next/navigation";

interface DynamicCategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; category?: string }>;
}

const RESERVED_SLUGS = new Set([
  "about",
  "contact",
  "news",
  "recruitment",
  "search",
  "policies",
  "admin",
  "docs",
  "api",
  "images",
  "storage",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

function isInvalidSlug(slug: string): boolean {
  return !slug || slug.includes(".") || RESERVED_SLUGS.has(slug.toLowerCase());
}

export async function generateMetadata({
  params,
}: DynamicCategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (isInvalidSlug(slug)) {
    return {};
  }

  const locale = await getLocaleServer();
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");

  try {
    const categories = await api.getProductCategories();
    const matched = findCategoryBySlug(categories, slug);

    if (!matched) {
      return {};
    }

    const name = getVal(matched.category.name, locale) || matched.category.slug;
    const title = `${name} - Sophchem Vietnam`;
    const description = locale === "vi"
      ? `Cung cấp ${name} chất lượng cao, an toàn và đạt các tiêu chuẩn quốc tế tại Sophchem Vietnam.`
      : `Supplying high-quality, safe, internationally certified ${name} at Sophchem Vietnam.`;
    const canonicalUrl = `${baseUrl}/${matched.category.slug || slug}`;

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
  } catch (e) {
    console.error("Error generating metadata for dynamic category:", e);
    return {};
  }
}

export default async function DynamicCategoryPage({
  params,
  searchParams,
}: DynamicCategoryPageProps) {
  const { slug } = await params;
  const { page = "1", category } = await searchParams;
  const currentPage = parseInt(page) || 1;
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");

  if (isInvalidSlug(slug)) {
    notFound();
  }

  const allCategories = await api.getProductCategories().catch((e) => {
    console.error("Error fetching categories for slug:", slug, e);
    return [];
  });

  const matched = findCategoryBySlug(allCategories, slug);
  if (!matched) {
    notFound();
  }

  const { category: matchedCategory, rootCategory } = matched;
  const isChildMatch = matchedCategory.slug !== rootCategory.slug;
  const type: "food" | "cosmetic" = (matchedCategory.type || rootCategory.type || "food") as "food" | "cosmetic";
  const pageKey = type === "cosmetic" ? "cosmetic" : "food";

  const [products, typeCategories, pageBanner] = await Promise.all([
    api.getProducts(type).catch((err) => {
      console.error(`Failed to fetch ${type} products for dynamic category ${slug}:`, err);
      return [];
    }),
    api.getProductCategories(type).catch((err) => {
      console.error(`Failed to fetch ${type} categories for dynamic category ${slug}:`, err);
      return allCategories.filter((c) => c.type === type);
    }),
    api.getPageBanner(pageKey).catch((err) => {
      console.error(`Failed to fetch ${pageKey} banner for dynamic category ${slug}:`, err);
      return null;
    }),
  ]);

  const fallbackBannerImage = type === "cosmetic" ? "/images/banner-cosmetic.png" : "/images/banner-food.png";
  const initialBannerImage = pageBanner?.image ? api.getImageUrl(pageBanner.image) : null;

  const rootName = getVal(rootCategory.name, locale) || rootCategory.slug;
  const matchedName = getVal(matchedCategory.name, locale) || matchedCategory.slug;

  const breadcrumbItems = [
    {
      "@type": "ListItem",
      "position": 1,
      "name": t.products.homeBreadcrumb,
      "item": `${baseUrl}/`,
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": rootName,
      "item": `${baseUrl}/${rootCategory.slug}`,
    },
  ];

  if (isChildMatch) {
    breadcrumbItems.push({
      "@type": "ListItem",
      "position": 3,
      "name": matchedName,
      "item": `${baseUrl}/${matchedCategory.slug}`,
    });
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbItems,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductListingClient
        type={type}
        currentPage={currentPage}
        selectedCategory={category}
        initialCategory={isChildMatch ? matchedCategory.slug : undefined}
        rootCategorySlug={rootCategory.slug}
        basePath={`/${rootCategory.slug}`}
        bannerImage={fallbackBannerImage}
        initialProducts={products}
        initialCategories={typeCategories}
        initialBannerImage={initialBannerImage}
      />
    </>
  );
}
