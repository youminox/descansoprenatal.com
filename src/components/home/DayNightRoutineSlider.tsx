"use client";

import { useState } from "react";

export default function DayNightRoutineSlider() {
  const [split, setSplit] = useState(50);

  return (
    <section aria-label="Rutina de día y de noche en el embarazo" className="py-16 bg-white border-y border-[#eadfd6]">
      <div className="wrap">
        <div className="max-w-2xl mb-8">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-3 py-1 rounded-full mb-2">
            Equilibrio de 24 horas
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2b2a33] mb-2">
            Compara tus cuidados de día y de noche
          </h2>
          <p className="text-sm text-[#6b6772] m-0">
            Desliza el control para alternar entre hábitos diurnos (circulación, postura laboral y
            pausas) y rutina nocturna (descarga pélvica e higiene del sueño).
          </p>
        </div>

        <div className="relative rounded-3xl overflow-hidden border border-[#eadfd6] min-h-[260px] sm:min-h-[280px] select-none">
          {/* Night side (background) */}
          <div className="p-6 sm:p-10 bg-gradient-to-br from-[#2b2a33] to-[#3f313b] text-white h-full min-h-[260px] sm:min-h-[280px] flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#f2b8b5]">
              🌙 Rutina nocturna (Descanso profundo)
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-2 mb-3">
              Postura lateral, frescor y descarga lumbar
            </h3>
            <ul className="space-y-1.5 text-sm text-[#e4dce6] max-w-lg">
              <li>• Dormir sobre el lado izquierdo con soporte entre rodillas y bajo el abdomen.</li>
              <li>• Cenar 2 horas antes de acostarte para prevenir reflujo nocturno.</li>
              <li>• Habitación ventilada a 18–20 °C y luz cálida tenue antes de dormir.</li>
            </ul>
          </div>

          {/* Day side (clipped overlay) */}
          <div
            className="absolute inset-0 p-6 sm:p-10 bg-gradient-to-br from-[#fbf5ee] to-[#ecf3ea] text-[#2b2a33] flex flex-col justify-center"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[#5e7a5a]">
              ☀️ Rutina diurna (Energía y ergonomía)
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#2b2a33] mt-2 mb-3">
              Pausas activas, hidratación y alivio de piernas
            </h3>
            <ul className="space-y-1.5 text-sm text-[#4a4652] max-w-lg">
              <li>• Levántate 5 minutos cada hora si trabajas sentada; apoya los pies en reposapiés.</li>
              <li>• Concentra la mayor hidratación en la mañana y tarde temprana.</li>
              <li>• Caminatas suaves de 20 minutos o movilidad pélvica en pelota de parto.</li>
            </ul>
          </div>

          {/* Vertical divider */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-0.5 bg-[#d98c8c] pointer-events-none"
            style={{ left: `${split}%` }}
          />
        </div>

        <div className="mt-4 flex items-center gap-4">
          <span className="text-xs font-semibold text-[#5e7a5a]">☀️ Día</span>
          <input
            type="range"
            min={10}
            max={90}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label="Deslizador entre rutina diurna y nocturna"
            className="flex-1 accent-[#b8646a] cursor-pointer"
          />
          <span className="text-xs font-semibold text-[#2b2a33]">🌙 Noche</span>
        </div>
      </div>
    </section>
  );
}
