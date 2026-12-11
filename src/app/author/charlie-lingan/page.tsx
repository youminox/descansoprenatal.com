import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getAllArticlesIndex } from "@/lib/content";
import { AUTHOR_NAME, OWNER_ADDRESS, OWNER_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `${AUTHOR_NAME} — Coordinador Editorial | ${SITE_NAME}`,
  description: `Perfil editorial de ${AUTHOR_NAME} en ${SITE_NAME}: guías verificadas sobre descanso en el embarazo, almohadas prenatales y licencias de maternidad.`,
  alternates: { canonical: `${SITE_URL}/author/charlie-lingan/` },
};

export default function AuthorPage() {
  const recent = getAllArticlesIndex()
    .filter((a) => a.tier === "A")
    .slice(0, 24);

  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: AUTHOR_NAME,
      url: `${SITE_URL}/author/charlie-lingan/`,
      email: OWNER_EMAIL,
      address: OWNER_ADDRESS,
      jobTitle: "Director y Coordinador Editorial",
      worksFor: { "@id": `${SITE_URL}/#organization` },
    },
  };

  return (
    <div className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="wrap">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: AUTHOR_NAME }]} />

        <header className="rounded-3xl border border-[#eadfd6] bg-white p-6 sm:p-10 mb-10 flex flex-col sm:flex-row items-start gap-6">
          <div className="w-18 h-18 rounded-3xl bg-[#2b2a33] text-[#f2b8b5] text-2xl font-extrabold flex items-center justify-center shrink-0">
            CL
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#b8646a] mb-1">
              Coordinador editorial · {SITE_NAME}
            </p>
            <h1 className="text-3xl font-extrabold text-[#2b2a33] mb-3">{AUTHOR_NAME}</h1>
            <p className="text-sm sm:text-base text-[#524e5b] max-w-3xl leading-relaxed mb-4">
              Fundador y responsable editorial de {SITE_NAME} desde {OWNER_ADDRESS}. Supervisa la
              verificación de fuentes oficiales para las guías de descanso prenatal por país, la
              metodología de comparativas ergonómicas de descanso durante el embarazo y la
              actualización continua de nuestra biblioteca en español.
            </p>
            <div className="flex flex-wrap gap-3 text-xs">
              <Link href="/sobre-nosotros/" className="btn-secondary py-2 px-4 text-xs">
                Metodología editorial
              </Link>
              <Link href="/hola-hablamos/" className="btn-secondary py-2 px-4 text-xs">
                Contacto editorial
              </Link>
            </div>
          </div>
        </header>

        <h2 className="text-2xl font-bold text-[#2b2a33] mb-5">Artículos destacados recientes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recent.map((art) => (
            <Link key={art.path} href={art.path} className="dp-card p-5 no-underline flex flex-col justify-between">
              <div>
                <span className="inline-block text-[11px] font-semibold text-[#b8646a] bg-[#f7e6e4] px-2.5 py-0.5 rounded-full mb-2">
                  {art.categoryName}
                </span>
                <h3 className="text-base font-bold text-[#2b2a33] leading-snug mb-2">{art.title}</h3>
                <p className="text-xs text-[#6b6772] line-clamp-2 m-0">{art.excerpt}</p>
              </div>
              <span className="mt-4 text-xs font-semibold text-[#b8646a]">Leer guía →</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
