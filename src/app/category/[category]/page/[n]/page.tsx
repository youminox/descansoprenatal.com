import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getArticlesByCategory, getCategoryPageCount } from "@/lib/content";
import { CATEGORIES, CATEGORY_MAP, POSTS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  const params: { category: string; n: string }[] = [];
  for (const c of CATEGORIES) {
    const totalPages = getCategoryPageCount(c.slug);
    for (let p = 2; p <= totalPages; p++) {
      params.push({ category: c.slug, n: String(p) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; n: string }>;
}): Promise<Metadata> {
  const { category, n } = await params;
  const meta = CATEGORY_MAP.get(category);
  if (!meta) return {};
  return {
    title: `${meta.name} — Página ${n} | Descanso Prenatal`,
    description: `${meta.description} Página ${n}.`,
    alternates: {
      canonical: `${SITE_URL}/category/${meta.slug}/page/${n}/`,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ category: string; n: string }>;
}) {
  const { category, n } = await params;
  const meta = CATEGORY_MAP.get(category);
  const pageNum = Number(n);
  if (!meta || !Number.isInteger(pageNum) || pageNum < 2) notFound();

  const allPosts = getArticlesByCategory(category);
  const totalPages = getCategoryPageCount(category);
  if (pageNum > totalPages) notFound();

  const start = (pageNum - 1) * POSTS_PER_HUB_PAGE;
  const pagePosts = allPosts.slice(start, start + POSTS_PER_HUB_PAGE);

  const prevHref = pageNum === 2 ? `/category/${category}/` : `/category/${category}/page/${pageNum - 1}/`;
  const nextHref = pageNum < totalPages ? `/category/${category}/page/${pageNum + 1}/` : null;

  return (
    <div className="py-10 sm:py-14">
      <div className="wrap">
        <Breadcrumbs
          items={[
            { label: "Inicio", href: "/" },
            { label: meta.name, href: `/category/${meta.slug}/` },
            { label: `Página ${pageNum}` },
          ]}
        />

        <header className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2b2a33]">
            {meta.name} — Página {pageNum} de {totalPages}
          </h1>
          <p className="text-sm text-[#6b6772] mt-1">{meta.description}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pagePosts.map((post) => (
            <Link
              key={post.path}
              href={post.path}
              className="dp-card p-5 sm:p-6 flex flex-col justify-between no-underline group"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#6b6772] mb-2">
                  <span className="font-semibold text-[#b8646a]">{meta.shortName}</span>
                  <span>·</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="text-lg font-bold text-[#2b2a33] leading-snug mb-2 group-hover:text-[#b8646a]">
                  {post.title}
                </h2>
                <p className="text-sm text-[#5a5562] line-clamp-3 m-0">{post.excerpt}</p>
              </div>
              <span className="mt-4 text-xs font-bold text-[#b8646a]">Leer artículo →</span>
            </Link>
          ))}
        </div>

        <nav aria-label="Paginación" className="mt-10 flex items-center justify-center gap-3">
          <Link
            href={prevHref}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[#eadfd6] text-[#2b2a33] hover:border-[#d98c8c] no-underline"
          >
            ← Anterior
          </Link>
          <span className="text-xs font-semibold text-[#6b6772]">
            Página {pageNum} de {totalPages}
          </span>
          {nextHref && (
            <Link
              href={nextHref}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#f7e6e4] text-[#8d4349] hover:bg-[#d98c8c] hover:text-white no-underline"
            >
              Siguiente →
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
