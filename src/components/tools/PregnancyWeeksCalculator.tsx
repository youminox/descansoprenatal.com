"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

function formatEs(date: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

const MILESTONES = [
  { maxWeek: 13, trimester: "Primer trimestre", tip: "Prioriza controles prenatales tempranos, ácido fólico indicado por tu médico y descanso ante la fatiga." },
  { maxWeek: 27, trimester: "Segundo trimestre", tip: "Etapa ideal para incorporar almohada ergonómica lateral en C o U y revisar los requisitos de descanso prenatal en tu país." },
  { maxWeek: 42, trimester: "Tercer trimestre", tip: "Prepara el bolso maternal, duerme preferentemente del lado izquierdo y confirma fechas con tu obstetra." },
];

export default function PregnancyWeeksCalculator() {
  const defaultFur = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 140); // ~20 weeks default example
    return d.toISOString().slice(0, 10);
  }, []);

  const [fur, setFur] = useState(defaultFur);

  const calc = useMemo(() => {
    if (!fur) return null;
    const start = new Date(`${fur}T12:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const fpp = new Date(start.getTime() + 280 * 24 * 60 * 60 * 1000);
    const clampedDays = Math.max(0, Math.min(294, diffDays));
    const weeks = Math.floor(clampedDays / 7);
    const extraDays = clampedDays % 7;
    const remainingDays = Math.max(0, 280 - diffDays);
    const progress = Math.max(0, Math.min(100, Math.round((diffDays / 280) * 100)));
    const stage = MILESTONES.find((m) => weeks <= m.maxWeek) || MILESTONES[2];

    return {
      weeks,
      extraDays,
      fpp,
      remainingDays,
      progress,
      stage,
      outOfRange: diffDays < 0 || diffDays > 294,
    };
  }, [fur]);

  return (
    <div className="rounded-3xl border border-[#eadfd6] bg-white p-6 sm:p-8 shadow-sm">
      <div className="max-w-md mb-6">
        <label htmlFor="fur-input" className="block text-sm font-bold text-[#2b2a33] mb-2">
          Fecha de tu última regla (FUR)
        </label>
        <input
          id="fur-input"
          type="date"
          value={fur}
          onChange={(e) => setFur(e.target.value)}
          className="w-full rounded-2xl border border-[#eadfd6] bg-[#fbf5ee] px-4 py-3 text-base text-[#2b2a33] focus:outline-none focus:border-[#b8646a]"
        />
        <p className="text-xs text-[#6b6772] mt-1.5">
          Cálculo basado en la regla obstétrica estándar de Naegele (+280 días desde la FUR).
        </p>
      </div>

      {calc && (
        <div className="space-y-6">
          {calc.outOfRange && (
            <div className="rounded-2xl bg-[#f7e6e4] border border-[#d98c8c] p-4 text-xs sm:text-sm text-[#8d4349]">
              La fecha ingresada está fuera del rango habitual de 0 a 42 semanas. Ajusta la fecha de
              última regla para obtener una estimación actual.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#f7e6e4]/65 border border-[#eadfd6] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#b8646a] m-0">
                Gestación estimada
              </p>
              <p className="text-3xl font-extrabold text-[#2b2a33] mt-1 mb-0" style={{ fontFamily: "var(--display)" }}>
                {calc.weeks} sem + {calc.extraDays} d
              </p>
              <p className="text-xs text-[#5a5562] mt-1 m-0">{calc.stage.trimester}</p>
            </div>

            <div className="rounded-2xl bg-[#ecf3ea]/75 border border-[#eadfd6] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5e7a5a] m-0">
                Fecha probable de parto
              </p>
              <p className="text-xl font-extrabold text-[#2b2a33] mt-2 mb-0" style={{ fontFamily: "var(--display)" }}>
                {formatEs(calc.fpp)}
              </p>
              <p className="text-xs text-[#5a5562] mt-1 m-0">Estimación a las 40 semanas</p>
            </div>

            <div className="rounded-2xl bg-[#fbf5ee] border border-[#eadfd6] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b6772] m-0">
                Días restantes aprox.
              </p>
              <p className="text-3xl font-extrabold text-[#2b2a33] mt-1 mb-0" style={{ fontFamily: "var(--display)" }}>
                {calc.remainingDays} días
              </p>
              <p className="text-xs text-[#5a5562] mt-1 m-0">Avance: {calc.progress}%</p>
            </div>
          </div>

          <div>
            <div className="h-3 w-full rounded-full bg-[#f4ebe0] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#d98c8c] to-[#8fa98b] transition-all duration-300"
                style={{ width: `${calc.progress}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#fbf5ee] border border-[#eadfd6] p-5">
            <h2 className="text-base font-bold text-[#2b2a33] mb-1.5">
              Recomendación para tu etapa ({calc.stage.trimester})
            </h2>
            <p className="text-sm text-[#524e5b] mb-4">{calc.stage.tip}</p>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/herramientas/calculadora-descanso-prenatal/" className="btn-primary text-xs">
                Calcular mi descanso prenatal con esta FPP →
              </Link>
              <Link href="/category/embarazo/" className="btn-secondary text-xs">
                Ver guías de embarazo
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
