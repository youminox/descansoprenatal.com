import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import PillowFinderQuiz from "@/components/tools/PillowFinderQuiz";
import YmylNotice from "@/components/YmylNotice";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Test: Encuentra tu Almohada de Embarazo Ideal | Descanso Prenatal",
  description:
    "Responde 4 preguntas sobre tu cama, postura y molestias nocturnas para saber si te conviene una almohada prenatal en U, en C o cuña abdominal.",
  alternates: { canonical: `${SITE_URL}/herramientas/encuentra-tu-almohada/` },
};

export default function PillowFinderPage() {
  return (
    <div className="py-10 sm:py-14">
      <div className="wrap max-w-4xl">
        <Breadcrumbs
          items={[
            { label: "Inicio", href: "/" },
            { label: "Herramientas", href: "/herramientas/" },
            { label: "Encuentra tu almohada" },
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2b2a33] mb-3">
          Test rápido: ¿qué almohada para embarazada se adapta mejor a ti?
        </h1>
        <p className="text-base text-[#5a5562] mb-8 leading-relaxed">
          Elige tus preferencias en las 4 preguntas siguientes y obtén una recomendación práctica
          entre almohada en U, en C o cuña compacta.
        </p>

        <PillowFinderQuiz />

        <div className="mt-8">
          <YmylNotice compact />
        </div>
      </div>
    </div>
  );
}
