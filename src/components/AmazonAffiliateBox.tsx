"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonProductRecommendation,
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

export type AmazonAffiliateBoxVariant = "showcase" | "verdict" | "vs" | "default";

interface ResolvedProductLive {
  primary: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
}

function CategoryGlyph({ type }: { type: AmazonProductRecommendation["categoryType"] }) {
  const icons: Record<AmazonProductRecommendation["categoryType"], string> = {
    pillow: "🛏️",
    nursing: "🤱",
    pregnancy: "🤰",
    bag: "🎒",
    "baby-sleep": "🌙",
    stroller: "👶",
  };
  return (
    <span
      className="w-10 h-10 rounded-xl bg-[#f7e6e4] text-lg flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      {icons[type] || "✨"}
    </span>
  );
}

export default function AmazonAffiliateBox({
  products,
  heading = "Opciones recomendadas en Amazon para esta etapa",
  subtitle = "Selección orientativa elegida por funcionalidad, materiales seguros y facilidad de lavado.",
  variant = "showcase",
}: {
  products: AmazonProductRecommendation[];
  heading?: string;
  subtitle?: string;
  variant?: AmazonAffiliateBoxVariant;
}) {
  const visibleProducts = useMemo(() => (products || []).slice(0, 6), [products]);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [variationsByProduct, setVariationsByProduct] = useState<
    Record<string, { dimensions: string[]; variations: AmazonLiveVariation[] }>
  >({});
  const [selectedVariationByProduct, setSelectedVariationByProduct] = useState<
    Record<string, string>
  >({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const requestKey = useMemo(
    () => visibleProducts.map((p) => `${p.id}:${p.asinES || ""}:${p.queryES}`).join("|"),
    [visibleProducts]
  );

  // Fetch live ES bundle via Creators API (deduplicated + cached in memory)
  useEffect(() => {
    if (region !== "ES" || visibleProducts.length === 0) return;

    let cancelled = false;
    const asins = visibleProducts
      .map((p) => p.asinES || "")
      .filter(Boolean);
    const searchQueries = visibleProducts
      .map((p) => p.queryES)
      .filter(Boolean)
      .slice(0, 6);

    fetchAmazonBundle({ asins, searchQueries }).then((res) => {
      if (!cancelled) {
        setBundle(res);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, requestKey, visibleProducts]);

  const resolvedMap = useMemo<Record<string, ResolvedProductLive>>(() => {
    if (region !== "ES" || !bundle || !bundle.live) return {};
    const usedAsins = new Set<string>();
    const map: Record<string, ResolvedProductLive> = {};
    for (const prod of visibleProducts) {
      map[prod.id] = pickPrimaryLiveItem(bundle, {
        asin: prod.asinES,
        queryES: prod.queryES,
        usedAsins,
      });
    }
    return map;
  }, [region, bundle, visibleProducts]);

  // Fetch GetVariations for resolved live ES ASINs (tallas/colores/fundas)
  useEffect(() => {
    if (region !== "ES" || !bundle?.live) return;

    let cancelled = false;
    const targets = visibleProducts
      .map((p) => ({ id: p.id, asin: resolvedMap[p.id]?.primary?.asin || p.asinES || "" }))
      .filter((t) => Boolean(t.asin))
      .slice(0, 3);

    if (targets.length === 0) return;

    Promise.all(
      targets.map(async (t) => {
        const vRes = await fetchAmazonVariations(t.asin);
        return { id: t.id, vRes };
      })
    ).then((results) => {
      if (cancelled) return;
      const next: Record<string, { dimensions: string[]; variations: AmazonLiveVariation[] }> = {};
      for (const { id, vRes } of results) {
        if (vRes && vRes.live && vRes.variations.length > 1) {
          next[id] = {
            dimensions: vRes.dimensions,
            variations: vRes.variations,
          };
        }
      }
      if (Object.keys(next).length > 0) {
        setVariationsByProduct(next);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, bundle, resolvedMap, visibleProducts]);

  const isLiveES = region === "ES" && Boolean(bundle?.live);
  const showViewToggle =
    (variant === "showcase" || variant === "verdict" || variant === "vs") &&
    visibleProducts.length > 1;

  const latestFetchedAt = useMemo(() => {
    if (!isLiveES) return null;
    let latest: string | null = null;
    for (const prod of visibleProducts) {
      const ts = resolvedMap[prod.id]?.primary?.fetched_at;
      if (ts && (!latest || ts > latest)) latest = ts;
    }
    return formatAmazonFetchedAt(latest);
  }, [isLiveES, visibleProducts, resolvedMap]);

  const hasAnyLivePriceInTable = useMemo(() => {
    if (!isLiveES) return false;
    return visibleProducts.some((p) => {
      const live = resolvedMap[p.id]?.primary;
      return Boolean(live && (live.price_display || live.is_out_of_stock));
    });
  }, [isLiveES, visibleProducts, resolvedMap]);

  if (!visibleProducts || visibleProducts.length === 0) return null;

  const getDisplayState = (product: AmazonProductRecommendation) => {
    const resolved = resolvedMap[product.id];
    const primary = isLiveES ? resolved?.primary || null : null;
    const alternatives = isLiveES ? resolved?.alternatives || [] : [];
    const varBundle = isLiveES ? variationsByProduct[product.id] : undefined;
    const variations = varBundle?.variations || [];
    const selectedAsin = selectedVariationByProduct[product.id];
    const activeVariation =
      selectedAsin && variations.length > 1
        ? variations.find((v) => v.asin === selectedAsin) || null
        : null;

    const imageUrl =
      (activeVariation?.image_url ||
        primary?.image_large_url ||
        primary?.image_medium_url ||
        null) && isLiveES
        ? activeVariation?.image_url || primary?.image_large_url || primary?.image_medium_url || null
        : null;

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
    const href = isLiveES
      ? activeVariation?.detail_page_url ||
        primary?.detail_page_url ||
        buildAmazonUrl(product, region)
      : buildAmazonUrl(product, region);

    return {
      primary,
      alternatives,
      variations,
      dimensions: varBundle?.dimensions || [],
      activeVariation,
      imageUrl: imageUrl && !brokenImages[imageUrl] ? imageUrl : null,
      priceDisplay,
      listPriceDisplay,
      savingsPercentage,
      inStock,
      isOutOfStock,
      href,
    };
  };

  const gridColsClass =
    visibleProducts.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-3";

  return (
    <section
      aria-label="Recomendaciones de Amazon"
      className="my-8 rounded-3xl border border-[#eadfd6] bg-white p-5 sm:p-7 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#b8646a] bg-[#f7e6e4] px-2.5 py-1 rounded-full mb-2">
            Selección útil · Amazon Afiliados
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#2b2a33] m-0">{heading}</h2>
          <p className="text-xs sm:text-sm text-[#6b6772] mt-1">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
          {showViewToggle && (
            <div
              className="inline-flex items-center rounded-full bg-[#fbf5ee] border border-[#eadfd6] p-1"
              role="group"
              aria-label="Cambiar vista de productos"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-[#b8646a] text-white"
                    : "text-[#6b6772] hover:text-[#2b2a33]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-[#b8646a] text-white"
                    : "text-[#6b6772] hover:text-[#2b2a33]"
                }`}
              >
                Tabla comparativa
              </button>
            </div>
          )}

          <div
            className="inline-flex items-center rounded-full bg-[#fbf5ee] border border-[#eadfd6] p-1"
            role="group"
            aria-label="Seleccionar tienda Amazon"
          >
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                region === "ES" ? "bg-[#2b2a33] text-white" : "text-[#6b6772] hover:text-[#2b2a33]"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                region === "US" ? "bg-[#2b2a33] text-white" : "text-[#6b6772] hover:text-[#2b2a33]"
              }`}
            >
              🌎 Amazon.com
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" && showViewToggle ? (
        <div className="overflow-x-auto rounded-2xl border border-[#eadfd6]">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#fbf5ee] border-b border-[#eadfd6]">
                <th className="py-3 px-3.5 font-semibold text-[#2b2a33]">Modelo</th>
                <th className="py-3 px-3.5 font-semibold text-[#2b2a33]">Ideal para</th>
                <th className="py-3 px-3.5 font-semibold text-[#2b2a33]">Puntos clave</th>
                {hasAnyLivePriceInTable && (
                  <th className="py-3 px-3.5 font-semibold text-[#2b2a33]">
                    Precio Amazon.es
                  </th>
                )}
                <th className="py-3 px-3.5 font-semibold text-[#2b2a33] text-right">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f4ebe0]">
              {visibleProducts.map((product) => {
                const state = getDisplayState(product);
                return (
                  <tr key={product.id} className="hover:bg-[#fbf5ee]/50 align-top">
                    <td className="py-3 px-3.5">
                      <div className="flex items-center gap-3 min-w-[180px]">
                        {state.imageUrl ? (
                          <div className="w-14 h-14 rounded-xl bg-white border border-[#eadfd6] p-1.5 flex items-center justify-center shrink-0">
                            <img
                              src={state.imageUrl}
                              alt={product.title}
                              loading="lazy"
                              onError={() =>
                                setBrokenImages((prev) => ({
                                  ...prev,
                                  [state.imageUrl!]: true,
                                }))
                              }
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <CategoryGlyph type={product.categoryType} />
                        )}
                        <div>
                          <span className="inline-block text-[10px] font-semibold text-[#5e7a5a] bg-[#ecf3ea] px-2 py-0.5 rounded-full mb-1">
                            {product.badge}
                          </span>
                          <p className="font-bold text-[#2b2a33] m-0 leading-snug">
                            {product.title}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3.5 text-[#524e5b] max-w-[220px]">
                      {product.subtitle}
                    </td>
                    <td className="py-3 px-3.5 text-[#2b2a33]">
                      <ul className="space-y-1 m-0 pl-0 list-none">
                        {product.features.slice(0, 2).map((feat, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs">
                            <span className="text-[#5e7a5a] font-bold">✓</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    {hasAnyLivePriceInTable && (
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        {state.isOutOfStock ? (
                          <span className="inline-block text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            Temporalmente sin stock
                          </span>
                        ) : state.priceDisplay ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-[#2b2a33]">
                                {state.priceDisplay}
                              </span>
                              {state.savingsPercentage && state.savingsPercentage > 0 ? (
                                <span className="text-[10px] font-bold text-[#2f6f3e] bg-[#ecf3ea] px-1.5 py-0.5 rounded-full">
                                  -{state.savingsPercentage}%
                                </span>
                              ) : null}
                            </div>
                            {state.listPriceDisplay &&
                              state.listPriceDisplay !== state.priceDisplay && (
                                <span className="block text-[11px] line-through text-[#847d8b]">
                                  {state.listPriceDisplay}
                                </span>
                              )}
                            {state.inStock && (
                              <span className="inline-block text-[11px] font-semibold text-[#2f6f3e]">
                                ✓ En stock
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#6b6772]">Consultar en Amazon</span>
                        )}
                      </td>
                    )}
                    <td className="py-3 px-3.5 text-right whitespace-nowrap">
                      <a
                        href={state.href}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="btn-primary text-xs py-2 px-3.5 inline-block"
                      >
                        Ver en Amazon →
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={`grid ${gridColsClass} gap-4`}>
          {visibleProducts.slice(0, 3).map((product) => {
            const state = getDisplayState(product);
            return (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[#eadfd6] bg-[#fbf5ee]/60 p-4 hover:border-[#d98c8c] transition-colors"
              >
                <div>
                  {state.imageUrl ? (
                    <div className="mb-3 rounded-2xl bg-white border border-[#eadfd6] p-3 h-44 flex items-center justify-center relative overflow-hidden">
                      <img
                        src={state.imageUrl}
                        alt={state.activeVariation?.title || state.primary?.title || product.title}
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [state.imageUrl!]: true,
                          }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                      {isLiveES && state.savingsPercentage && state.savingsPercentage > 0 && !state.isOutOfStock ? (
                        <span className="absolute top-2.5 right-2.5 text-[11px] font-bold text-white bg-[#2f6f3e] px-2 py-0.5 rounded-full shadow-sm">
                          -{state.savingsPercentage}%
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="flex items-start gap-3 mb-3">
                    {!state.imageUrl && <CategoryGlyph type={product.categoryType} />}
                    <div className="min-w-0">
                      <span className="inline-block text-[11px] font-semibold text-[#5e7a5a] bg-[#ecf3ea] px-2 py-0.5 rounded-full">
                        {product.badge}
                      </span>
                      <h3 className="text-base font-bold text-[#2b2a33] mt-1.5 leading-snug">
                        {product.title}
                      </h3>
                    </div>
                  </div>

                  {/* Live ES price & stock block (strictly ES + live: true) */}
                  {isLiveES && state.isOutOfStock && (
                    <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2">
                      <p className="text-xs font-semibold text-amber-900 m-0">
                        ⚠️ Temporalmente sin stock en Amazon.es
                      </p>
                      {state.alternatives.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-amber-200/70">
                          <p className="text-[11px] font-semibold text-amber-900/90 m-0">
                            Alternativas en stock:
                          </p>
                          {state.alternatives.map((alt) => (
                            <a
                              key={alt.asin}
                              href={alt.detail_page_url || buildAmazonUrl(product, "ES")}
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200/80 px-2.5 py-1.5 text-[11px] text-[#2b2a33] hover:border-[#b8646a] no-underline"
                            >
                              <span className="truncate font-medium">
                                {alt.title || "Alternativa disponible"}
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

                  {isLiveES && !state.isOutOfStock && state.priceDisplay && (
                    <div className="mb-3 rounded-xl bg-white border border-[#eadfd6] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-lg font-extrabold text-[#2b2a33]">
                          {state.priceDisplay}
                        </span>
                        {state.listPriceDisplay &&
                          state.listPriceDisplay !== state.priceDisplay && (
                            <span className="text-xs line-through text-[#847d8b]">
                              {state.listPriceDisplay}
                            </span>
                          )}
                        {state.savingsPercentage && state.savingsPercentage > 0 ? (
                          <span className="text-[11px] font-bold text-[#2f6f3e] bg-[#ecf3ea] px-2 py-0.5 rounded-full">
                            -{state.savingsPercentage}%
                          </span>
                        ) : null}
                      </div>
                      {state.inStock && (
                        <span className="text-[11px] font-semibold text-[#2f6f3e] bg-[#ecf3ea] px-2 py-0.5 rounded-full">
                          ✓ En stock
                        </span>
                      )}
                    </div>
                  )}

                  {/* Interactive GetVariations selector (tallas/colores/fundas) */}
                  {isLiveES && state.variations.length > 1 && (
                    <div className="mb-3">
                      <p className="text-[11px] font-semibold text-[#6b6772] mb-1.5 m-0">
                        {state.dimensions.length > 0
                          ? `Opciones (${state.dimensions.join(" / ")}):`
                          : "Opciones disponibles:"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {state.variations.slice(0, 6).map((v) => {
                          const isSelected =
                            state.activeVariation?.asin === v.asin ||
                            (!state.activeVariation && state.primary?.asin === v.asin);
                          return (
                            <button
                              key={v.asin}
                              type="button"
                              onClick={() =>
                                setSelectedVariationByProduct((prev) => ({
                                  ...prev,
                                  [product.id]: v.asin,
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

                  <p className="text-xs text-[#6b6772] leading-relaxed mb-3">{product.subtitle}</p>
                  <ul className="space-y-1.5 text-xs text-[#2b2a33] mb-4">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[#5e7a5a] font-bold shrink-0" aria-hidden="true">
                          ✓
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={state.href}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="btn-primary w-full text-xs py-2.5 text-center"
                >
                  {product.ctaLabel} ({region === "ES" ? "España" : "EE. UU. / Latam"}) →
                </a>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-4 text-[11px] text-[#847d8b]">
        Enlaces de afiliado de Amazon ({region === "ES" ? "Amazon España" : "Amazon EE. UU. / Latinoamérica"}).
        {latestFetchedAt
          ? ` Precios y disponibilidad de Amazon.es consultados el ${latestFetchedAt}; sujetos a cambios.`
          : " Verifica siempre la disponibilidad, especificaciones actualizadas y condiciones de envío directamente en Amazon."}
      </p>
    </section>
  );
}
