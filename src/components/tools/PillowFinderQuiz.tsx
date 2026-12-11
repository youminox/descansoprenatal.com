"use client";

import Link from "next/link";
import { useState } from "react";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { MATERNITY_CATALOG } from "@/lib/amazon";

type BedSize = "single" | "queen" | "king";
type PainFocus = "hip" | "back" | "reflux" | "space";
type HeatPref = "warm" | "cool";
type Stage = "t1" | "t2" | "t3";

export default function PillowFinderQuiz() {
  const [bed, setBed] = useState<BedSize>("queen");
  const [pain, setPain] = useState<PainFocus>("hip");
  const [heat, setHeat] = useState<HeatPref>("cool");
  const [stage, setStage] = useState<Stage>("t2");

  // Deterministic ergonomic recommendation
  let recommended: "U" | "C" | "WEDGE" = "C";
  let title = "Almohada Prenatal en Forma de C";
  let reason =
    "Equilibra soporte para cabeza, abdomen y rodillas sin invadir toda la cama compartida. Ideal para dormir sobre el lado izquierdo en el segundo y tercer trimestre.";
  let products = [MATERNITY_CATALOG.PILLOW_C, MATERNITY_CATALOG.PILLOW_U, MATERNITY_CATALOG.PILLOW_WEDGE];

  if (pain === "space" || bed === "single") {
    recommended = "WEDGE";
    title = "Cuña Abdominal Compacta de Viscoelástica";
    reason =
      "Si tu cama es estrecha, pasas calor por la noche o buscas soporte puntual debajo del vientre sin llenar el colchón, una cuña firme ofrece alivio inmediato y fácil transporte.";
    products = [MATERNITY_CATALOG.PILLOW_WEDGE, MATERNITY_CATALOG.PILLOW_C, MATERNITY_CATALOG.PILLOW_U];
  } else if ((pain === "back" || pain === "hip") && (bed === "king" || stage === "t3")) {
    recommended = "U";
    title = "Almohada de Embarazo en Forma de U (Cuerpo Completo)";
    reason =
      "Sostiene simultáneamente espalda y barriga para que puedas girar durante la noche sin reacomodar el cojín, descargando caderas y zona lumbar en el último trimestre.";
    products = [MATERNITY_CATALOG.PILLOW_U, MATERNITY_CATALOG.PILLOW_C, MATERNITY_CATALOG.PILLOW_WEDGE];
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[#eadfd6] bg-white p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm font-bold text-[#2b2a33] mb-2">1. ¿Qué tamaño tiene tu cama?</p>
          <div className="flex flex-wrap gap-2">
            {[
              { v: "single" as const, l: "Individual / estrecha" },
              { v: "queen" as const, l: "Matrimonial / Queen" },
              { v: "king" as const, l: "King / amplia" },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setBed(o.v)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                  bed === o.v
                    ? "bg-[#2b2a33] text-white border-[#2b2a33]"
                    : "bg-[#fbf5ee] text-[#2b2a33] border-[#eadfd6]"
                }`}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-[#2b2a33] mb-2">2. ¿Cuál es tu molestia principal?</p>
          <div className="flex flex-wrap gap-2">
            {[
              { v: "hip" as const, l: "Dolor de caderas" },
              { v: "back" as const, l: "Lumbalgia / giros" },
              { v: "reflux" as const, l: "Acidez / reflujo" },
              { v: "space" as const, l: "Poco espacio / viaje" },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setPain(o.v)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                  pain === o.v
                    ? "bg-[#2b2a33] text-white border-[#2b2a33]"
                    : "bg-[#fbf5ee] text-[#2b2a33] border-[#eadfd6]"
                }`}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-[#2b2a33] mb-2">3. ¿Sueles sentir calor al dormir?</p>
          <div className="flex flex-wrap gap-2">
            {[
              { v: "cool" as const, l: "Sí, necesito funda fresca" },
              { v: "warm" as const, l: "No, prefiero tacto mullido" },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setHeat(o.v)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                  heat === o.v
                    ? "bg-[#2b2a33] text-white border-[#2b2a33]"
                    : "bg-[#fbf5ee] text-[#2b2a33] border-[#eadfd6]"
                }`}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-[#2b2a33] mb-2">4. ¿En qué trimestre estás?</p>
          <div className="flex flex-wrap gap-2">
            {[
              { v: "t1" as const, l: "1.er trimestre" },
              { v: "t2" as const, l: "2.º trimestre" },
              { v: "t3" as const, l: "3.er trimestre" },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setStage(o.v)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                  stage === o.v
                    ? "bg-[#2b2a33] text-white border-[#2b2a33]"
                    : "bg-[#fbf5ee] text-[#2b2a33] border-[#eadfd6]"
                }`}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#8fa98b]/40 bg-[#ecf3ea]/70 p-6 sm:p-8">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#5e7a5a] bg-white px-3 py-1 rounded-full mb-3">
          Resultado recomendado · Formato {recommended}
        </span>
        <h2 className="text-2xl font-extrabold text-[#2b2a33] mb-2">{title}</h2>
        <p className="text-sm sm:text-base text-[#3d3a45] leading-relaxed mb-3">{reason}</p>
        <p className="text-xs sm:text-sm text-[#5e7a5a] font-medium mb-5">
          Consejo de tejido:{" "}
          {heat === "cool"
            ? "Prioriza funda desenfundable de algodón 100% o bambú transpirable para evitar sudoración nocturna."
            : "Una funda de terciopelo suave o jersey de algodón ofrece confort térmico agradable."}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/category/tipos-de-almohadas/" className="btn-primary text-xs">
            Ver guías de tipos de almohadas →
          </Link>
          <Link href="/category/resenas/" className="btn-secondary text-xs">
            Ver comparativas de compra
          </Link>
        </div>
      </div>

      <AmazonAffiliateBox
        products={products}
        heading="Opciones acordes con tu resultado en Amazon"
        subtitle="Ordenadas poniendo primero el formato recomendado para tus respuestas."
      />
    </div>
  );
}
