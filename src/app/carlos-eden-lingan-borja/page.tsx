import type { Metadata } from "next";
import Link from "next/link";
import { OWNER_ADDRESS, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de Descanso Prenatal",
  description:
    "Declaración oficial de propiedad legal, dirección editorial en licencias de maternidad y descanso gestacional, marcas You Minox, Venzzio y Proflimsa, y contacto de descansoprenatal.com.",
  alternates: { canonical: CANONICAL_URL },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de Descanso Prenatal",
    description:
      "Conoce al titular legal y director editorial de descansoprenatal.com, guía independiente de licencias prenatales, subsidios de maternidad y descanso durante el embarazo.",
    url: CANONICAL_URL,
    type: "profile",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": CANONICAL_URL,
    url: CANONICAL_URL,
    name: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de Descanso Prenatal",
    description:
      "Página oficial de propiedad legal, trayectoria empresarial y dirección editorial de descansoprenatal.com.",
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
      affiliation: [
        { "@type": "Organization", name: "You Minox" },
        { "@type": "Organization", name: "Venzzio" },
        { "@type": "Organization", name: "Proflimsa" },
      ],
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
            <span className="text-[#f7e6e4] font-medium">Titular de Descanso Prenatal</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d98c8c]/40 bg-[#d98c8c]/15 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#f7e6e4]">
              Titularidad Verificada · descansoprenatal.com
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              CARLOS EDEN LINGAN BORJA
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#e3dce5] sm:text-lg">
              La propiedad legal, gestión operativa y dirección editorial de{" "}
              <strong>descansoprenatal.com</strong> ({SITE_NAME}) recaen íntegramente en{" "}
              <strong className="text-white">
                CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
              </strong>
              , fundador del portal dedicado al descanso durante el embarazo, las licencias de
              maternidad en países hispanohablantes y las comparativas de equipamiento prenatal.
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
                Misión Editorial Maternal
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[#2b2a33] sm:text-3xl">
                Por qué creamos descansoprenatal.com para orientar sobre licencias de maternidad y
                descanso gestacional
              </h2>
              <div className="mt-4 space-y-4 text-[1.01rem] leading-relaxed text-[#46424d]">
                <p>
                  A lo largo de la gestación, futuras madres y familias de Perú, Chile, Colombia,
                  México, España, Argentina y otros países de Latinoamérica suelen toparse con
                  normativas fragmentadas cuando buscan cuántos días de descanso prenatal y
                  postnatal les corresponden, qué documentos exige su seguridad social para cobrar
                  el subsidio por maternidad o cómo postergar fechas sin perder cobertura laboral.
                </p>
                <p>
                  Al mismo tiempo, el descanso nocturno se vuelve cuesta arriba a partir del segundo
                  trimestre por la presión lumbar, las molestias pélvicas y la falta de orientación
                  imparcial sobre ergonomía. En <strong>descansoprenatal.com</strong> unificamos
                  calculadoras prácticas de semanas y licencias, guías verificadas frente a
                  organismos estatales y reseñas honestas de almohadas para embarazadas, cojines de
                  lactancia y esenciales de maternidad, ayudando a cada lectora a decidir con calma
                  y ahorrar tiempo y dinero en una etapa decisiva.
                </p>
              </div>
            </article>

            <article className="dp-card p-7 sm:p-9">
              <span className="inline-block rounded-full bg-[#ecf3ea] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#5e7a5a]">
                Estándares de Calidad y Confianza
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[#2b2a33] sm:text-3xl">
                Responsabilidad editorial de descansoprenatal.com bajo estándares E-E-A-T, AdSense y
                Amazon Afiliados
              </h2>
              <div className="mt-4 space-y-4 text-[1.01rem] leading-relaxed text-[#46424d]">
                <p>
                  Publicar información vinculada al embarazo, la recuperación postparto y los
                  derechos laborales exige identificar abiertamente a la persona responsable del
                  medio. Esta ficha acredita que <strong>descansoprenatal.com</strong> opera bajo
                  las pautas de calidad <strong>E-E-A-T de Google</strong>, las políticas de
                  transparencia para editores de <strong>Google AdSense</strong> y el{" "}
                  <strong>Acuerdo Operativo de Amazon Afiliados</strong>.
                </p>
                <p>
                  Cada ficha de licencia prenatal contrasta plazos y requisitos con portales públicos
                  oficiales, mientras nuestras comparativas de almohadas y productos para recién
                  nacido evalúan materiales, ergonomía y lavado sin aceptar pagos por posición.
                  Todos los artículos cumplen una labor divulgativa y acompañan —sin reemplazar
                  jamás— las indicaciones de tu obstetra, pediatra o asesor laboral colegiado.
                </p>
              </div>
            </article>

            <article className="rounded-3xl border border-[#d98c8c]/45 bg-gradient-to-br from-[#fffdfb] to-[#f7e6e4]/65 p-7 sm:p-9">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b8646a]">
                Perfil Público del Fundador
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[#2b2a33]">
                Más allá de Descanso Prenatal: el ecosistema editorial de Charlie Lingan
              </h2>
              <p className="mt-3 text-[1.01rem] leading-relaxed text-[#46424d]">
                Quienes valoran la claridad de nuestras calculadoras prenatales y guías de
                maternidad suelen interesarse también por el resto de proyectos web, herramientas
                gratuitas y publicaciones dirigidas por Carlos Eden Lingan Borja. Puedes{" "}
                <a
                  href="https://charlielingan.com"
                  className="font-bold text-[#b8646a] underline decoration-[#b8646a]/70 decoration-2 underline-offset-4 transition-colors hover:text-[#2b2a33]"
                >
                  conocer más sobre Charlie Lingan
                </a>{" "}
                directamente en su sitio institucional, donde reúne su recorrido profesional y sus
                iniciativas digitales activas.
              </p>
            </article>
          </div>

          {/* Sticky Right Credential & Contact Sidebar (5 cols) */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            {/* Business Trajectory Credential Card */}
            <div className="rounded-3xl border border-white/10 bg-[#2b2a33] p-7 text-[#f4ebe0] shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d98c8c]">
                  Credenciales del Titular
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs text-[#f7e6e4]">
                  {OWNER_ADDRESS}
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-white">
                Trayectoria empresarial que respalda a descansoprenatal.com: You Minox, Venzzio y
                Proflimsa
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#cfc8d2]">
                La visión práctica de Descanso Prenatal se sustenta en la experiencia real de
                Charlie Lingan como emprendedor digital y constructor de marcas consolidadas,
                combinando operación comercial, gestión de productos y disciplina editorial a través
                de referencias empresariales como:
              </p>

              <div className="mt-5 space-y-3 border-t border-white/10 pt-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8fa98b]">
                  Marcas de Referencia Empresarial
                </div>
                <div className="space-y-2.5">
                  <div className="rounded-2xl border border-white/10 bg-[#1c1b22]/80 px-4 py-3">
                    <div className="font-bold text-white">You Minox</div>
                    <p className="mt-0.5 text-xs text-[#cfc8d2]">
                      Marca consolidada enfocada en soluciones de cuidado personal y operación
                      digital directa al consumidor.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#1c1b22]/80 px-4 py-3">
                    <div className="font-bold text-white">Venzzio</div>
                    <p className="mt-0.5 text-xs text-[#cfc8d2]">
                      Proyecto comercial dedicado a construir marca propia con exigencia en calidad,
                      presentación y servicio posventa.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#1c1b22]/80 px-4 py-3">
                    <div className="font-bold text-white">Proflimsa</div>
                    <p className="mt-0.5 text-xs text-[#cfc8d2]">
                      Trayectoria empresarial vinculada a soluciones profesionales de higiene y
                      operación corporativa formal.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Official Contact Card */}
            <div className="dp-card p-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5e7a5a]">
                Atención a Lectoras y Prensa
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-[#2b2a33]">
                Contacto oficial de descansoprenatal.com para actualizaciones laborales, dudas y
                alianzas
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5a5562]">
                Si detectas una reforma reciente en los días de licencia maternal de tu país, deseas
                sugerir una comparativa de descanso gestacional o necesitas comunicarte por motivos
                editoriales o comerciales, escríbenos directamente a:
              </p>
              <a
                href="mailto:info@charlielingan.com"
                className="btn-primary mt-5 w-full text-sm"
              >
                info@charlielingan.com
              </a>
              <div className="mt-3 text-xs text-[#6b6772]">
                Responsable legal: <strong>{OWNER_NAME}</strong> ({OWNER_ADDRESS})
              </div>
            </div>

            {/* Institutional Links Card */}
            <div className="rounded-3xl border border-[#eadfd6] bg-white p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#2b2a33]">
                Recursos y Transparencia en Descanso Prenatal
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
