import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import YmylNotice from "@/components/YmylNotice";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Herramientas Gratuitas de Embarazo y Descanso Prenatal",
  description:
    "Calculadoras interactivas gratuitas: semanas de embarazo y FPP, días de descanso prenatal y postnatal por país, y test para elegir almohada.",
  alternates: { canonical: `${SITE_URL}/herramientas/` },
};

export default function ToolsHubPage() {
  return (
    <div className="py-10 sm:py-14">
      <div className="wrap">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Herramientas" }]} />

        <header className="max-w-3xl mb-10">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#5e7a5a] bg-[#ecf3ea] px-3 py-1 rounded-full mb-3">
            Calculadoras interactivas
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-3">
            Herramientas gratuitas para tu embarazo y descanso prenatal
          </h1>
          <p className="text-base text-[#5a5562] leading-relaxed">
            Utiliza nuestras calculadoras rápidas en español para estimar tu fecha probable de parto,
            proyectar las fechas de tu permiso de maternidad según tu país o descubrir qué formato
            de almohada prenatal se adapta mejor a tu postura.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Link
            href="/herramientas/calculadora-descanso-prenatal/"
            className="dp-card p-6 flex flex-col justify-between no-underline"
          >
            <div>
              <span className="text-3xl">📅</span>
              <h2 className="text-xl font-bold text-[#2b2a33] mt-3 mb-2">
                Calculadora de descanso prenatal y postnatal
              </h2>
              <p className="text-sm text-[#5a5562]">
                Estima fechas de inicio y término del permiso por maternidad con normativa verificada
                de Perú, Chile, Colombia, México, España, Argentina y Ecuador.
              </p>
            </div>
            <span className="mt-5 text-sm font-semibold text-[#b8646a]">Usar calculadora →</span>
          </Link>

          <Link
            href="/herramientas/calculadora-semanas-de-embarazo/"
            className="dp-card p-6 flex flex-col justify-between no-underline"
          >
            <div>
              <span className="text-3xl">🤰</span>
              <h2 className="text-xl font-bold text-[#2b2a33] mt-3 mb-2">
                Calculadora de semanas de embarazo y FPP
              </h2>
              <p className="text-sm text-[#5a5562]">
                Introduce la fecha de tu última regla para conocer tus semanas actuales, trimestre,
                días restantes y fecha probable de parto.
              </p>
            </div>
            <span className="mt-5 text-sm font-semibold text-[#5e7a5a]">Calcular semanas →</span>
          </Link>

          <Link
            href="/herramientas/encuentra-tu-almohada/"
            className="dp-card p-6 flex flex-col justify-between no-underline"
          >
            <div>
              <span className="text-3xl">🛏️</span>
              <h2 className="text-xl font-bold text-[#2b2a33] mt-3 mb-2">
                Test: Encuentra tu almohada prenatal
              </h2>
              <p className="text-sm text-[#5a5562]">
                Cuatro preguntas sobre tu cama, trimestre y molestias nocturnas para saber si te
                conviene formato en U, en C o cuña compacta.
              </p>
            </div>
            <span className="mt-5 text-sm font-semibold text-[#b8646a]">Empezar test →</span>
          </Link>
        </div>

        <YmylNotice />
      </div>
    </div>
  );
}
