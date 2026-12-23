import Link from "next/link";
import { CATEGORIES, LEGAL_LINKS, OWNER_ADDRESS, OWNER_EMAIL, OWNER_NAME, SITE_NAME } from "@/lib/site";

export default function Footer() {
  const mainHubs = CATEGORIES.slice(0, 6);
  const moreHubs = CATEGORIES.slice(6);

  return (
    <footer className="bg-[#2b2a33] text-[#f4ebe0] mt-20 border-t border-white/10">
      <div className="wrap py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white no-underline font-bold text-lg"
            style={{ fontFamily: "var(--display)" }}
          >
            <span className="w-8 h-8 rounded-lg bg-[#d98c8c]/20 border border-[#d98c8c]/40 flex items-center justify-center text-[#d98c8c]">
              🌙
            </span>
            <span>{SITE_NAME}</span>
          </Link>
          <p className="mt-4 text-sm text-[#cfc8d2] leading-relaxed">
            Guía editorial independiente en español sobre descanso durante el embarazo, almohadas
            prenatales, licencias de maternidad por país, lactancia y cuidados del recién nacido.
          </p>
          <p className="mt-4 text-xs text-[#aba3b0] leading-relaxed">
            {OWNER_ADDRESS} ·{" "}
            <a href={`mailto:${OWNER_EMAIL}`} className="underline hover:text-[#d98c8c]">
              {OWNER_EMAIL}
            </a>
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#d98c8c] mb-4">
            Guías Principales
          </h3>
          <ul className="space-y-2 text-sm">
            {mainHubs.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/category/${cat.slug}/`}
                  className="text-[#e3dce5] hover:text-[#d98c8c] transition-colors no-underline"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#8fa98b] mb-4">
            Más Temas y Herramientas
          </h3>
          <ul className="space-y-2 text-sm">
            {moreHubs.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/category/${cat.slug}/`}
                  className="text-[#e3dce5] hover:text-[#8fa98b] transition-colors no-underline"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li className="pt-2 border-t border-white/10">
              <Link
                href="/herramientas/calculadora-semanas-de-embarazo/"
                className="text-[#f7e6e4] hover:text-[#d98c8c] no-underline"
              >
                Calculadora de semanas y FPP
              </Link>
            </li>
            <li>
              <Link
                href="/herramientas/calculadora-descanso-prenatal/"
                className="text-[#f7e6e4] hover:text-[#d98c8c] no-underline"
              >
                Calculadora de descanso prenatal
              </Link>
            </li>
            <li>
              <Link
                href="/herramientas/encuentra-tu-almohada/"
                className="text-[#f7e6e4] hover:text-[#d98c8c] no-underline"
              >
                Test: Encuentra tu almohada
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#d98c8c] mb-4">
            Transparencia y Legal
          </h3>
          <ul className="space-y-2 text-sm">
            {LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[#e3dce5] hover:text-[#d98c8c] transition-colors no-underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#1c1b22]">
        <div className="wrap py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-[#aba3b0]">
          <p className="max-w-3xl leading-relaxed">
            <strong>Aviso editorial y de afiliados:</strong> El contenido de {SITE_NAME} es
            estrictamente informativo y orientativo; no sustituye la consulta con un médico
            obstetra, pediatra ni asesoría legal oficial. En calidad de Afiliado de Amazon,
            obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.
          </p>
          <p className="shrink-0">
            © {new Date().getFullYear()} {SITE_NAME}. Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-[#f7e6e4] underline decoration-[#d98c8c]/70 underline-offset-4 transition-colors hover:text-white"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
