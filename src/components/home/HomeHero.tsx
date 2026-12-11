"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import HeroSearch from "@/components/HeroSearch";

export default function HomeHero({
  indexableCount,
  laborCount,
  reviewCount,
}: {
  indexableCount: number;
  laborCount: number;
  reviewCount: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let visible = true;
    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: (Math.random() - 0.5) * 0.00025,
      alpha: 0.25 + Math.random() * 0.45,
      color: Math.random() > 0.5 ? "#d98c8c" : "#8fa98b",
    }));

    const resize = () => {
      const rect = section.getBoundingClientRect();
      canvas.width = Math.max(300, Math.floor(rect.width));
      canvas.height = Math.max(300, Math.floor(rect.height));
    };
    resize();
    window.addEventListener("resize", resize);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    const draw = () => {
      if (visible) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        for (const p of particles) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  const titleWords = [
    "Descanso",
    "prenatal:",
    "duerme",
    "mejor,",
    "conoce",
    "tus",
    "derechos",
    "y",
    "prepárate",
    "para",
    "tu",
    "bebé",
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-gradient-to-br from-[#2b2a33] via-[#3b2f38] to-[#262d29] text-[#fbf5ee]"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#d98c8c]/20 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#8fa98b]/20 blur-3xl pointer-events-none"
      />

      <div className="wrap relative z-10 py-16 sm:py-22 lg:py-26 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-8">
          <div className="inline-flex items-center gap-2 glass-chip px-3.5 py-1.5 text-xs font-medium text-[#f7e6e4] mb-6">
            <span className="w-2 h-2 rounded-full bg-[#8fa98b]" aria-hidden="true" />
            <span>Guía editorial en español · Embarazo, sueño y licencias de maternidad</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-white leading-[1.08] tracking-tight mb-6">
            {titleWords.map((w, i) => (
              <span
                key={`${w}-${i}`}
                className={`dp-word-reveal mr-2.5 ${
                  i === 0 || i === 1 ? "text-[#f2b8b5]" : ""
                }`}
                style={{ animationDelay: `${i * 45}ms` }}
              >
                {w}
              </span>
            ))}
          </h1>

          <p className="text-base sm:text-lg text-[#e5dde6] max-w-2xl leading-relaxed mb-7">
            Compara almohadas ergonómicas para embarazadas, calcula tus días de descanso prenatal y
            postnatal por país y resuelve cada duda de tu gestación con guías claras y sin relleno.
          </p>

          <HeroSearch />

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/herramientas/calculadora-descanso-prenatal/" className="btn-primary text-sm">
              Calcular mi descanso prenatal →
            </Link>
            <Link
              href="/category/resenas/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-colors no-underline"
            >
              Ver comparativas de productos
            </Link>
          </div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3.5">
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-5 dp-float">
            <p className="text-xs uppercase tracking-wider text-[#f2b8b5] font-semibold m-0">
              Biblioteca editorial
            </p>
            <p className="text-3xl font-extrabold text-white mt-1 mb-1" style={{ fontFamily: "var(--display)" }}>
              +{indexableCount}
            </p>
            <p className="text-xs text-[#ddd5df] m-0">
              Guías verificadas sobre descanso, embarazo, lactancia y recién nacido.
            </p>
          </div>

          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
            <p className="text-xs uppercase tracking-wider text-[#b7cfb4] font-semibold m-0">
              Derechos y comparativas
            </p>
            <div className="mt-2 flex items-baseline gap-4">
              <div>
                <span className="text-2xl font-extrabold text-white" style={{ fontFamily: "var(--display)" }}>
                  {laborCount > 0 ? laborCount : 7}
                </span>
                <span className="block text-[11px] text-[#ddd5df]">
                  {laborCount > 0 ? "Guías de licencias" : "Países verificados"}
                </span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div>
                <span className="text-2xl font-extrabold text-white" style={{ fontFamily: "var(--display)" }}>
                  {reviewCount > 0 ? reviewCount : 3}
                </span>
                <span className="block text-[11px] text-[#ddd5df]">
                  {reviewCount > 0 ? "Comparativas" : "Calculadoras"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
