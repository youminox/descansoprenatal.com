import type { Metadata } from "next";
import Link from "next/link";
import HomeHero from "@/components/home/HomeHero";
import NightScrollStory from "@/components/home/NightScrollStory";
import SiloOrbit from "@/components/home/SiloOrbit";
import SiteCounters from "@/components/home/SiteCounters";
import DayNightRoutineSlider from "@/components/home/DayNightRoutineSlider";
import TrimesterCarousel from "@/components/home/TrimesterCarousel";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import OpenChatButton from "@/components/OpenChatButton";
import YmylNotice from "@/components/YmylNotice";
import { getContextualRecommendations } from "@/lib/amazon";
import { getAllArticlesIndex, getHomeGalleryArticles, getSiteStats } from "@/lib/content";
import { CATEGORIES, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Descanso Prenatal: Almohadas para Embarazadas, Sueño y Licencias",
  description:
    "Guía en español sobre almohadas de embarazo, descanso prenatal y postnatal por país, semanas de gestación, lactancia y comparativas verificadas.",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

const MARQUEE_TOP = [
  "Almohadas en U y C",
  "Descanso prenatal Perú (98 días)",
  "Permiso postnatal Chile",
  "Licencia de maternidad Colombia",
  "Incapacidad IMSS México",
  "Permiso nacimiento España",
  "Dormir del lado izquierdo",
  "Alivio de dolor lumbar",
];

const MARQUEE_BOTTOM = [
  "Calculadora de semanas y FPP",
  "Extractores de leche comparados",
  "Cunas colecho seguras",
  "Bolso maternal para el hospital",
  "Lactancia y regreso al trabajo",
  "Cuidados del recién nacido",
  "Postparto y suelo pélvico",
  "Test: Encuentra tu almohada",
];

const HOME_FAQS = [
  {
    q: "¿Desde qué semana conviene usar una almohada para embarazadas?",
    a: "Muchas madres la incorporan entre la semana 14 y la 20, cuando el abdomen empieza a generar tensión en caderas y espalda baja. En el tercer trimestre resulta especialmente útil para mantener la postura lateral izquierda sin rodar boca arriba.",
  },
  {
    q: "¿El descanso prenatal dura los mismos días en todos los países?",
    a: "No. Cada país fija su propia normativa: por ejemplo, en Perú son 98 días (49 prenatales y 49 postnatales), en Chile 6 semanas de prenatal más 12 de postnatal y postnatal parental, en Colombia 18 semanas y en México 84 días ante el IMSS. Usa nuestra calculadora orientativa para estimar tus fechas.",
  },
  {
    q: "¿Cómo eligen los productos de las comparativas de Amazon?",
    a: "Evaluamos diseño ergonómico, materiales lavables y seguros, durabilidad y perfil real de uso (tamaño de cama, etapa del embarazo o tipo de lactancia). Nuestros enlaces se adaptan automáticamente a Amazon España y Amazon EE. UU./Latinoamérica.",
  },
  {
    q: "¿Las guías médicas o laborales sustituyen a mi obstetra o abogado?",
    a: "No. Todo el contenido de Descanso Prenatal es informativo y orientativo. Para decisiones clínicas consulta siempre con tu médico obstetra o pediatra, y para trámites laborales verifica los formularios vigentes en la entidad oficial de tu país.",
  },
];

export default function HomePage() {
  const stats = getSiteStats();
  const galleryArticles = getHomeGalleryArticles(12);
  const allIndexable = getAllArticlesIndex().filter((a) => a.tier === "A");

  // Group latest 3 articles for top 6 hubs that have content
  const hubsWithContent = CATEGORIES.map((cat) => ({
    cat,
    posts: allIndexable.filter((a) => a.category === cat.slug).slice(0, 3),
  })).filter((g) => g.posts.length > 0);

  const counterItems = [
    {
      label: "Guías indexables",
      value: stats.indexableArticles,
      suffix: "+",
      detail: "Artículos curados en español",
    },
    {
      label: "Países con normativa",
      value: 7,
      detail: "Perú, Chile, Colombia, México, España, Argentina y Ecuador",
    },
    {
      label: "Herramientas interactivas",
      value: 3,
      detail: "Calculadoras y test ergonómico gratuitos",
    },
    {
      label: "Semanas de seguimiento",
      value: 41,
      detail: "Acompañamiento desde el inicio hasta el parto",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* 1. Hero */}
      <HomeHero
        indexableCount={stats.indexableArticles}
        laborCount={stats.laborCount}
        reviewCount={stats.reviewCount}
      />

      {/* 2. Two opposite marquees */}
      <section aria-label="Temas destacados" className="py-5 bg-white border-b border-[#eadfd6] space-y-2.5">
        <div className="dp-marquee">
          <div className="dp-marquee-track">
            {[...MARQUEE_TOP, ...MARQUEE_TOP].map((label, i) => (
              <span
                key={`t-${i}`}
                className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#fbf5ee] border border-[#eadfd6] text-[#2b2a33] whitespace-nowrap"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
        <div className="dp-marquee">
          <div className="dp-marquee-track reverse">
            {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((label, i) => (
              <span
                key={`b-${i}`}
                className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#f7e6e4]/70 border border-[#eadfd6] text-[#8d4349] whitespace-nowrap"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 8 (featured high on Home for engagement): Guías con fotos reales verificadas (.webp < 100 KB) */}
      {galleryArticles.length > 0 && (
        <section
          aria-label="Guías y comparativas destacadas con fotos reales"
          className="py-16 bg-[#fbf5ee]"
          data-reveal=""
        >
          <div className="wrap">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-3 py-1 rounded-full mb-2">
                  Selección visual verificada
                </span>
                <h2 className="text-2xl sm:text-4xl font-bold text-[#2b2a33] m-0">
                  Guías y comparativas con fotos reales
                </h2>
                <p className="text-sm text-[#6b6772] mt-1.5 m-0">
                  Selección destacada de análisis de productos maternales y guías clave de descanso.
                </p>
              </div>
              <Link
                href="/category/resenas/"
                className="text-sm font-semibold text-[#b8646a] hover:underline no-underline"
              >
                Ver todas las comparativas →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryArticles.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className="dp-card overflow-hidden flex flex-col no-underline group"
                >
                  {item.image && (
                    <div className="overflow-hidden bg-[#f4ebe0] aspect-[3/2]">
                      <img
                        src={item.image.src}
                        alt={item.image.alt || item.title}
                        width={item.image.width}
                        height={item.image.height}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-[11px] font-semibold text-[#b8646a] bg-[#f7e6e4] px-2.5 py-0.5 rounded-full">
                          {item.categoryName}
                        </span>
                        <span className="text-[11px] text-[#6b6772]">{item.readTime}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#2b2a33] leading-snug mb-2 line-clamp-2 group-hover:text-[#b8646a] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#6b6772] line-clamp-2 m-0">
                        {item.excerpt}
                      </p>
                    </div>
                    <span className="mt-4 text-xs font-semibold text-[#b8646a]">
                      Abrir guía completa →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Night ScrollStory */}
      <NightScrollStory />

      {/* 4. Silo Orbit */}
      <SiloOrbit />

      {/* 5. Counters */}
      <SiteCounters items={counterItems} />

      {/* 9. Interactive Tools Block */}
      <section aria-label="Herramientas interactivas gratuitas" className="py-16 bg-white" data-reveal="">
        <div className="wrap">
          <div className="max-w-2xl mb-9">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#5e7a5a] bg-[#ecf3ea] px-3 py-1 rounded-full mb-2">
              Herramientas interactivas gratuitas
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#2b2a33] mb-2">
              Planifica tu embarazo y tu descanso en un minuto
            </h2>
            <p className="text-sm sm:text-base text-[#6b6772] m-0">
              Calculadoras prácticas en español basadas en la regla obstétrica estándar y la
              normativa oficial verificada de 7 países.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/herramientas/calculadora-descanso-prenatal/"
              className="dp-card p-6 flex flex-col justify-between no-underline bg-gradient-to-br from-white to-[#f7e6e4]/45"
            >
              <div>
                <span className="text-3xl" aria-hidden="true">📅</span>
                <h3 className="text-xl font-bold text-[#2b2a33] mt-3 mb-2">
                  Calculadora de descanso prenatal y postnatal
                </h3>
                <p className="text-sm text-[#5a5562] leading-relaxed">
                  Elige tu país (Perú, Chile, Colombia, México, España, Argentina o Ecuador) y tu
                  fecha probable de parto para estimar inicio y fin del permiso.
                </p>
              </div>
              <span className="mt-5 text-sm font-semibold text-[#b8646a]">Abrir calculadora →</span>
            </Link>

            <Link
              href="/herramientas/calculadora-semanas-de-embarazo/"
              className="dp-card p-6 flex flex-col justify-between no-underline bg-gradient-to-br from-white to-[#ecf3ea]/55"
            >
              <div>
                <span className="text-3xl" aria-hidden="true">🤰</span>
                <h3 className="text-xl font-bold text-[#2b2a33] mt-3 mb-2">
                  Calculadora de semanas de embarazo y FPP
                </h3>
                <p className="text-sm text-[#5a5562] leading-relaxed">
                  Calcula tu semana actual de gestación, trimestre y fecha probable de parto a
                  partir de tu última regla, con hitos clave.
                </p>
              </div>
              <span className="mt-5 text-sm font-semibold text-[#5e7a5a]">Calcular mis semanas →</span>
            </Link>

            <Link
              href="/herramientas/encuentra-tu-almohada/"
              className="dp-card p-6 flex flex-col justify-between no-underline bg-gradient-to-br from-white to-[#f4ebe0]/70"
            >
              <div>
                <span className="text-3xl" aria-hidden="true">🛏️</span>
                <h3 className="text-xl font-bold text-[#2b2a33] mt-3 mb-2">
                  Test: Encuentra tu almohada prenatal
                </h3>
                <p className="text-sm text-[#5a5562] leading-relaxed">
                  Responde 4 preguntas rápidas sobre tu postura, tamaño de cama y molestia principal
                  para saber si te conviene forma U, C, J o cuña.
                </p>
              </div>
              <span className="mt-5 text-sm font-semibold text-[#b8646a]">Hacer el test →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Day/Night Slider */}
      <DayNightRoutineSlider />

      {/* 7. Trimester Carousel */}
      <TrimesterCarousel />

      {/* Contextual Amazon Selection */}
      <div className="wrap">
        <AmazonAffiliateBox
          variant="showcase"
          products={getContextualRecommendations("tipos-de-almohadas")}
          heading="Almohadas prenatales más buscadas en Amazon"
          subtitle="Compara formatos en U, en C y cuña abdominal según tu cama y tu trimestre."
        />
      </div>

      {/* 10. Latest-by-hub grid */}
      <section aria-label="Últimas guías por categoría" className="py-16 bg-white border-t border-[#eadfd6]" data-reveal="">
        <div className="wrap">
          <div className="max-w-2xl mb-10">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-3 py-1 rounded-full mb-2">
              Explora por categoría
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#2b2a33] m-0">
              Guías recientes por tema
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hubsWithContent.slice(0, 9).map(({ cat, posts }) => (
              <div key={cat.slug} className="rounded-3xl border border-[#eadfd6] bg-[#fbf5ee]/60 p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <Link
                    href={`/category/${cat.slug}/`}
                    className="flex items-center gap-2 text-lg font-bold text-[#2b2a33] hover:text-[#b8646a] no-underline"
                  >
                    <span aria-hidden="true">{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </Link>
                </div>
                <ul className="space-y-3 mb-5">
                  {posts.map((p) => (
                    <li key={p.path} className="border-b border-[#eadfd6]/70 pb-2.5 last:border-0 last:pb-0">
                      <Link
                        href={p.path}
                        className="text-sm font-medium text-[#2b2a33] hover:text-[#b8646a] leading-snug block no-underline"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/category/${cat.slug}/`}
                  className="text-xs font-bold text-[#b8646a] hover:underline no-underline"
                >
                  Ver hub de {cat.shortName} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. FAQ + OpenChatButton */}
      <section aria-label="Preguntas frecuentes y asistente" className="py-16 bg-[#fbf5ee]">
        <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#5e7a5a] bg-[#ecf3ea] px-3 py-1 rounded-full mb-2">
              Dudas frecuentes
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2b2a33] mb-3">
              ¿Tienes una pregunta concreta sobre tu embarazo o descanso?
            </h2>
            <p className="text-sm text-[#5a5562] leading-relaxed mb-6">
              Revisa las respuestas rápidas o conversa con nuestra asistente en español para
              encontrar la guía exacta que necesitas.
            </p>
            <OpenChatButton label="Preguntar a la Asistente IA" />
            <div className="mt-6">
              <YmylNotice compact />
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-[#eadfd6] bg-white p-6 divide-y divide-[#f4ebe0]">
            {HOME_FAQS.map((faq, idx) => (
              <details key={idx} className="py-4 group" open={idx === 0}>
                <summary className="font-bold text-base text-[#2b2a33] cursor-pointer list-none flex items-center justify-between gap-3">
                  <span>{faq.q}</span>
                  <span className="text-[#b8646a] text-xl shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm text-[#524e5b] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Final CTA */}
      <section aria-label="Acceso rápido a guías y herramientas" className="wrap">
        <div className="rounded-3xl bg-gradient-to-r from-[#2b2a33] via-[#4a3440] to-[#2b2a33] text-white p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-3">
            Un descanso tranquilo empieza con información clara
          </h2>
          <p className="text-sm sm:text-base text-[#e3dce5] max-w-2xl mx-auto mb-7">
            Explora nuestras guías por país, calcula tus semanas de gestación o compara las
            almohadas y accesorios mejor valorados por ergonomía y facilidad de cuidado.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/herramientas/" className="btn-primary">
              Ver las 3 herramientas gratuitas
            </Link>
            <Link
              href="/mapa-del-sitio/"
              className="inline-flex items-center px-5 py-3 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-colors no-underline"
            >
              Explorar mapa del sitio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
