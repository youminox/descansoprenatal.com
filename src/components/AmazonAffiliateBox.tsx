"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonProductRecommendation,
  type AmazonStoreRegion,
} from "@/lib/amazon";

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
}: {
  products: AmazonProductRecommendation[];
  heading?: string;
  subtitle?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products || products.length === 0) return null;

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

        <div
          className="inline-flex items-center rounded-full bg-[#fbf5ee] border border-[#eadfd6] p-1 self-start sm:self-center shrink-0"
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {products.slice(0, 3).map((product) => {
          const href = buildAmazonUrl(product, region);
          return (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-[#eadfd6] bg-[#fbf5ee]/60 p-4 hover:border-[#d98c8c] transition-colors"
            >
              <div>
                <div className="flex items-start gap-3 mb-3">
                  <CategoryGlyph type={product.categoryType} />
                  <div>
                    <span className="inline-block text-[11px] font-semibold text-[#5e7a5a] bg-[#ecf3ea] px-2 py-0.5 rounded-full">
                      {product.badge}
                    </span>
                    <h3 className="text-base font-bold text-[#2b2a33] mt-1.5 leading-snug">
                      {product.title}
                    </h3>
                  </div>
                </div>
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
                href={href}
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

      <p className="mt-4 text-[11px] text-[#847d8b]">
        Enlaces de afiliado de Amazon ({region === "ES" ? "Amazon España" : "Amazon EE. UU. / Latinoamérica"}).
        Verifica siempre la disponibilidad, especificaciones actualizadas y condiciones de envío directamente en Amazon.
      </p>
    </section>
  );
}
