import type { Metadata } from "next";
import Link from "next/link";
import { OWNER_ADDRESS, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de Descanso Prenatal",
  description:
    "Página oficial de titularidad de descansoprenatal.com. Conoce a Carlos Eden Lingan Borja (Charlie Lingan), fundador, propietario legal y director editorial, su trayectoria empresarial y contacto oficial.",
  alternates: { canonical: CANONICAL_URL },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de Descanso Prenatal",
    description:
      "Información verificada sobre la propiedad legal, dirección editorial, trayectoria empresarial y contacto directo de descansoprenatal.com.",
    url: CANONICAL_URL,
    type: "profile",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: CANONICAL_URL,
    name: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de Descanso Prenatal",
    description:
      "Página oficial de titularidad y dirección editorial de descansoprenatal.com, propiedad de Carlos Eden Lingan Borja (Charlie Lingan).",
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: "Fundador, Propietario Legal y Director Editorial",
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      {/* Layout Variant 2: Warm Maternal Editorial Hero + Split Content & Sticky Sidebar */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#2b2a33] via-[#392d38] to-[#1c1b22] text-[#fbf5ee]">
        <div className="wrap py-14 sm:py-20">
          <nav
            aria-label="Ruta de navegación"
            className="mb-6 flex items-center gap-2 text-xs text-[#cfc8d2]"
          >
            <Link href="/" className="transition-colors hover:text-[#d98c8c] no-underline">
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#f7e6e4] font-medium">Titularidad Oficial</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d98c8c]/40 bg-[#d98c8c]/15 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#f7e6e4]">
              Transparencia Editorial · Estándar E-E-A-T
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              CARLOS EDEN LINGAN BORJA
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#e3dce5] sm:text-lg">
              <strong>descansoprenatal.com</strong> ({SITE_NAME}) es propiedad de{" "}
              <strong className="text-white">
                CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
              </strong>
              , fundador, titular legal y director editorial responsable de la línea de contenidos,
              las herramientas de cálculo y la transparencia informativa del portal.
            </p>
          </div>
        </div>
      </section>

      {/* Split Editorial Narrative + Sticky Credential Sidebar */}
      <section className="wrap py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Main Narrative Column (7 cols) */}
          <div className="space-y-8 lg:col-span-7">
            <article className="dp-card p-7 sm:p-9">
              <span className="inline-block rounded-full bg-[#f7e6e4] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#b8646a]">
                Propósito del Proyecto
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[#2b2a33] sm:text-3xl">
                Claridad real sobre licencias de maternidad, sueño gestacional y descanso prenatal
              </h2>
              <div className="mt-4 space-y-4 text-[1.01rem] leading-relaxed text-[#46424d]">
                <p>
                  Durante el embarazo, millones de madres y familias en Perú, Chile, Colombia,
                  México, España, Argentina y el resto de Latinoamérica se enfrentan a dos retos
                  cotidianos: descifrar trámites dispersos sobre días de descanso prenatal,
                  postnatal y subsidios por maternidad, y encontrar soluciones prácticas para dormir
                  sin dolor lumbar ni compras innecesarias.
                </p>
                <p>
                  <strong>descansoprenatal.com</strong> fue creado para reunir ambos mundos en un
                  solo lugar confiable y fácil de consultar. Publicamos calculadoras gratuitas de
                  semanas de gestación y licencias por país, guías contrastadas contra fuentes
                  oficiales de seguridad social y comparativas honestas de almohadas para
                  embarazadas, cojines de lactancia y artículos esenciales para el bebé, ayudando a
                  las familias a tomar decisiones serenas que ahorran tiempo, esfuerzo y dinero.
                </p>
              </div>
            </article>

            <article className="dp-card p-7 sm:p-9">
              <span className="inline-block rounded-full bg-[#ecf3ea] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#5e7a5a]">
                Rigor Editorial y Cumplimiento
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[#2b2a33] sm:text-3xl">
                Identidad verificable bajo directrices E-E-A-T, Google AdSense y Amazon Afiliados
              </h2>
              <div className="mt-4 space-y-4 text-[1.01rem] leading-relaxed text-[#46424d]">
                <p>
                  En temas sensibles vinculados a la maternidad, el descanso y los derechos
                  laborales, el lector merece saber con exactitud quién respalda la información que
                  consulta. Esta página de titularidad cumple con las directrices de calidad{" "}
                  <strong>E-E-A-T</strong> de Google, las políticas de transparencia editorial de{" "}
                  <strong>Google AdSense</strong> y el{" "}
                  <strong>Acuerdo Operativo del Programa de Afiliados de Amazon</strong>.
                </p>
                <p>
                  Nuestras guías laborales citan organismos públicos oficiales y nuestras reseñas de
                  equipamiento maternal mantienen independencia total frente a marcas o vendedores.
                  Cada contenido tiene carácter informativo y orientativo, acompañando —sin
                  sustituir nunca— el seguimiento con tu médico obstetra, pediatra o entidad de
                  seguridad social.
                </p>
              </div>
            </article>

            <article className="rounded-3xl border border-[#d98c8c]/45 bg-gradient-to-br from-[#fffdfb] to-[#f7e6e4]/65 p-7 sm:p-9">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b8646a]">
                Dirección Editorial y Portafolio Digital
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[#2b2a33]">
                Sobre el creador detrás de Descanso Prenatal
              </h2>
              <p className="mt-3 text-[1.01rem] leading-relaxed text-[#46424d]">
                Además de liderar la investigación normativa, las herramientas interactivas y las
                guías prácticas de descansoprenatal.com, Carlos Eden Lingan Borja impulsa diversos
                proyectos editoriales y utilidades web pensadas para resolver dudas cotidianas con
                rigor. Si deseas explorar su recorrido profesional y otras publicaciones digitales,
                puedes{" "}
                <a
                  href="https://charlielingan.com"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-[#b8646a] underline decoration-[#b8646a]/70 decoration-2 underline-offset-4 transition-colors hover:text-[#2b2a33]"
                >
                  conocer más sobre Charlie Lingan
                </a>{" "}
                en su portal personal oficial.
              </p>
            </article>
          </div>

          {/* Sticky Right Credential & Contact Sidebar (5 cols) */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            {/* Business Trajectory Credential Card */}
            <div className="rounded-3xl border border-white/10 bg-[#2b2a33] p-7 text-[#f4ebe0] shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d98c8c]">
                  Trayectoria Empresarial
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs text-[#f7e6e4]">
                  {OWNER_ADDRESS}
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-white">
                Emprendedor Digital y Constructor de Marcas
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#cfc8d2]">
                Carlos Eden Lingan Borja (Charlie Lingan) combina experiencia en emprendimiento
                digital, comercio electrónico y creación de marcas propias consolidadas, aplicando
                criterios reales de calidad de producto y servicio al cliente en cada proyecto
                editorial.
              </p>

              <div className="mt-5 space-y-3 border-t border-white/10 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8fa98b]">
                  Referencias de Marcas y Proyectos Empresariales
                </p>
                <div className="space-y-2.5">
                  <div className="rounded-2xl border border-white/10 bg-[#1c1b22]/80 px-4 py-3">
                    <p className="font-bold text-white">You Minox</p>
                    <p className="mt-0.5 text-xs text-[#cfc8d2]">
                      Marca consolidada en cuidado personal con operación digital estructurada.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#1c1b22]/80 px-4 py-3">
                    <p className="font-bold text-white">Venzzio</p>
                    <p className="mt-0.5 text-xs text-[#cfc8d2]">
                      Iniciativa comercial orientada al desarrollo y posicionamiento de marca propia.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#1c1b22]/80 px-4 py-3">
                    <p className="font-bold text-white">Proflimsa</p>
                    <p className="mt-0.5 text-xs text-[#cfc8d2]">
                      Proyecto empresarial especializado en soluciones profesionales de limpieza.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Official Contact Card */}
            <div className="dp-card p-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5e7a5a]">
                Contacto Directo Oficial
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-[#2b2a33]">
                Consultas editoriales, correcciones o propuestas
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5a5562]">
                Si deseas reportar un cambio normativo en la licencia de maternidad de tu país,
                proponer una guía o comunicarte por asuntos editoriales, legales o comerciales sobre{" "}
                <strong>descansoprenatal.com</strong>, escribe directamente a:
              </p>
              <a
                href="mailto:info@charlielingan.com"
                className="btn-primary mt-5 w-full text-sm"
              >
                info@charlielingan.com
              </a>
              <p className="mt-3 text-xs text-[#6b6772]">
                Titular responsable: <strong>{OWNER_NAME}</strong> ({OWNER_ADDRESS})
              </p>
            </div>

            {/* Institutional Links Card */}
            <div className="rounded-3xl border border-[#eadfd6] bg-white p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#2b2a33]">
                Recursos y Transparencia
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/herramientas/calculadora-descanso-prenatal/"
                    className="font-medium text-[#b8646a] hover:underline"
                  >
                    Calculadora de descanso prenatal y postnatal →
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sobre-nosotros/"
                    className="font-medium text-[#2b2a33] hover:text-[#b8646a] hover:underline"
                  >
                    Sobre Nosotros y Metodología Editorial →
                  </Link>
                </li>
                <li>
                  <Link
                    href="/aviso-de-afiliados/"
                    className="font-medium text-[#2b2a33] hover:text-[#b8646a] hover:underline"
                  >
                    Aviso de Afiliados de Amazon →
                  </Link>
                </li>
                <li>
                  <Link
                    href="/aviso-legal/"
                    className="font-medium text-[#2b2a33] hover:text-[#b8646a] hover:underline"
                  >
                    Aviso Legal y Política de Privacidad →
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
