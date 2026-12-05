import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FlaskConical, Home, Newspaper, Phone, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "404 - Không tìm thấy trang | Sophchem Vietnam",
  description:
    "Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển. Khám phá danh mục nguyên liệu thực phẩm, nguyên liệu mỹ phẩm và tin tức tại Sophchem Vietnam.",
  robots: {
    index: false,
    follow: false,
  },
};

const QUICK_LINKS = [
  {
    href: "/nguyen-lieu-thuc-pham",
    title: "Nguyên liệu Thực phẩm",
    description: "Màu tự nhiên, phụ gia và giải pháp nguyên liệu cho thực phẩm & đồ uống.",
    icon: FlaskConical,
  },
  {
    href: "/nguyen-lieu-my-pham",
    title: "Nguyên liệu Mỹ phẩm",
    description: "Hoạt chất chăm sóc da và nguyên liệu ứng dụng công nghệ siêu phân tử.",
    icon: Sparkles,
  },
  {
    href: "/news",
    title: "Tin tức & Kiến thức",
    description: "Xu hướng thị trường, nghiên cứu chuyên ngành và hoạt động Sophchem.",
    icon: Newspaper,
  },
];

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f0f7f3] via-white to-white py-20 sm:py-28">
      <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#106d38]">
            Sophchem Vietnam
          </p>
          <p className="mt-3 font-logo text-7xl font-extrabold tracking-tight text-[#002962] sm:text-8xl">
            404
          </p>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Không tìm thấy trang bạn yêu cầu
          </h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-600">
            Đường dẫn có thể đã thay đổi, bị gỡ bỏ hoặc nhập chưa chính xác. Bạn có
            thể quay về trang chủ hoặc truy cập nhanh các danh mục chính bên dưới.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-[#106d38] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0a4f27]"
            >
              <Home className="h-4 w-4" />
              <span>Về trang chủ</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-[#002962]/20 bg-white px-6 py-3 text-sm font-semibold text-[#002962] transition-colors hover:bg-[#f0f4fa]"
            >
              <Phone className="h-4 w-4" />
              <span>Liên hệ hỗ trợ (0969 700 520)</span>
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-6 shadow-xs transition-all hover:border-[#106d38]/40 hover:shadow-md"
              >
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#f0f7f3] text-[#106d38]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-neutral-900 group-hover:text-[#106d38]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#106d38]">
                  <span>Khám phá</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
