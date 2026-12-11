import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import AmazonComparison from "@/components/AmazonComparison";
import YmylNotice from "@/components/YmylNotice";
import { getContextualRecommendations } from "@/lib/amazon";
import type { ArticleIndexItem, FullArticle } from "@/lib/content";
import { AUTHOR_NAME, AUTHOR_URL, SITE_NAME, SITE_URL } from "@/lib/site";

function formatSpanishDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return iso.slice(0, 10);
  }
}

export default function ArticleLayout({
  article,
  related,
  canonicalLeader,
}: {
  article: FullArticle;
  related: ArticleIndexItem[];
  canonicalLeader?: ArticleIndexItem | null;
}) {
  const hasRealImage = Boolean(article.image && article.image.src);
  const amazonRecs = getContextualRecommendations(article.category, article.cluster);

  // Build JSON-LD @graph (strictly valid, ZERO fake AggregateRating/stars)
  const graph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: article.categoryName,
          item: `${SITE_URL}/category/${article.category}/`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: article.title,
          item: `${SITE_URL}${article.path}`,
        },
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.datePublished,
      dateModified: article.dateModified || article.datePublished,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${SITE_URL}${article.path}`,
      },
      author: {
        "@type": "Person",
        name: article.author || AUTHOR_NAME,
        url: `${SITE_URL}${AUTHOR_URL}`,
      },
      publisher: { "@id": `${SITE_URL}/#organization` },
      ...(hasRealImage && article.image
        ? {
            image: {
              "@type": "ImageObject",
              url: `${SITE_URL}${article.image.src}`,
              width: article.image.width,
              height: article.image.height,
            },
          }
        : {}),
    },
  ];

  if (article.faqs && article.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: article.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    });
  }

  if (article.type === "transactional" && article.products && article.products.length > 0) {
    graph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  const schemaObj = { "@context": "https://schema.org", "@graph": graph };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaObj) }}
      />

      <article className="py-8 sm:py-12">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: article.categoryName, href: `/category/${article.category}/` },
              { label: article.title },
            ]}
          />

          {/* Tier B Canonical Leader Notice */}
          {article.tier === "B" && canonicalLeader && (
            <div className="mb-6 rounded-2xl border border-[#d98c8c] bg-[#f7e6e4]/80 p-4 text-sm text-[#2b2a33]">
              <strong>Guía principal sobre este tema:</strong> Hemos reunido la versión más completa
              y actualizada en{" "}
              <Link
                href={canonicalLeader.path}
                className="font-semibold text-[#9c4b55] underline hover:text-[#2b2a33]"
              >
                {canonicalLeader.title}
              </Link>
              .
            </div>
          )}

          {/* Header Variant A (With verified .webp image) vs Variant B (Clean editorial typography, zero empty <img>) */}
          {hasRealImage && article.image ? (
            <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-white border border-[#eadfd6] p-6 sm:p-8 mb-8">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <Link
                    href={`/category/${article.category}/`}
                    className="text-xs font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-3 py-1 rounded-full no-underline"
                  >
                    {article.categoryName}
                  </Link>
                  <span className="text-xs font-medium text-[#5e7a5a] bg-[#ecf3ea] px-3 py-1 rounded-full">
                    {article.type === "transactional" ? "Comparativa y análisis" : "Guía práctica"}
                  </span>
                  <span className="text-xs text-[#6b6772]">{article.readTime} de lectura</span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#2b2a33] leading-tight mb-4">
                  {article.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b6772]">
                  <span>
                    Por{" "}
                    <Link href={AUTHOR_URL} className="font-semibold text-[#2b2a33] hover:text-[#b8646a]">
                      {article.author || AUTHOR_NAME}
                    </Link>
                  </span>
                  <span>·</span>
                  <time dateTime={article.datePublished}>
                    Publicado: {formatSpanishDate(article.datePublished)}
                  </time>
                  {article.dateModified && article.dateModified !== article.datePublished && (
                    <>
                      <span>·</span>
                      <time dateTime={article.dateModified}>
                        Actualizado: {formatSpanishDate(article.dateModified)}
                      </time>
                    </>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <figure className="overflow-hidden rounded-2xl border border-[#eadfd6] bg-[#fbf5ee]">
                  <img
                    src={article.image.src}
                    alt={article.image.alt || article.title}
                    width={article.image.width}
                    height={article.image.height}
                    fetchPriority="high"
                    className="w-full h-auto object-cover aspect-[3/2]"
                  />
                </figure>
              </div>
            </header>
          ) : (
            <header className="rounded-3xl bg-gradient-to-br from-white via-[#fbf5ee] to-[#f7e6e4]/60 border border-[#eadfd6] p-6 sm:p-10 mb-8">
              <div className="max-w-4xl">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <Link
                    href={`/category/${article.category}/`}
                    className="text-xs font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-3 py-1 rounded-full no-underline"
                  >
                    {article.categoryName}
                  </Link>
                  <span className="text-xs font-medium text-[#5e7a5a] bg-[#ecf3ea] px-3 py-1 rounded-full">
                    {article.type === "transactional" ? "Guía de compra" : "Guía informativa"}
                  </span>
                  <span className="text-xs text-[#6b6772]">{article.readTime} de lectura</span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#2b2a33] leading-tight mb-4">
                  {article.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#6b6772]">
                  <span>
                    Por{" "}
                    <Link href={AUTHOR_URL} className="font-semibold text-[#2b2a33] hover:text-[#b8646a]">
                      {article.author || AUTHOR_NAME}
                    </Link>
                  </span>
                  <span>·</span>
                  <time dateTime={article.datePublished}>
                    Publicado: {formatSpanishDate(article.datePublished)}
                  </time>
                  {article.dateModified && article.dateModified !== article.datePublished && (
                    <>
                      <span>·</span>
                      <time dateTime={article.dateModified}>
                        Actualizado: {formatSpanishDate(article.dateModified)}
                      </time>
                    </>
                  )}
                </div>
              </div>
            </header>
          )}

          {/* Main 2-column layout: Content + Sticky Desktop TOC */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 min-w-0">
              {/* Quick Answer / Key Points Box */}
              <section
                aria-label="Respuesta rápida y puntos clave"
                className="rounded-3xl border border-[#8fa98b]/40 bg-[#ecf3ea]/65 p-5 sm:p-6 mb-7"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#5e7a5a] mb-2">
                  Respuesta rápida y puntos clave
                </p>
                <p className="text-sm sm:text-base text-[#2b2a33] leading-relaxed font-medium mb-3">
                  {article.quickAnswer}
                </p>
                {article.keyPoints && article.keyPoints.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#3d3a45] pl-0 list-none m-0">
                    {article.keyPoints.slice(0, 5).map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#5e7a5a] font-bold shrink-0" aria-hidden="true">
                          ✓
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Mobile collapsible TOC */}
              {article.toc.length > 1 && (
                <details className="lg:hidden mb-7 rounded-2xl border border-[#eadfd6] bg-white p-4">
                  <summary className="font-bold text-sm text-[#2b2a33] cursor-pointer">
                    Tabla de contenidos ({article.toc.length} secciones)
                  </summary>
                  <nav aria-label="Índice del artículo" className="mt-3">
                    <ul className="space-y-1.5 text-sm">
                      {article.toc.map((h) => (
                        <li key={h.id} className={h.level === 3 ? "pl-4 text-xs" : ""}>
                          <a
                            href={`#${h.id}`}
                            className="text-[#5a5562] hover:text-[#b8646a] no-underline"
                          >
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </details>
              )}

              {/* Transactional Comparison Table + Product Cards */}
              {article.type === "transactional" && (
                <AmazonComparison comparison={article.comparison} products={article.products} />
              )}

              {/* Main Editorial Body */}
              <div
                className="article-prose bg-white rounded-3xl border border-[#eadfd6] p-6 sm:p-9"
                dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
              />

              {/* Transactional Buying Guide */}
              {article.type === "transactional" && article.buyingGuideHtml && (
                <section
                  aria-label="Guía breve de compra"
                  className="mt-8 rounded-3xl border border-[#eadfd6] bg-white p-6 sm:p-9"
                >
                  <h2 id="guia-de-compra" className="text-2xl font-bold text-[#2b2a33] mb-4">
                    Cómo elegir sin equivocarte: guía rápida de compra
                  </h2>
                  <div
                    className="article-prose"
                    dangerouslySetInnerHTML={{ __html: article.buyingGuideHtml }}
                  />
                </section>
              )}

              {/* Contextual Amazon Affiliate Box (present on EVERY article) */}
              <AmazonAffiliateBox products={amazonRecs} />

              {/* FAQ Accordion */}
              {article.faqs && article.faqs.length > 0 && (
                <section
                  aria-label="Preguntas frecuentes"
                  className="my-8 rounded-3xl border border-[#eadfd6] bg-white p-6 sm:p-8"
                >
                  <h2 id="preguntas-frecuentes" className="text-2xl font-bold text-[#2b2a33] mb-4">
                    Preguntas frecuentes
                  </h2>
                  <div className="divide-y divide-[#f4ebe0]">
                    {article.faqs.map((faq, idx) => (
                      <details key={idx} className="py-3.5 group" open={idx === 0}>
                        <summary className="font-semibold text-base text-[#2b2a33] cursor-pointer list-none flex items-center justify-between gap-3">
                          <span>{faq.q}</span>
                          <span className="text-[#b8646a] text-lg shrink-0 group-open:rotate-45 transition-transform">
                            +
                          </span>
                        </summary>
                        <p className="mt-2.5 text-sm sm:text-base text-[#524e5b] leading-relaxed">
                          {faq.a}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Sources / References (required on labor & health guides) */}
              {article.sources && article.sources.length > 0 && (
                <section
                  aria-label="Fuentes y referencias oficiales"
                  className="my-8 rounded-2xl border border-[#eadfd6] bg-white p-5 sm:p-6"
                >
                  <h2 className="text-base font-bold text-[#2b2a33] mb-2.5">
                    Fuentes y organismos de referencia
                  </h2>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#5a5562]">
                    {article.sources.map((src, i) => (
                      <li key={i}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#b8646a] underline hover:text-[#2b2a33]"
                        >
                          {src.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* YMYL Notice */}
              <div className="my-7">
                <YmylNotice />
              </div>

              {/* Author Box (E-E-A-T) */}
              <section
                aria-label="Sobre el equipo editorial"
                className="rounded-3xl border border-[#eadfd6] bg-white p-5 sm:p-6 flex flex-col sm:flex-row items-start gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#2b2a33] text-[#f2b8b5] font-bold flex items-center justify-center shrink-0 text-lg">
                  CL
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#b8646a] m-0">
                    Equipo editorial de {SITE_NAME}
                  </p>
                  <p className="text-base font-bold text-[#2b2a33] mt-0.5 mb-1">
                    <Link href={AUTHOR_URL} className="hover:text-[#b8646a] no-underline">
                      {article.author || AUTHOR_NAME}
                    </Link>
                  </p>
                  <p className="text-xs sm:text-sm text-[#5a5562] m-0 leading-relaxed">
                    Coordinador editorial de guías prácticas sobre descanso prenatal, derechos de
                    maternidad en Hispanoamérica y comparativas de equipamiento maternal basadas en
                    ergonomía, seguridad y fuentes oficiales verificadas.{" "}
                    <Link href="/sobre-nosotros/" className="text-[#b8646a] underline">
                      Conoce nuestra metodología
                    </Link>
                    .
                  </p>
                </div>
              </section>
            </div>

            {/* Sticky Desktop Sidebar: TOC + Tools CTA */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-22">
              {article.toc.length > 1 && (
                <div className="hidden lg:block rounded-3xl border border-[#eadfd6] bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#b8646a] mb-3">
                    En este artículo
                  </p>
                  <nav aria-label="Tabla de contenidos">
                    <ul className="space-y-2 text-sm max-h-[55vh] overflow-y-auto pr-1">
                      {article.toc.map((h) => (
                        <li key={h.id} className={h.level === 3 ? "pl-3.5 text-xs" : ""}>
                          <a
                            href={`#${h.id}`}
                            className="text-[#5a5562] hover:text-[#b8646a] transition-colors no-underline block leading-snug"
                          >
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              )}

              <div className="rounded-3xl border border-[#eadfd6] bg-gradient-to-br from-[#2b2a33] to-[#3f313b] text-white p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#f2b8b5] mb-1.5">
                  Herramientas gratuitas
                </p>
                <h2 className="text-lg font-bold text-white mb-2">
                  Calcula tus fechas clave en segundos
                </h2>
                <p className="text-xs text-[#dfd7e1] mb-4 leading-relaxed">
                  Estima tus semanas de gestación, el inicio orientativo de tu descanso prenatal por
                  país o la almohada ideal para tu postura.
                </p>
                <div className="space-y-2">
                  <Link
                    href="/herramientas/calculadora-descanso-prenatal/"
                    className="block text-center rounded-full bg-[#d98c8c] text-[#1c1b22] font-bold text-xs py-2.5 px-4 hover:bg-[#f2b8b5] transition-colors no-underline"
                  >
                    Calculadora de descanso prenatal
                  </Link>
                  <Link
                    href="/herramientas/calculadora-semanas-de-embarazo/"
                    className="block text-center rounded-full bg-white/10 text-white font-semibold text-xs py-2.5 px-4 hover:bg-white/20 transition-colors no-underline"
                  >
                    Calculadora de semanas y FPP
                  </Link>
                  <Link
                    href="/herramientas/encuentra-tu-almohada/"
                    className="block text-center rounded-full bg-white/10 text-white font-semibold text-xs py-2.5 px-4 hover:bg-white/20 transition-colors no-underline"
                  >
                    Test: Encuentra tu almohada
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Articles (Internal Silo Interlinking WP <-> New) */}
          {related.length > 0 && (
            <section aria-label="Guías relacionadas" className="mt-14">
              <h2 className="text-2xl font-bold text-[#2b2a33] mb-5">Sigue leyendo en este tema</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {related.map((rel) => (
                  <Link
                    key={rel.path}
                    href={rel.path}
                    className="dp-card p-5 flex flex-col justify-between no-underline"
                  >
                    <div>
                      <span className="inline-block text-[11px] font-semibold text-[#b8646a] bg-[#f7e6e4] px-2.5 py-0.5 rounded-full mb-2.5">
                        {rel.categoryName}
                      </span>
                      <h3 className="text-base font-bold text-[#2b2a33] leading-snug mb-2 line-clamp-3">
                        {rel.title}
                      </h3>
                      <p className="text-xs text-[#6b6772] line-clamp-2 m-0">{rel.excerpt}</p>
                    </div>
                    <span className="mt-4 text-xs font-semibold text-[#b8646a]">Leer guía →</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
