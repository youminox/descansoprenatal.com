"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  pickPrimaryLiveItem,
  type AmazonBundleResponse,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleComparison, TransactionalProduct } from "@/lib/content";

interface ResolvedComparisonItem {
  primary: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
}

export default function AmazonComparison({
  comparison,
  products,
}: {
  comparison?: ArticleComparison;
  products?: TransactionalProduct[];
}) {
  const safeProducts = useMemo(() => products || [], [products]);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [variationsByIdx, setVariationsByIdx] = useState<
    Record<number, { dimensions: string[]; variations: AmazonLiveVariation[] }>
  >({});
  const [selectedVariationByIdx, setSelectedVariationByIdx] = useState<
    Record<number, string>
  >({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const queryKey = useMemo(
    () => safeProducts.map((p) => p.amazonQueryES).slice(0, 6).join("|"),
    [safeProducts]
  );

  // Fetch live ES bundle for up to 6 search queries
  useEffect(() => {
    if (region !== "ES" || safeProducts.length === 0) return;

    let cancelled = false;
    const searchQueries = safeProducts
      .map((p) => p.amazonQueryES)
      .filter(Boolean)
      .slice(0, 6);

    fetchAmazonBundle({ searchQueries }).then((res) => {
      if (!cancelled) setBundle(res);
    });

    return () => {
      cancelled = true;
    };
  }, [region, queryKey, safeProducts]);

  const resolvedByIdx = useMemo<Record<number, ResolvedComparisonItem>>(() => {
    if (region !== "ES" || !bundle?.live) return {};
    const usedAsins = new Set<string>();
    const out: Record<number, ResolvedComparisonItem> = {};
    safeProducts.forEach((prod, idx) => {
      out[idx] = pickPrimaryLiveItem(bundle, {
        queryES: prod.amazonQueryES,
        usedAsins,
      });
    });
    return out;
  }, [region, bundle, safeProducts]);

  // Fetch variations for resolved live ES ASINs
  useEffect(() => {
    if (region !== "ES" || !bundle?.live) return;

    let cancelled = false;
    const targets = safeProducts
      .map((_, idx) => ({ idx, asin: resolvedByIdx[idx]?.primary?.asin || "" }))
      .filter((t) => Boolean(t.asin))
      .slice(0, 4);

    if (targets.length === 0) return;

    Promise.all(
      targets.map(async (t) => {
        const vRes = await fetchAmazonVariations(t.asin);
        return { idx: t.idx, vRes };
      })
    ).then((results) => {
      if (cancelled) return;
      const next: Record<number, { dimensions: string[]; variations: AmazonLiveVariation[] }> = {};
      for (const { idx, vRes } of results) {
        if (vRes && vRes.live && vRes.variations.length > 1) {
          next[idx] = { dimensions: vRes.dimensions, variations: vRes.variations };
        }
      }
      if (Object.keys(next).length > 0) {
        setVariationsByIdx(next);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, bundle, resolvedByIdx, safeProducts]);

  const isLiveES = region === "ES" && Boolean(bundle?.live);

  const latestFetchedAt = useMemo(() => {
    if (!isLiveES) return null;
    let latest: string | null = null;
    Object.values(resolvedByIdx).forEach((entry) => {
      const ts = entry.primary?.fetched_at;
      if (ts && (!latest || ts > latest)) latest = ts;
    });
    return formatAmazonFetchedAt(latest);
  }, [isLiveES, resolvedByIdx]);

  if ((!comparison || comparison.rows.length === 0) && safeProducts.length === 0) {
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
        <section
          aria-label="Tabla comparativa rápida"
          className="rounded-3xl border border-[#eadfd6] bg-white p-5 sm:p-6"
        >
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
                  {isLiveES &&
                    Object.values(resolvedByIdx).some(
                      (r) => r.primary && (r.primary.price_display || r.primary.is_out_of_stock)
                    ) && (
                      <th className="py-3 px-3.5 font-semibold text-[#2b2a33]">
                        Amazon.es hoy
                      </th>
                    )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4ebe0]">
                {comparison.rows.map((row, rIdx) => {
                  const liveItem = isLiveES ? resolvedByIdx[rIdx]?.primary || null : null;
                  const showLiveCol =
                    isLiveES &&
                    Object.values(resolvedByIdx).some(
                      (r) => r.primary && (r.primary.price_display || r.primary.is_out_of_stock)
                    );
                  return (
                    <tr key={rIdx} className="hover:bg-[#fbf5ee]/60">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-3 px-3.5 ${
                            cIdx === 0 ? "font-semibold text-[#2b2a33]" : "text-[#4c4854]"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                      {showLiveCol && (
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          {liveItem?.is_out_of_stock ? (
                            <span className="inline-block text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                              Sin stock
                            </span>
                          ) : liveItem?.price_display ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-[#2b2a33]">
                                {liveItem.price_display}
                              </span>
                              {liveItem.savings_percentage && liveItem.savings_percentage > 0 ? (
                                <span className="text-[10px] font-bold text-[#2f6f3e] bg-[#ecf3ea] px-1.5 py-0.5 rounded-full">
                                  -{liveItem.savings_percentage}%
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs text-[#6b6772]">Ver en Amazon</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {safeProducts.length > 0 && (
        <section aria-label="Análisis detallado de productos" className="space-y-5">
          <h2 id="analisis-modelos" className="text-2xl font-bold text-[#2b2a33]">
            Análisis detallado de los modelos seleccionados
          </h2>
          {safeProducts.map((prod, idx) => {
            const fallbackUrl = buildAmazonSearchUrl(prod.amazonQueryES, prod.amazonQueryUS, region);
            const resolved = resolvedByIdx[idx];
            const primary = isLiveES ? resolved?.primary || null : null;
            const alternatives = isLiveES ? resolved?.alternatives || [] : [];
            const varBundle = isLiveES ? variationsByIdx[idx] : undefined;
            const variations = varBundle?.variations || [];
            const selectedAsin = selectedVariationByIdx[idx];
            const activeVariation =
              selectedAsin && variations.length > 1
                ? variations.find((v) => v.asin === selectedAsin) || null
                : null;

            const rawImageUrl = isLiveES
              ? activeVariation?.image_url ||
                primary?.image_large_url ||
                primary?.image_medium_url ||
                null
              : null;
            const imageUrl = rawImageUrl && !brokenImages[rawImageUrl] ? rawImageUrl : null;

            const priceDisplay = isLiveES
              ? activeVariation?.price_display ?? primary?.price_display ?? null
              : null;
            const listPriceDisplay = isLiveES
              ? activeVariation?.list_price_display ?? primary?.list_price_display ?? null
              : null;
            const savingsPercentage = isLiveES
              ? activeVariation?.savings_percentage ?? primary?.savings_percentage ?? null
              : null;
            const inStock = isLiveES
              ? Boolean(activeVariation ? activeVariation.in_stock : primary?.in_stock)
              : false;
            const isOutOfStock = isLiveES
              ? Boolean(activeVariation ? activeVariation.is_out_of_stock : primary?.is_out_of_stock)
              : false;
            const url = isLiveES
              ? activeVariation?.detail_page_url || primary?.detail_page_url || fallbackUrl
              : fallbackUrl;

            return (
              <article
                key={`${prod.name}-${idx}`}
                className="rounded-3xl border border-[#eadfd6] bg-white p-5 sm:p-6 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                  <div className="flex flex-col sm:flex-row items-start gap-4 min-w-0 flex-1">
                    {imageUrl && (
                      <div className="w-full sm:w-36 h-36 rounded-2xl bg-white border border-[#eadfd6] p-2.5 flex items-center justify-center shrink-0 relative">
                        <img
                          src={imageUrl}
                          alt={activeVariation?.title || primary?.title || prod.name}
                          loading="lazy"
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [imageUrl]: true,
                            }))
                          }
                          className="max-h-full max-w-full object-contain"
                        />
                        {savingsPercentage && savingsPercentage > 0 && !isOutOfStock ? (
                          <span className="absolute top-2 right-2 text-[10px] font-bold text-white bg-[#2f6f3e] px-2 py-0.5 rounded-full">
                            -{savingsPercentage}%
                          </span>
                        ) : null}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="inline-block text-xs font-semibold text-[#b8646a] bg-[#f7e6e4] px-2.5 py-0.5 rounded-full mb-2">
                        Opción #{idx + 1} · {prod.brand}
                      </span>
                      <h3 className="text-xl font-bold text-[#2b2a33] m-0">{prod.name}</h3>
                      <p className="text-sm text-[#5e7a5a] font-medium mt-1">
                        Ideal para: {prod.bestFor}
                      </p>

                      {/* Live ES price & stock strip */}
                      {isLiveES && isOutOfStock && (
                        <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-1.5">
                          <p className="text-xs font-semibold text-amber-900 m-0">
                            ⚠️ Temporalmente sin stock en Amazon.es
                          </p>
                          {alternatives.length > 0 && (
                            <div className="space-y-1 pt-1 border-t border-amber-200/70">
                              <p className="text-[11px] font-semibold text-amber-900/90 m-0">
                                Alternativas en stock:
                              </p>
                              {alternatives.map((alt) => (
                                <a
                                  key={alt.asin}
                                  href={alt.detail_page_url || fallbackUrl}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200/80 px-2.5 py-1.5 text-[11px] text-[#2b2a33] hover:border-[#b8646a] no-underline"
                                >
                                  <span className="truncate font-medium">
                                    {alt.title || "Alternativa en stock"}
                                  </span>
                                  <span className="shrink-0 font-bold text-[#2f6f3e]">
                                    {alt.price_display ? `${alt.price_display} →` : "Ver →"}
                                  </span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {isLiveES && !isOutOfStock && priceDisplay && (
                        <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-xl bg-[#fbf5ee] border border-[#eadfd6] px-3 py-1.5">
                          <span className="text-lg font-extrabold text-[#2b2a33]">
                            {priceDisplay}
                          </span>
                          {listPriceDisplay && listPriceDisplay !== priceDisplay && (
                            <span className="text-xs line-through text-[#847d8b]">
                              {listPriceDisplay}
                            </span>
                          )}
                          {savingsPercentage && savingsPercentage > 0 ? (
                            <span className="text-[11px] font-bold text-[#2f6f3e] bg-[#ecf3ea] px-2 py-0.5 rounded-full">
                              -{savingsPercentage}%
                            </span>
                          ) : null}
                          {inStock && (
                            <span className="text-[11px] font-semibold text-[#2f6f3e] bg-[#ecf3ea] px-2 py-0.5 rounded-full">
                              ✓ En stock
                            </span>
                          )}
                        </div>
                      )}

                      {/* Interactive GetVariations selector */}
                      {isLiveES && variations.length > 1 && (
                        <div className="mt-3">
                          <p className="text-[11px] font-semibold text-[#6b6772] mb-1.5 m-0">
                            {varBundle?.dimensions && varBundle.dimensions.length > 0
                              ? `Variaciones (${varBundle.dimensions.join(" / ")}):`
                              : "Variaciones disponibles:"}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {variations.slice(0, 6).map((v) => {
                              const isSelected =
                                activeVariation?.asin === v.asin ||
                                (!activeVariation && primary?.asin === v.asin);
                              return (
                                <button
                                  key={v.asin}
                                  type="button"
                                  onClick={() =>
                                    setSelectedVariationByIdx((prev) => ({
                                      ...prev,
                                      [idx]: v.asin,
                                    }))
                                  }
                                  className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                                    isSelected
                                      ? "bg-[#2b2a33] text-white border-[#2b2a33]"
                                      : "bg-white text-[#2b2a33] border-[#eadfd6] hover:border-[#b8646a]"
                                  }`}
                                >
                                  {v.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <a
                    href={url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="btn-primary text-xs sm:text-sm shrink-0 self-start"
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

          {latestFetchedAt && (
            <p className="text-[11px] text-[#847d8b] px-1">
              Precios y disponibilidad de Amazon.es consultados el {latestFetchedAt}; sujetos a
              cambios directamente en Amazon. Enlaces de afiliado.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
