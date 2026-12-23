import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getAllArticlesIndex } from "@/lib/content";
import { CATEGORIES, LEGAL_LINKS, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mapa del Sitio — Todas las Guías | Descanso Prenatal",
  description:
    "Índice completo organizado por categorías de todas las guías, comparativas y herramientas gratuitas de Descanso Prenatal.",
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function HtmlSitemapPage() {
  const indexable = getAllArticlesIndex().filter((a) => a.tier === "A");

  return (
    <div className="py-10 sm:py-14">
      <div className="wrap">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Mapa del sitio" }]} />

        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-3">
            Mapa del sitio ({indexable.length} guías indexables)
          </h1>
          <p className="text-sm sm:text-base text-[#5a5562] max-w-2xl">
            Acceso directo a todas nuestras categorías, herramientas gratuitas, páginas legales y
            artículos editoriales en español.
          </p>
        </header>

        <section className="rounded-3xl border border-[#eadfd6] bg-white p-6 mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-bold text-[#2b2a33] mb-3">Herramientas Interactivas</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/herramientas/" className="text-[#b8646a] hover:underline">
                  Todas las herramientas gratuitas
                </Link>
              </li>
              <li>
                <Link
                  href="/herramientas/calculadora-descanso-prenatal/"
                  className="text-[#b8646a] hover:underline"
                >
                  Calculadora de descanso prenatal y postnatal por país
                </Link>
              </li>
              <li>
                <Link
                  href="/herramientas/calculadora-semanas-de-embarazo/"
                  className="text-[#b8646a] hover:underline"
                >
                  Calculadora de semanas de embarazo y FPP
                </Link>
              </li>
              <li>
                <Link
                  href="/herramientas/encuentra-tu-almohada/"
                  className="text-[#b8646a] hover:underline"
                >
                  Test: Encuentra tu almohada prenatal ideal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#2b2a33] mb-3">Páginas Institucionales</h2>
            <ul className="space-y-2 text-sm grid grid-cols-1 sm:grid-cols-2 gap-x-4">
              {LEGAL_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[#b8646a] hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/carlos-eden-lingan-borja/" className="text-[#b8646a] hover:underline">
                  Propietario Oficial: Carlos Eden Lingan Borja
                </Link>
              </li>
              <li>
                <Link href="/author/charlie-lingan/" className="text-[#b8646a] hover:underline">
                  Autor: Charlie Lingan
                </Link>
              </li>
            </ul>
          </div>
        </section>

        <div className="space-y-8">
          {CATEGORIES.map((cat) => {
            const posts = indexable.filter((a) => a.category === cat.slug);
            if (posts.length === 0) return null;
            return (
              <section
                key={cat.slug}
                className="rounded-3xl border border-[#eadfd6] bg-white p-6"
              >
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#f4ebe0]">
                  <h2 className="text-xl font-bold text-[#2b2a33] m-0">
                    <Link
                      href={`/category/${cat.slug}/`}
                      className="hover:text-[#b8646a] no-underline"
                    >
                      {cat.emoji} {cat.name}
                    </Link>
                  </h2>
                  <span className="text-xs font-semibold text-[#6b6772]">
                    {posts.length} artículos
                  </span>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  {posts.map((p) => (
                    <li key={p.path}>
                      <Link
                        href={p.path}
                        className="text-[#2b2a33] hover:text-[#b8646a] transition-colors"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
