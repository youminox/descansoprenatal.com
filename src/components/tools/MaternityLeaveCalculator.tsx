"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import licenciasData from "../../../data/licencias.json";

interface LicenciaRule {
  code: string;
  name: string;
  flag: string;
  law: string;
  totalDays: number;
  prenatalDays: number;
  postnatalDays: number;
  postnatalParentalFullDays?: number;
  postnatalParentalPartDays?: number;
  multipleBirthExtraDays: number;
  deferrablePrenatal: boolean;
  notes: string;
  sourceTitle: string;
  sourceUrl: string;
  verifiedAt: string;
}

const RULES = licenciasData as LicenciaRule[];

function addDays(base: Date, days: number): Date {
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
}

function formatEs(d: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export default function MaternityLeaveCalculator() {
  const defaultFpp = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  }, []);

  const [countryCode, setCountryCode] = useState("PE");
  const [fppStr, setFppStr] = useState(defaultFpp);
  const [multipleBirth, setMultipleBirth] = useState(false);

  const rule = RULES.find((r) => r.code === countryCode) || RULES[0];

  const calc = useMemo(() => {
    if (!fppStr) return null;
    const fpp = new Date(`${fppStr}T12:00:00`);
    if (Number.isNaN(fpp.getTime())) return null;

    const extra = multipleBirth ? rule.multipleBirthExtraDays : 0;
    const startPrenatal = addDays(fpp, -rule.prenatalDays);
    const endPostnatal = addDays(fpp, rule.postnatalDays + extra);
    const totalDays = rule.totalDays + extra;
    const endWithChileParental = rule.postnatalParentalFullDays
      ? addDays(endPostnatal, rule.postnatalParentalFullDays)
      : null;

    return {
      fpp,
      startPrenatal,
      endPostnatal,
      totalDays,
      extra,
      endWithChileParental,
    };
  }, [fppStr, rule, multipleBirth]);

  return (
    <div className="rounded-3xl border border-[#eadfd6] bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="country-select" className="block text-sm font-bold text-[#2b2a33] mb-2">
            País de cotización / trabajo
          </label>
          <select
            id="country-select"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="w-full rounded-2xl border border-[#eadfd6] bg-[#fbf5ee] px-4 py-3 text-base text-[#2b2a33] focus:outline-none focus:border-[#b8646a]"
          >
            {RULES.map((r) => (
              <option key={r.code} value={r.code}>
                {r.flag} {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fpp-input" className="block text-sm font-bold text-[#2b2a33] mb-2">
            Fecha probable de parto (FPP)
          </label>
          <input
            id="fpp-input"
            type="date"
            value={fppStr}
            onChange={(e) => setFppStr(e.target.value)}
            className="w-full rounded-2xl border border-[#eadfd6] bg-[#fbf5ee] px-4 py-3 text-base text-[#2b2a33] focus:outline-none focus:border-[#b8646a]"
          />
        </div>
      </div>

      {rule.multipleBirthExtraDays > 0 && (
        <label className="inline-flex items-center gap-2.5 text-sm text-[#2b2a33] cursor-pointer">
          <input
            type="checkbox"
            checked={multipleBirth}
            onChange={(e) => setMultipleBirth(e.target.checked)}
            className="w-4 h-4 accent-[#b8646a]"
          />
          <span>
            Embarazo múltiple (+{rule.multipleBirthExtraDays} días adicionales en {rule.name})
          </span>
        </label>
      )}

      {calc && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#f7e6e4]/70 border border-[#eadfd6] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#b8646a] m-0">
                Inicio orientativo prenatal
              </p>
              <p className="text-lg sm:text-xl font-extrabold text-[#2b2a33] mt-1.5 mb-1" style={{ fontFamily: "var(--display)" }}>
                {formatEs(calc.startPrenatal)}
              </p>
              <p className="text-xs text-[#5a5562] m-0">
                {rule.prenatalDays > 0
                  ? `${rule.prenatalDays} días antes de la FPP`
                  : "Inicia el día del parto (anticipable hasta 4 sem.)"}
              </p>
            </div>

            <div className="rounded-2xl bg-[#ecf3ea]/75 border border-[#eadfd6] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5e7a5a] m-0">
                Fin orientativo postnatal
              </p>
              <p className="text-lg sm:text-xl font-extrabold text-[#2b2a33] mt-1.5 mb-1" style={{ fontFamily: "var(--display)" }}>
                {formatEs(calc.endPostnatal)}
              </p>
              <p className="text-xs text-[#5a5562] m-0">
                {rule.postnatalDays + calc.extra} días después del parto
              </p>
            </div>

            <div className="rounded-2xl bg-[#fbf5ee] border border-[#eadfd6] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b6772] m-0">
                Duración total estimada
              </p>
              <p className="text-3xl font-extrabold text-[#2b2a33] mt-1 mb-0" style={{ fontFamily: "var(--display)" }}>
                {calc.totalDays} días
              </p>
              <p className="text-xs text-[#5a5562] mt-1 m-0">
                {Math.round(calc.totalDays / 7)} semanas calendario
              </p>
            </div>
          </div>

          {calc.endWithChileParental && (
            <div className="rounded-2xl bg-[#ecf3ea] border border-[#8fa98b]/40 p-4 text-sm text-[#2b2a33]">
              <strong>En Chile (Postnatal Parental a jornada completa):</strong> sumando las 12
              semanas (84 días) de permiso postnatal parental, el reintegro orientativo sería el{" "}
              <strong>{formatEs(calc.endWithChileParental)}</strong>.
            </div>
          )}

          <div className="rounded-2xl bg-[#fbf5ee] border border-[#eadfd6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b8646a] m-0">
              Marco legal verificado · {rule.flag} {rule.name}
            </p>
            <p className="text-sm font-semibold text-[#2b2a33] m-0">{rule.law}</p>
            <p className="text-sm text-[#524e5b] leading-relaxed m-0">{rule.notes}</p>
            <p className="text-xs text-[#6b6772] pt-2 m-0">
              Fuente oficial:{" "}
              <a
                href={rule.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#b8646a] underline"
              >
                {rule.sourceTitle}
              </a>{" "}
              (verificado el {rule.verifiedAt}).
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/category/descanso-prenatal/" className="btn-primary text-xs">
              Ver guías de descanso prenatal por país →
            </Link>
            <Link href="/herramientas/calculadora-semanas-de-embarazo/" className="btn-secondary text-xs">
              ¿No sabes tu FPP? Calcúlala aquí
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
