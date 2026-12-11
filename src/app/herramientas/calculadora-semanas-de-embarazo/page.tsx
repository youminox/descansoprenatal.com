import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import PregnancyWeeksCalculator from "@/components/tools/PregnancyWeeksCalculator";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import YmylNotice from "@/components/YmylNotice";
import { getContextualRecommendations } from "@/lib/amazon";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Calculadora de Semanas de Embarazo y Fecha Probable de Parto",
  description:
    "Calcula gratis cuántas semanas de embarazo tienes, tu trimestre actual y tu fecha probable de parto (FPP) a partir de tu última regla.",
  alternates: { canonical: `${SITE_URL}/herramientas/calculadora-semanas-de-embarazo/` },
};

export default function PregnancyWeeksPage() {
  return (
    <div className="py-10 sm:py-14">
      <div className="wrap max-w-4xl">
        <Breadcrumbs
          items={[
            { label: "Inicio", href: "/" },
            { label: "Herramientas", href: "/herramientas/" },
            { label: "Calculadora de semanas y FPP" },
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-3">
          Calculadora de semanas de embarazo y fecha probable de parto (FPP)
        </h1>
        <p className="text-base text-[#5a5562] mb-8 leading-relaxed">
          Estima tu edad gestacional exacta y la fecha probable de parto aplicando la regla
          obstétrica estándar de 280 días (40 semanas) desde el primer día de tu última menstruación.
        </p>

        <PregnancyWeeksCalculator />

        <div className="mt-8">
          <YmylNotice />
        </div>

        <AmazonAffiliateBox products={getContextualRecommendations("embarazo")} />
      </div>
    </div>
  );
}
