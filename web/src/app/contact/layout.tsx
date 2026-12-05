import type { Metadata } from "next";
import { getLocaleServer } from "@/lib/get-locale-server";
import { siteDictionaries } from "@/i18n/site-dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocaleServer();
  const t = siteDictionaries[locale];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sophchem.com").replace(/\/$/, "");
  const title = `${t.header.contact} - Sophchem Vietnam`;
  const description = locale === "vi"
    ? "Liên hệ với Sophchem Vietnam để nhận tư vấn chuyên sâu và báo giá các loại nguyên liệu thực phẩm, nguyên liệu mỹ phẩm chất lượng cao."
    : "Contact Sophchem Vietnam to get professional consultation and quotations on premium food and cosmetic ingredients.";
  const canonicalUrl = `${baseUrl}/contact`;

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

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
