"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import type { ArticleComparison, TransactionalProduct } from "@/lib/content";

export default function AmazonComparison({
  comparison,
  products,
}: {
  comparison?: ArticleComparison;
  products?: TransactionalProduct[];
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if ((!comparison || comparison.rows.length === 0) && (!products || products.length === 0)) {
    return null;
  }

  return (
    <div className="my-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f4ebe0] px-4 py-3 border border-[#eadfd6]">
        <p className="text-xs sm:text-sm text-[#2b2a33] font-medium m-0">
          Tienda activa para consultar disponibilidad y envíos:
        </p>
        <div className="inline-flex items-center rounded-full bg-white border border-[#eadfd6] p-1">
          <button
            type="button"
            onClick={() => setRegion("ES")}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
              region === "ES" ? "bg-[#2b2a33] text-white" : "text-[#6b6772]"
            }`}
          >
            🇪🇸 Amazon.es
          </button>
          <button
            type="button"
            onClick={() => setRegion("US")}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
              region === "US" ? "bg-[#2b2a33] text-white" : "text-[#6b6772]"
            }`}
          >
            🌎 Amazon.com
          </button>
        </div>
      </div>

      {comparison && comparison.columns.length > 0 && comparison.rows.length > 0 && (
        <section aria-label="Tabla comparativa rápida" className="rounded-3xl border border-[#eadfd6] bg-white p-5 sm:p-6">
          <h2 id="tabla-comparativa" className="text-xl sm:text-2xl font-bold text-[#2b2a33] mb-4">
            Tabla comparativa rápida
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#fbf5ee] border-b border-[#eadfd6]">
                  {comparison.columns.map((col, i) => (
                    <th key={i} className="py-3 px-3.5 font-semibold text-[#2b2a33]">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4ebe0]">
                {comparison.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#fbf5ee]/60">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-3 px-3.5 ${cIdx === 0 ? "font-semibold text-[#2b2a33]" : "text-[#4c4854]"}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {products && products.length > 0 && (
        <section aria-label="Análisis detallado de productos" className="space-y-5">
          <h2 id="analisis-modelos" className="text-2xl font-bold text-[#2b2a33]">
            Análisis detallado de los modelos seleccionados
          </h2>
          {products.map((prod, idx) => {
            const url = buildAmazonSearchUrl(prod.amazonQueryES, prod.amazonQueryUS, region);
            return (
              <article
                key={`${prod.name}-${idx}`}
                className="rounded-3xl border border-[#eadfd6] bg-white p-5 sm:p-6 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                  <div>
                    <span className="inline-block text-xs font-semibold text-[#b8646a] bg-[#f7e6e4] px-2.5 py-0.5 rounded-full mb-2">
                      Opción #{idx + 1} · {prod.brand}
                    </span>
                    <h3 className="text-xl font-bold text-[#2b2a33] m-0">{prod.name}</h3>
                    <p className="text-sm text-[#5e7a5a] font-medium mt-1">
                      Ideal para: {prod.bestFor}
                    </p>
                  </div>

                  <a
                    href={url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="btn-primary text-xs sm:text-sm shrink-0"
                  >
                    Ver en Amazon ({region === "ES" ? "ES" : "US/Latam"}) →
                  </a>
                </div>

                {prod.keySpecs.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6b6772] mb-2">
                      Características clave
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-[#2b2a33]">
                      {prod.keySpecs.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#b8646a]" aria-hidden="true">•</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#f4ebe0]">
                  <div className="rounded-2xl bg-[#ecf3ea]/70 p-3.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5e7a5a] mb-2">
                      Puntos fuertes
                    </h4>
                    <ul className="space-y-1 text-xs sm:text-sm text-[#2b2a33]">
                      {prod.pros.map((p, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#5e7a5a] font-bold">+</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-[#f7e6e4]/60 p-3.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#b8646a] mb-2">
                      Aspectos a considerar
                    </h4>
                    <ul className="space-y-1 text-xs sm:text-sm text-[#2b2a33]">
                      {prod.cons.map((c, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#b8646a] font-bold">−</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
