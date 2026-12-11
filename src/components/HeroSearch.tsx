"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

interface SearchRow {
  t: string;
  p: string;
  c: string;
  cs: string;
  y: string;
}

function norm(s: string) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function HeroSearch() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadIndex = () => {
    if (loaded) return;
    setLoaded(true);
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: SearchRow[]) => setItems(data))
      .catch(() => {});
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const results = useMemo(() => {
    const q = norm(query).trim();
    if (q.length < 2 || items.length === 0) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { row: SearchRow; score: number }[] = [];
    for (const row of items) {
      const hay = norm(`${row.t} ${row.c}`);
      let matches = 0;
      for (const tk of tokens) {
        if (hay.includes(tk)) matches++;
      }
      if (matches === tokens.length) {
        const titleBoost = norm(row.t).includes(q) ? 5 : 0;
        scored.push({ row, score: matches * 2 + titleBoost });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 8).map((s) => s.row);
  }, [query, items]);

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="flex items-center bg-white rounded-2xl border border-[#eadfd6] shadow-lg shadow-[#2b2a33]/10 px-4 py-2.5 focus-within:border-[#d98c8c]">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#6b6772"
          strokeWidth="2"
          aria-hidden="true"
          className="shrink-0 mr-2.5"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="search"
          value={query}
          onFocus={() => {
            loadIndex();
            setOpen(true);
          }}
          onChange={(e) => {
            loadIndex();
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Buscar: descanso prenatal Perú, almohada en U, semana 28..."
          aria-label="Buscar guías en Descanso Prenatal"
          className="w-full bg-transparent text-sm sm:text-base text-[#2b2a33] placeholder-[#8c8692] focus:outline-none"
        />
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 mt-2 bg-white border border-[#eadfd6] rounded-2xl shadow-2xl overflow-hidden z-30">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-[#6b6772]">
              No encontramos resultados exactos para «{query}». Prueba con palabras más generales.
            </p>
          ) : (
            <ul className="divide-y divide-[#f4ebe0] max-h-80 overflow-y-auto">
              {results.map((r) => (
                <li key={r.p}>
                  <Link
                    href={r.p}
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 hover:bg-[#fbf5ee] transition-colors no-underline"
                  >
                    <span className="block text-sm font-semibold text-[#2b2a33] leading-snug">
                      {r.t}
                    </span>
                    <span className="inline-block mt-1 text-[11px] font-medium text-[#b8646a] bg-[#f7e6e4] px-2 py-0.5 rounded-full">
                      {r.c}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
