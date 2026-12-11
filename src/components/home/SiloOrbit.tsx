"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES } from "@/lib/site";

const ORBIT_SLUGS = [
  "descanso-prenatal",
  "resenas",
  "embarazo",
  "tipos-de-almohadas",
  "consejos",
  "parto",
  "lactancia",
  "bebe",
];

export default function SiloOrbit() {
  const hubs = ORBIT_SLUGS.map((s) => CATEGORIES.find((c) => c.slug === s)!).filter(Boolean);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = hubs[selectedIdx] || hubs[0];

  return (
    <section aria-label="Mapa temático de Descanso Prenatal" className="py-16 sm:py-20 bg-[#fbf5ee]">
      <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative w-72 h-72 sm:w-88 sm:h-88 flex items-center justify-center">
            <div className="absolute inset-4 rounded-full border border-dashed border-[#d98c8c]/50" />
            <div className="absolute inset-16 rounded-full border border-[#8fa98b]/40" />

            <div className="relative z-10 w-28 h-28 rounded-full bg-[#2b2a33] text-white flex flex-col items-center justify-center text-center p-3 shadow-xl">
              <span className="text-2xl" aria-hidden="true">
                {current.emoji}
              </span>
              <span className="text-[11px] font-bold mt-1 leading-tight">{current.shortName}</span>
            </div>

            {hubs.map((hub, i) => {
              const angle = (i / hubs.length) * Math.PI * 2 - Math.PI / 2;
              const radius = 43; // percentage
              const left = 50 + Math.cos(angle) * radius;
              const top = 50 + Math.sin(angle) * radius;
              const active = i === selectedIdx;
              return (
                <button
                  key={hub.slug}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  style={{ left: `${left}%`, top: `${top}%` }}
                  aria-label={`Ver categoría ${hub.name}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-lg sm:text-xl border transition-transform cursor-pointer ${
                    active
                      ? "bg-[#b8646a] text-white border-[#b8646a] scale-110 shadow-lg"
                      : "bg-white text-[#2b2a33] border-[#eadfd6] hover:border-[#d98c8c] hover:scale-105 shadow-sm"
                  }`}
                >
                  <span aria-hidden="true">{hub.emoji}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#5e7a5a] bg-[#ecf3ea] px-3 py-1 rounded-full mb-3">
            Navega por etapa o necesidad
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#2b2a33] mb-4">
            Todo el embarazo organizado en silos claros
          </h2>

          <div className="dp-card p-6 sm:p-7">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-11 h-11 rounded-2xl bg-[#f7e6e4] flex items-center justify-center text-2xl">
                {current.emoji}
              </span>
              <h3 className="text-xl font-bold text-[#2b2a33] m-0">{current.name}</h3>
            </div>
            <p className="text-sm sm:text-base text-[#5a5562] leading-relaxed mb-5">
              {current.description}
            </p>
            <Link href={`/category/${current.slug}/`} className="btn-primary text-sm">
              Explorar {current.shortName} →
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {hubs.map((hub, i) => (
              <button
                key={hub.slug}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  i === selectedIdx
                    ? "bg-[#2b2a33] text-white border-[#2b2a33]"
                    : "bg-white text-[#6b6772] border-[#eadfd6] hover:border-[#d98c8c]"
                }`}
              >
                {hub.shortName}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
