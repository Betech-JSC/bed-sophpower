import { NextRequest, NextResponse } from "next/server";
import { api, Article, Product, ProductCategory, SystemSettings } from "@/lib/api";
import { getVal } from "@/lib/i18n-utils";
import {
  getCanonicalBaseUrl,
  isProductionIndexableHost,
  NOINDEX_HEADER_VALUE,
} from "@/lib/host";

export const dynamic = "force-dynamic";

const FALLBACK_ADDRESS = "Số 37, Đường 19E, Phường An Lạc, Quận Bình Tân, TP.HCM";
const FALLBACK_PHONE = "0969 700 520";
const FALLBACK_EMAIL = "info@sophchem.com";

function cleanPlainText(input: string, maxLength = 180): string {
  const stripped = input
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!stripped) {
    return "";
  }
  if (stripped.length <= maxLength) {
    return stripped;
  }
  return `${stripped.slice(0, maxLength - 1).trimEnd()}…`;
}

function formatCategoryLines(
  categories: ProductCategory[],
  baseUrl: string
): string[] {
  const lines: string[] = [];

  for (const root of categories) {
    const rootName = cleanPlainText(getVal(root.name, "vi", root.slug), 120);
    if (root.slug) {
      lines.push(`- [${rootName}](${baseUrl}/${root.slug})`);
    }
    if (Array.isArray(root.children)) {
      for (const child of root.children) {
        const childName = cleanPlainText(getVal(child.name, "vi", child.slug), 120);
        if (child.slug && root.slug) {
          lines.push(
            `  - [${childName}](${baseUrl}/${root.slug}?category=${encodeURIComponent(child.slug)})`
          );
        }
      }
    }
  }

  return lines;
}

export async function GET(request: NextRequest) {
  const hostHeader =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  const isProdIndexable = isProductionIndexableHost(hostHeader);
  const baseUrl = getCanonicalBaseUrl();

  let settings: SystemSettings | null = null;
  let categories: ProductCategory[] = [];
  let products: Product[] = [];
  let articles: Article[] = [];

  try {
    const [settingsRes, categoriesRes, productsRes, articlesRes] =
      await Promise.allSettled([
        api.getSettings(),
        api.getProductCategories(),
        api.getProducts(),
        api.getNews(),
      ]);

    if (settingsRes.status === "fulfilled" && settingsRes.value) {
      settings = settingsRes.value;
    }
    if (categoriesRes.status === "fulfilled" && Array.isArray(categoriesRes.value)) {
      categories = categoriesRes.value;
    }
    if (productsRes.status === "fulfilled" && Array.isArray(productsRes.value)) {
      products = productsRes.value;
    }
    if (articlesRes.status === "fulfilled" && Array.isArray(articlesRes.value)) {
      articles = articlesRes.value;
    }
  } catch (error) {
    console.error("llms.txt dynamic data fetch error:", error);
  }

  const address = settings?.contact_address_vi?.trim() || FALLBACK_ADDRESS;
  const phone = settings?.contact_phone?.trim() || FALLBACK_PHONE;
  const email = settings?.contact_email?.trim() || FALLBACK_EMAIL;

  const sections: string[] = [
    "# Sophchem Vietnam",
    "",
    "> Sophchem Vietnam là thương hiệu trực thuộc Công ty TNHH Công nghiệp Sophpower Việt Nam (SOPHPOWER — https://www.sophpower.net/), chuyên cung cấp nguyên liệu thực phẩm, nguyên liệu mỹ phẩm và ứng dụng công nghệ siêu phân tử (Supramolecular Technology) tại Việt Nam.",
    "",
    "## Thông tin doanh nghiệp & Liên hệ chính thức",
    "",
    "- Thương hiệu: Sophchem Vietnam",
    "- Công ty mẹ: Công ty TNHH Công nghiệp Sophpower Việt Nam (SOPHPOWER) — https://www.sophpower.net/",
    `- Website chính thức: ${baseUrl}`,
    `- Địa chỉ: ${address}`,
    `- Hotline: ${phone}`,
    `- Email: ${email}`,
    "",
    "## Các chuyên mục chính",
    "",
    `- [Trang chủ](${baseUrl}/): Tổng quan về Sophchem Vietnam, giải pháp nguyên liệu thực phẩm và mỹ phẩm.`,
    `- [Giới thiệu](${baseUrl}/about): Lịch sử phát triển, năng lực R&D, hệ sinh thái SOPHPOWER và công nghệ siêu phân tử.`,
    `- [Nguyên liệu Thực phẩm](${baseUrl}/nguyen-lieu-thuc-pham): Danh mục màu tự nhiên, phụ gia và nguyên liệu đạt chuẩn an toàn cho ngành thực phẩm & đồ uống.`,
    `- [Nguyên liệu Mỹ phẩm](${baseUrl}/nguyen-lieu-my-pham): Hoạt chất chăm sóc da, nguyên liệu ứng dụng công nghệ siêu phân tử và thành phần mỹ phẩm chất lượng cao.`,
    `- [Tin tức & Kiến thức](${baseUrl}/news): Cập nhật xu hướng ngành, tài liệu kỹ thuật và hoạt động của Sophchem Vietnam.`,
    `- [Tuyển dụng](${baseUrl}/recruitment): Cơ hội nghề nghiệp tại Sophchem Vietnam.`,
    `- [Liên hệ](${baseUrl}/contact): Đăng ký tư vấn kỹ thuật, yêu cầu mẫu thử và báo giá B2B.`,
    `- [Chính sách](${baseUrl}/policies): Chính sách bảo mật, chất lượng và điều khoản sử dụng.`,
  ];

  const categoryLines = formatCategoryLines(categories, baseUrl);
  if (categoryLines.length > 0) {
    sections.push("", "## Danh mục sản phẩm", "", ...categoryLines);
  }

  const featuredProducts = products.slice(0, 20);
  if (featuredProducts.length > 0) {
    sections.push("", "## Sản phẩm tiêu biểu", "");
    for (const product of featuredProducts) {
      const name = cleanPlainText(getVal(product.name, "vi", `Sản phẩm #${product.id}`), 120);
      const desc = cleanPlainText(getVal(product.desc, "vi", ""), 140);
      const sectionSlug =
        product.type === "cosmetic"
          ? "nguyen-lieu-my-pham"
          : "nguyen-lieu-thuc-pham";
      const url = `${baseUrl}/${sectionSlug}/${product.slug || product.id}`;
      sections.push(desc ? `- [${name}](${url}): ${desc}` : `- [${name}](${url})`);
    }
  }

  const recentArticles = articles.slice(0, 10);
  if (recentArticles.length > 0) {
    sections.push("", "## Tin tức & Bài viết mới nhất", "");
    for (const article of recentArticles) {
      const title = cleanPlainText(
        getVal(article.title, "vi", `Bài viết #${article.id}`),
        140
      );
      const summary = cleanPlainText(getVal(article.summary, "vi", ""), 140);
      const url = `${baseUrl}/news/${article.slug || article.id}`;
      sections.push(
        summary ? `- [${title}](${url}): ${summary}` : `- [${title}](${url})`
      );
    }
  }

  sections.push(
    "",
    "## Tài nguyên thu thập dữ liệu",
    "",
    `- [Sitemap XML](${baseUrl}/sitemap.xml)`,
    `- [Robots.txt](${baseUrl}/robots.txt)`,
    ""
  );

  const headers: Record<string, string> = {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": isProdIndexable
      ? "public, max-age=3600, s-maxage=3600"
      : "no-store",
  };

  if (!isProdIndexable) {
    headers["X-Robots-Tag"] = NOINDEX_HEADER_VALUE;
  }

  return new NextResponse(sections.join("\n"), { headers });
}
