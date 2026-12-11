"use client";

import { useEffect, useRef, useState } from "react";

const NIGHT_STEPS = [
  {
    hour: "21:30",
    title: "Desconexión y descarga pélvica",
    desc: "Cena ligera dos horas antes de acostarte, hidratación moderada y 5 minutos de respiración diafragmática para bajar el ritmo.",
  },
  {
    hour: "22:15",
    title: "Postura lateral izquierda con almohada en C o U",
    desc: "Apoya la rodilla superior sobre la almohada para alinear pelvis y zona lumbar, liberando presión sobre la vena cava inferior.",
  },
  {
    hour: "02:00",
    title: "Giros suaves sin perder soporte abdominal",
    desc: "El soporte envolvente te permite cambiar de lado sin apilar cojines sueltos ni despertarte por completo.",
  },
  {
    hour: "07:00",
    title: "Despertar sin rigidez lumbar ni acidez",
    desc: "Incorporándote siempre de costado con apoyo de brazos para proteger el abdomen y el suelo pélvico.",
  },
];

export default function NightScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctxRevert: (() => void) | null = null;
    let cancelled = false;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapMod, stMod]) => {
        if (cancelled) return;
        const gsap = gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 40%",
            onUpdate: (self) => {
              const idx = Math.min(
                NIGHT_STEPS.length - 1,
                Math.floor(self.progress * NIGHT_STEPS.length)
              );
              setActiveStep(idx);
            },
          });
        }, el);
        ctxRevert = () => ctx.revert();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (ctxRevert) ctxRevert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      aria-label="Historia de una noche de descanso prenatal"
      className="py-16 sm:py-22 bg-[#2b2a33] text-[#fbf5ee] relative overflow-hidden"
    >
      <div className="wrap grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#f2b8b5] bg-white/10 px-3 py-1 rounded-full mb-3">
            Anatomía de un descanso reparador
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
            Así cambia tu noche cuando el soporte acompaña tu cuerpo
          </h2>
          <p className="text-sm sm:text-base text-[#d9d2dc] mb-6">
            Selecciona o recorre cada momento de la noche para ver cómo la ergonomía lateral protege
            tu espalda, caderas y circulación durante el embarazo.
          </p>

          <div className="rounded-3xl bg-[#1c1b22] border border-white/10 p-6 flex items-center justify-center">
            <svg
              viewBox="0 0 360 220"
              className="w-full max-w-sm h-auto"
              role="img"
              aria-label="Ilustración nocturna de descanso lateral con almohada ergonómica prenatal"
            >
              <defs>
                <radialGradient id="dpMoonGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f2b8b5" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#f2b8b5" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Stars & moon */}
              <circle cx="290" cy="48" r="38" fill="url(#dpMoonGlow)" />
              <path
                d="M298 30c-9 2-15 10-15 19 0 9 6 17 15 19-3 1-6 2-9 2-12 0-21-9-21-21s9-21 21-21c3 0 6 1 9 2z"
                fill="#fbf5ee"
              />
              <circle cx="64" cy="40" r="2" fill="#fbf5ee" opacity={activeStep >= 1 ? 1 : 0.4} />
              <circle cx="120" cy="28" r="1.8" fill="#d98c8c" opacity={activeStep >= 2 ? 1 : 0.4} />
              <circle cx="220" cy="36" r="2.2" fill="#8fa98b" opacity={activeStep >= 3 ? 1 : 0.4} />

              {/* Bed base */}
              <rect x="28" y="160" width="304" height="22" rx="10" fill="#3a3745" />
              <rect x="34" y="146" width="292" height="18" rx="8" fill="#f4ebe0" opacity="0.92" />

              {/* C-shaped ergonomic pregnancy pillow */}
              <path
                d="M72 132 C55 110, 74 84, 118 86 C158 88, 224 90, 266 112 C288 124, 286 146, 250 148 L120 148"
                fill="none"
                stroke="#d98c8c"
                strokeWidth="22"
                strokeLinecap="round"
                opacity={activeStep === 0 ? 0.55 : 0.96}
              />
              {/* Soft silhouette resting laterally */}
              <circle cx="96" cy="116" r="15" fill="#fbf5ee" />
              <path
                d="M112 122 C136 106, 174 106, 198 122 C222 136, 248 134, 272 138"
                fill="none"
                stroke="#8fa98b"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Alignment indicator line */}
              <line
                x1="88"
                y1="196"
                x2={120 + activeStep * 58}
                y2="196"
                stroke="#d98c8c"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text x="34" y="200" fill="#cfc8d2" fontSize="11">
                {NIGHT_STEPS[activeStep].hour} h
              </text>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {NIGHT_STEPS.map((step, i) => {
            const isActive = activeStep === i;
            return (
              <button
                key={step.hour}
                type="button"
                onClick={() => setActiveStep(i)}
                className={`w-full text-left rounded-2xl p-5 border transition-all cursor-pointer ${
                  isActive
                    ? "bg-white/12 border-[#d98c8c] shadow-lg"
                    : "bg-white/5 border-white/10 hover:bg-white/8"
                }`}
              >
                <div className="flex items-center gap-3 mb-1.5">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      isActive ? "bg-[#d98c8c] text-[#1c1b22]" : "bg-white/10 text-[#f2b8b5]"
                    }`}
                  >
                    {step.hour}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white m-0">{step.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#ddd5df] m-0 leading-relaxed">{step.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
