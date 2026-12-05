import React from "react";
import { api } from "@/lib/api";
import NewsClient from "@/components/NewsClient";
import type { Metadata } from "next";
import { getLocaleServer } from "@/lib/get-locale-server";
import { siteDictionaries } from "@/i18n/site-dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");
  const title = `${t.header.news} - Sophchem Vietnam`;
  const description = locale === "vi"
    ? "Cập nhật các tin tức mới nhất, sự kiện nổi bật và kiến thức hữu ích về nguyên liệu thực phẩm, nguyên liệu mỹ phẩm."
    : "Stay updated with the latest news, events, and professional insights on food and cosmetic ingredients.";
  const canonicalUrl = `${baseUrl}/news`;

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

export default async function News() {
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");

  const [articles, categories, pageBanner] = await Promise.all([
    api.getNews().catch((err) => {
      console.error("Failed to fetch news articles:", err);
      return [];
    }),
    api.getNewsCategories().catch((err) => {
      console.error("Failed to fetch news categories:", err);
      return [];
    }),
    api.getPageBanner("news").catch((err) => {
      console.error("Failed to fetch news page banner:", err);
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
        "name": t.header.news,
        "item": `${baseUrl}/news`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <NewsClient
        initialArticles={articles}
        initialCategories={categories}
        initialBannerImage={initialBannerImage}
      />
    </>
  );
}
