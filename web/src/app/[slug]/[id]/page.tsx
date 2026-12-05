import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail } from "lucide-react";
import { api, ProductCategory } from "@/lib/api";
import ProductTabs from "@/components/ProductTabs";
import { getLocaleServer } from "@/lib/get-locale-server";
import { getVal } from "@/lib/i18n-utils";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import type { Metadata } from "next";
import ScrollReveal from "@/components/ScrollReveal";
import {
  BRAND_NAME,
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  formatBrandTitle,
  getSiteUrl,
  getZaloUrl,
  toAbsoluteUrl,
} from "@/lib/brand";

interface DynamicProductPageProps {
  params: Promise<{ slug: string; id: string }>;
  searchParams?: Promise<{ preview?: string; secret?: string }>;
}

const RESERVED_SLUGS = ["about", "contact", "news", "recruitment", "search", "policies", "admin", "docs"];

function findCategoryWithRoot(
  categories: ProductCategory[],
  targetSlug: string,
  rootCategory?: ProductCategory
): { matched: ProductCategory; root: ProductCategory } | null {
  for (const cat of categories) {
    const currentRoot = rootCategory || cat;
    if (cat.slug === targetSlug) {
      return { matched: cat, root: currentRoot };
    }
    if (cat.children && cat.children.length > 0) {
      const found = findCategoryWithRoot(cat.children, targetSlug, currentRoot);
      if (found) return found;
    }
  }
  return null;
}

export async function generateMetadata({
  params,
  searchParams,
}: DynamicProductPageProps): Promise<Metadata> {
  const { slug, id } = await params;
  if (RESERVED_SLUGS.includes(slug)) return {};

  const sParams = await searchParams;
  const preview = sParams?.preview === "true";
  const secret = sParams?.secret || "";
  const locale = await getLocaleServer();
  const [product, categories] = await Promise.all([
    api.getProduct(id, preview, secret).catch(() => null),
    api.getProductCategories().catch(() => []),
  ]);

  if (!product) return {};

  const catMatch = findCategoryWithRoot(categories, slug);
  if (!catMatch || catMatch.matched.type !== product.type) return {};

  const customTitle = product.seo_title ? getVal(product.seo_title, locale) : "";
  const customDesc = product.seo_desc ? getVal(product.seo_desc, locale) : "";
  const customKeywords = product.seo_keywords ? getVal(product.seo_keywords, locale) : "";
  const robots = product.meta_robots || undefined;

  const name = customTitle || getVal(product.name, locale);
  let description = customDesc;
  if (!description) {
    const rawDesc = getVal(product.desc, locale) || "";
    const cleanDesc = rawDesc.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 155);
    description = cleanDesc ? `${cleanDesc}...` : "";
  }

  const formattedTitle = formatBrandTitle(name);
  const baseUrl = getSiteUrl();
  const canonicalCatSlug = catMatch.root.slug || catMatch.matched.slug;
  const canonicalUrl = `${baseUrl}/${canonicalCatSlug}/${product.slug || id}`;

  const customOgImage = product.og_image ? api.getImageUrl(product.og_image) : "";
  const rawImageUrl = customOgImage || (product.image ? api.getImageUrl(product.image) : "/images/logo.png");
  const imageUrl = toAbsoluteUrl(rawImageUrl, baseUrl) || `${baseUrl}/images/logo.png`;
  const hasCustomImage = !!customOgImage || !!product.image;

  return {
    title: formattedTitle,
    description: description || undefined,
    keywords: customKeywords || undefined,
    robots: robots || undefined,
    alternates: {
      canonical: product.canonical_url || canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      title: formattedTitle,
      description: description || undefined,
      siteName: BRAND_NAME,
      images: [{
        url: imageUrl,
        width: hasCustomImage ? 1200 : 800,
        height: hasCustomImage ? 630 : 800,
        alt: name,
      }],
    },
    twitter: {
      card: hasCustomImage ? "summary_large_image" : "summary",
      title: formattedTitle,
      description: description || undefined,
      images: [imageUrl],
    }
  };
}

export default async function DynamicProductDetailPage({
  params,
  searchParams,
}: DynamicProductPageProps) {
  const { slug, id } = await params;
  const sParams = await searchParams;
  const preview = sParams?.preview === "true";
  const secret = sParams?.secret || "";
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];

  // Exclude static routes if hit
  if (RESERVED_SLUGS.includes(slug)) {
    notFound();
  }

  // Fetch product & categories to validate slug and prevent duplicate-content soft 200s
  const [product, categories] = await Promise.all([
    api.getProduct(id, preview, secret).catch(() => null),
    api.getProductCategories().catch(() => []),
  ]);

  if (!product) {
    notFound();
  }

  const catMatch = findCategoryWithRoot(categories, slug);
  if (!catMatch || catMatch.matched.type !== product.type) {
    notFound();
  }

  const canonicalCatSlug = catMatch.root.slug || catMatch.matched.slug;
  const categoryName = getVal(catMatch.matched.name, locale) || getVal(product.category, locale);

  // Fetch related products & settings in parallel
  const [allProducts, settings] = await Promise.all([
    api.getProducts(product.type).catch(() => []),
    api.getSettings().catch(() => null),
  ]);

  const relatedList = allProducts
    .filter((item) => String(item.id) !== String(product.id) && item.slug !== id)
    .slice(0, 3);

  const baseUrl = getSiteUrl();
  const productName = getVal(product.name, locale);
  const productUrl = `${baseUrl}/${canonicalCatSlug}/${product.slug || id}`;
  const zaloHref = getZaloUrl(settings);

  const productSchema = buildProductJsonLd({
    name: productName,
    description: getVal(product.desc, locale),
    image: product.image ? api.getImageUrl(product.image) : undefined,
    url: productUrl,
    category: categoryName,
    baseUrl,
  });

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: t.products.homeBreadcrumb, url: `${baseUrl}/` },
    { name: categoryName, url: `${baseUrl}/${canonicalCatSlug}` },
    { name: productName, url: productUrl },
  ]);

  const isFood = product.type === "food";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {/* Breadcrumbs */}
      <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-green transition-colors">
          {t.products.homeBreadcrumb}
        </Link>
        <span className="text-gray-400">/</span>
        <Link 
          href={`/${canonicalCatSlug}`} 
          className="hover:text-brand-green transition-colors"
        >
          {categoryName}
        </Link>
        <span className="text-gray-400">/</span>
        <span className="text-gray-900 font-medium truncate max-w-[200px] sm:max-w-none">
          {getVal(product.name, locale)}
        </span>
      </nav>

      {/* Main product block */}
      <div className="flex flex-col lg:flex-row gap-12 items-start">
        {/* Product Image */}
        <ScrollReveal direction="up" duration={600} className="w-full lg:w-[45%]">
          <div className="rounded-2xl overflow-hidden bg-gray-55 border border-gray-200 shadow-xs">
            <img
              src={api.getImageUrl(product.image)}
              alt={getVal(product.name, locale)}
              className="w-full h-auto object-cover max-h-[500px]"
            />
          </div>
        </ScrollReveal>

        {/* Product details */}
        <ScrollReveal direction="up" delay={150} duration={600} className="w-full lg:w-[55%]">
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-block rounded-md bg-brand-green/10 px-3 py-1 text-xs font-semibold text-brand-green uppercase tracking-wide">
                {categoryName}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
                {getVal(product.name, locale)}
              </h1>
            </div>

            <div className="h-0.5 w-full bg-gray-200 relative">
              <div className="absolute left-0 top-0 h-full w-24 bg-brand-green" />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900">{t.products.descriptionTitle}</h3>
              <div
                className="rich-text text-gray-605 leading-relaxed text-justify text-sm sm:text-base"
                dangerouslySetInnerHTML={{ __html: getVal(product.desc, locale) }}
              />
            </div>

            {/* Inquiry & Zalo buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-green px-6 py-3 font-semibold text-white hover:bg-brand-green-hover transition-colors shadow-md shadow-brand-green/10 text-sm sm:text-base"
              >
                <Mail className="h-4 w-4" />
                {isFood ? t.products.inquiryFoodButton : t.products.inquiryCosmeticButton}
              </Link>
              <a
                href={zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0068ff] px-6 py-3 font-semibold text-white hover:bg-[#0056d6] transition-colors shadow-md shadow-[#0068ff]/10 text-sm sm:text-base"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12.002 2C6.5 2 2 6 2 11c0 2.9 1.5 5.5 4 7.2V22l4.5-2.6c.5.1 1 .2 1.5.2 5.5 0 10-4 10-9s-4.5-9-10-9zm2.4 12.2h-3.8l3.1-3.6H10.6v-1h3.7l-3.1 3.6h3.2v1z" />
                </svg>
                {t.products.zaloButton}
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Interactive Tabs (Render Client Component) */}
      <ScrollReveal direction="up" delay={250} duration={600}>
        <ProductTabs product={product} />
      </ScrollReveal>

      {/* Related Products */}
      <div className="mt-20 border-t border-gray-200 pt-12">
        <ScrollReveal direction="up" duration={600}>
          <h2 className="text-2xl font-bold text-gray-900 mb-8">{t.products.relatedTitle}</h2>
        </ScrollReveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {relatedList.map((item, index) => (
            <ScrollReveal key={item.id} direction="up" delay={index * 100} duration={600} className="h-full">
              <Link
                href={`/${canonicalCatSlug}/${item.slug || item.id}`}
                className="group flex flex-col h-full rounded-xl bg-white border border-gray-200 overflow-hidden hover:border-brand-green/30 hover:shadow-[0_4px_12px_rgba(16,109,56,0.08)] transition-all duration-300"
              >
                {/* Product Image */}
                <div className="aspect-[4/3] bg-gray-55 overflow-hidden relative">
                  <img
                    src={api.getImageUrl(item.image)}
                    alt={getVal(item.name, locale)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                  />
                </div>
                {/* Product Details */}
                <div className="p-5 flex flex-col space-y-2">
                  <div>
                    <span className="inline-block text-xs font-semibold text-brand-green bg-brand-green/5 px-2 py-0.5 rounded uppercase tracking-wider">
                      {getVal(item.category, locale)}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 group-hover:text-brand-green transition-colors text-base line-clamp-1">
                    {getVal(item.name, locale)}
                  </h3>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </div>
  );
}
