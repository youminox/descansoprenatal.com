"use client";

import Link from "next/link";
import { useState } from "react";
import { PRIMARY_NAV_ITEMS, SITE_NAME } from "@/lib/site";
import { openChat } from "@/lib/chat-constants";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#fbf5ee]/92 backdrop-blur-md border-b border-[#eadfd6]">
      <div className="wrap h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#2b2a33] no-underline font-bold tracking-tight"
          style={{ fontFamily: "var(--display)" }}
        >
          <span className="w-9 h-9 rounded-xl bg-[#2b2a33] flex items-center justify-center shrink-0 shadow-sm">
            <svg width="22" height="22" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path
                d="M40.5 17.5C32.2 19.2 26 26.6 26 35.4C26 43.2 31.1 49.8 38.2 52C36.3 52.6 34.2 53 32 53C20.4 53 11 43.6 11 32C11 20.4 20.4 11 32 11C35.2 11 38.2 11.7 40.9 13C40.7 14.5 40.6 16 40.5 17.5Z"
                fill="#d98c8c"
              />
              <circle cx="44" cy="24" r="3.5" fill="#fbf5ee" />
              <circle cx="49" cy="35" r="2.2" fill="#8fa98b" />
            </svg>
          </span>
          <span className="text-lg leading-none">
            {SITE_NAME}
            <span className="block text-[10px] font-medium tracking-wider uppercase text-[#6b6772] mt-0.5">
              Embarazo · Sueño · Derechos
            </span>
          </span>
        </Link>

        {/* SSR Crawlable Navigation */}
        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1">
          {PRIMARY_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3.5 py-2 rounded-full text-sm font-medium text-[#2b2a33] hover:bg-[#f7e6e4] hover:text-[#b8646a] transition-colors no-underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openChat()}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#2b2a33] text-[#fbf5ee] hover:bg-[#b8646a] transition-colors cursor-pointer"
          >
            <span aria-hidden="true">✨</span>
            <span>Asistente IA</span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden w-10 h-10 rounded-xl border border-[#eadfd6] bg-white flex items-center justify-center text-[#2b2a33] cursor-pointer"
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-[#eadfd6] bg-[#fbf5ee]">
          <nav aria-label="Navegación móvil" className="wrap py-4 flex flex-col gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-[#2b2a33] hover:bg-[#f7e6e4] no-underline"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openChat();
              }}
              className="mt-2 btn-primary w-full text-sm"
            >
              Consultar con la Asistente IA
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
