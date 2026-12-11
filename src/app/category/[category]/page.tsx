import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import YmylNotice from "@/components/YmylNotice";
import { getContextualRecommendations } from "@/lib/amazon";
import { getArticlesByCategory, getCategoryPageCount } from "@/lib/content";
import { CATEGORIES, CATEGORY_MAP, POSTS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const meta = CATEGORY_MAP.get(category);
  if (!meta) return {};
  return {
    title: `${meta.name} | Descanso Prenatal`,
    description: meta.description,
    alternates: {
      canonical: `${SITE_URL}/category/${meta.slug}/`,
    },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = CATEGORY_MAP.get(category);
  if (!meta) notFound();

  const allPosts = getArticlesByCategory(category);
  const totalPages = getCategoryPageCount(category);
  const pagePosts = allPosts.slice(0, POSTS_PER_HUB_PAGE);
  const otherHubs = CATEGORIES.filter((c) => c.slug !== category).slice(0, 6);
  const amazonRecs = getContextualRecommendations(category);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: meta.name,
            item: `${SITE_URL}/category/${meta.slug}/`,
          },
        ],
      },
      {
        "@type": "ItemList",
        name: meta.name,
        numberOfItems: pagePosts.length,
        itemListElement: pagePosts.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${p.path}`,
          name: p.title,
        })),
      },
    ],
  };

  return (
    <div className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="wrap">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: meta.name }]} />

        <header className="rounded-3xl bg-white border border-[#eadfd6] p-6 sm:p-10 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-12 h-12 rounded-2xl bg-[#f7e6e4] flex items-center justify-center text-2xl">
              {meta.emoji}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-3 py-1 rounded-full">
              {allPosts.length} {allPosts.length === 1 ? "guía publicada" : "guías publicadas"}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-3">{meta.name}</h1>
          <p className="text-sm sm:text-base text-[#524e5b] max-w-3xl leading-relaxed m-0">
            {meta.intro}
          </p>
        </header>

        {pagePosts.length === 0 ? (
          <div className="rounded-3xl border border-[#eadfd6] bg-white p-8 text-center">
            <p className="text-base text-[#5a5562] mb-4">
              Estamos incorporando las nuevas guías especializadas de <strong>{meta.name}</strong>.
              Mientras tanto puedes usar nuestras herramientas interactivas o explorar otros temas.
            </p>
            <Link href="/herramientas/" className="btn-primary text-sm">
              Abrir herramientas gratuitas →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {pagePosts.map((post) => (
              <Link
                key={post.path}
                href={post.path}
                className="dp-card overflow-hidden flex flex-col justify-between no-underline group"
              >
                {post.image?.src && (
                  <div className="aspect-[16/9] overflow-hidden bg-[#f4ebe0]">
                    <img
                      src={post.image.src}
                      alt={post.image.alt || post.title}
                      width={post.image.width}
                      height={post.image.height}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6b6772] mb-2">
                      <span className="font-semibold text-[#b8646a]">
                        {post.type === "transactional" ? "Comparativa" : "Guía"}
                      </span>
                      <span>·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#2b2a33] leading-snug mb-2 group-hover:text-[#b8646a] transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-sm text-[#5a5562] line-clamp-3 m-0">{post.excerpt}</p>
                  </div>
                  <span className="mt-4 text-xs font-bold text-[#b8646a]">Leer artículo →</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav aria-label="Paginación de categoría" className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <span className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#2b2a33] text-white">
              1
            </span>
            {Array.from({ length: Math.min(totalPages - 1, 7) }, (_, i) => i + 2).map((n) => (
              <Link
                key={n}
                href={`/category/${category}/page/${n}/`}
                className="px-3.5 py-2 rounded-full text-xs font-semibold bg-white border border-[#eadfd6] text-[#2b2a33] hover:border-[#d98c8c] no-underline"
              >
                {n}
              </Link>
            ))}
            {totalPages > 8 && (
              <>
                <span className="px-2 text-xs text-[#6b6772]">…</span>
                <Link
                  href={`/category/${category}/page/${totalPages}/`}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold bg-white border border-[#eadfd6] text-[#2b2a33] hover:border-[#d98c8c] no-underline"
                >
                  {totalPages}
                </Link>
              </>
            )}
            <Link
              href={`/category/${category}/page/2/`}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#f7e6e4] text-[#8d4349] hover:bg-[#d98c8c] hover:text-white no-underline"
            >
              Siguiente →
            </Link>
          </nav>
        )}

        <AmazonAffiliateBox products={amazonRecs} />

        {/* Cross-hub links + Tools */}
        <section aria-label="Otras categorías relacionadas" className="mt-12 rounded-3xl border border-[#eadfd6] bg-white p-6">
          <h2 className="text-lg font-bold text-[#2b2a33] mb-4">Explora otros temas y herramientas</h2>
          <div className="flex flex-wrap gap-2">
            {otherHubs.map((h) => (
              <Link
                key={h.slug}
                href={`/category/${h.slug}/`}
                className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#fbf5ee] border border-[#eadfd6] text-[#2b2a33] hover:border-[#d98c8c] no-underline"
              >
                {h.emoji} {h.name}
              </Link>
            ))}
            <Link
              href="/herramientas/calculadora-descanso-prenatal/"
              className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#ecf3ea] text-[#5e7a5a] no-underline"
            >
              📅 Calculadora de descanso prenatal
            </Link>
            <Link
              href="/herramientas/calculadora-semanas-de-embarazo/"
              className="px-3.5 py-2 rounded-full text-xs font-semibold bg-[#ecf3ea] text-[#5e7a5a] no-underline"
            >
              🤰 Calculadora de semanas
            </Link>
          </div>
        </section>

        <div className="mt-8">
          <YmylNotice compact />
        </div>
      </div>
    </div>
  );
}
