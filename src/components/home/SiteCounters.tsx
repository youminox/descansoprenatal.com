"use client";

import { useEffect, useRef, useState } from "react";

interface CounterItem {
  label: string;
  value: number;
  suffix?: string;
  detail: string;
}

export default function SiteCounters({ items }: { items: CounterItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState<number[]>(items.map((i) => i.value));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const duration = 900;
    const t0 = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(items.map((item) => Math.max(1, Math.round(item.value * eased))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [started, items]);

  return (
    <section
      ref={ref}
      aria-label="Cifras de Descanso Prenatal"
      className="py-12 bg-gradient-to-r from-[#f7e6e4] via-[#fbf5ee] to-[#ecf3ea] border-y border-[#eadfd6]"
    >
      <div className="wrap grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {items.map((item, idx) => (
          <div key={item.label} className="rounded-2xl bg-white/85 border border-[#eadfd6] p-5 text-center">
            <p
              className="text-3xl sm:text-4xl font-extrabold text-[#b8646a] m-0"
              style={{ fontFamily: "var(--display)" }}
            >
              {shown[idx]}
              {item.suffix || ""}
            </p>
            <p className="text-sm font-bold text-[#2b2a33] mt-1 mb-0.5">{item.label}</p>
            <p className="text-xs text-[#6b6772] m-0">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
