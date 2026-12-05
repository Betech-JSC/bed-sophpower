import type { Metadata, ResolvingMetadata } from "next";
import { api } from "@/lib/api";
import HomeClient from "@/components/HomeClient";

export async function generateMetadata(
  _props: Record<string, never>,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");
  const parentMeta = await parent;
  const previousImages = parentMeta.openGraph?.images || [];

  return {
    alternates: {
      canonical: `${baseUrl}/`,
    },
    openGraph: {
      type: "website",
      url: `${baseUrl}/`,
      siteName: "Sophchem Vietnam",
      title: parentMeta.openGraph?.title || "Sophchem Vietnam - Nguyên liệu Thực phẩm & Mỹ phẩm",
      description: parentMeta.openGraph?.description || undefined,
      images: previousImages,
    },
  };
}

export default async function Home() {
  const [banners, products, articles] = await Promise.all([
    api.getBanners().catch((err) => {
      console.error("Failed to fetch banners on homepage SSR:", err);
      return [];
    }),
    api.getProducts().catch((err) => {
      console.error("Failed to fetch products on homepage SSR:", err);
      return [];
    }),
    api.getNews().catch((err) => {
      console.error("Failed to fetch news on homepage SSR:", err);
      return [];
    }),
  ]);

  return (
    <HomeClient
      initialBanners={banners}
      initialProducts={products}
      initialArticles={articles}
    />
  );
}
