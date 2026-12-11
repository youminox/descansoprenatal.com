import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import MaternityLeaveCalculator from "@/components/tools/MaternityLeaveCalculator";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import YmylNotice from "@/components/YmylNotice";
import { getContextualRecommendations } from "@/lib/amazon";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Calculadora de Descanso Prenatal y Postnatal por País",
  description:
    "Calcula de forma orientativa cuándo empieza y termina tu descanso prenatal y postnatal en Perú, Chile, Colombia, México, España, Argentina y Ecuador.",
  alternates: { canonical: `${SITE_URL}/herramientas/calculadora-descanso-prenatal/` },
};

export default function MaternityLeavePage() {
  return (
    <div className="py-10 sm:py-14">
      <div className="wrap max-w-4xl">
        <Breadcrumbs
          items={[
            { label: "Inicio", href: "/" },
            { label: "Herramientas", href: "/herramientas/" },
            { label: "Calculadora de descanso prenatal" },
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-3">
          Calculadora orientativa de descanso prenatal y postnatal por país
        </h1>
        <p className="text-base text-[#5a5562] mb-8 leading-relaxed">
          Selecciona tu país y tu fecha probable de parto (FPP) para estimar el inicio del descanso
          prenatal y el término del permiso postnatal según los plazos legales oficiales vigentes.
        </p>

        <MaternityLeaveCalculator />

        <div className="mt-8">
          <YmylNotice />
        </div>

        <AmazonAffiliateBox products={getContextualRecommendations("descanso-prenatal")} />
      </div>
    </div>
  );
}
