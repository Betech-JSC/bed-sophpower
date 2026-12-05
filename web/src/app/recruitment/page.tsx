import RecruitmentClient from "@/components/RecruitmentClient";
import type { Metadata } from "next";
import { getLocaleServer } from "@/lib/get-locale-server";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import { api } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");
  const title = `${t.footer.careers} - Sophchem Vietnam`;
  const description = locale === "vi"
    ? "Khám phá các cơ hội nghề nghiệp hấp dẫn tại Sophchem Vietnam. Gia nhập đội ngũ của chúng tôi để cùng phát triển sự nghiệp."
    : "Explore exciting career opportunities at Sophchem Vietnam. Join our team and grow your career with us.";
  const canonicalUrl = `${baseUrl}/recruitment`;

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

export default async function Recruitment() {
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");

  const [jobs, pageBanner] = await Promise.all([
    api.getJobs().catch((err) => {
      console.error("Failed to fetch recruitment jobs on SSR:", err);
      return [];
    }),
    api.getPageBanner("recruitment").catch((err) => {
      console.error("Failed to fetch recruitment page banner on SSR:", err);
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
        "name": t.footer.careers,
        "item": `${baseUrl}/recruitment`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <RecruitmentClient
        initialJobs={jobs}
        initialBannerImage={initialBannerImage}
      />
    </>
  );
}
