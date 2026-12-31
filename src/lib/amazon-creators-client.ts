import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const LIVE_CACHE_TTL_MS = 10 * 60 * 1000;
const FALLBACK_CACHE_TTL_MS = 3 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4500;

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  action?: string;
  country: "ES";
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

interface CacheEntry {
  at: number;
  ttlMs: number;
  data: AmazonBundleResponse;
}

const bundleCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<AmazonBundleResponse | null>>();

function normalizeAsins(asins?: string[]): string[] {
  if (!Array.isArray(asins)) return [];
  return Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);
}

function normalizeQueries(queries?: string[]): string[] {
  if (!Array.isArray(queries)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of queries) {
    const clean = String(raw || "").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 6) break;
  }
  return out;
}

function normalizeVariationAsin(asin?: string): string {
  const clean = String(asin || "").trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : "";
}

function buildCacheKey(asins: string[], searchQueries: string[], variationAsin: string): string {
  return JSON.stringify({
    c: "ES",
    t: AMAZON_TAG_ES,
    a: asins,
    q: searchQueries.map((q) => q.toLowerCase()).sort(),
    v: variationAsin,
  });
}

/**
 * Deduplicated, memory-cached client for Amazon Creators API (ES only).
 * Supports GetItems (asins), SearchItems (up to 6 search_queries), and GetVariations (variation_asin).
 */
export async function fetchAmazonBundle(
  request: AmazonBundleRequest
): Promise<AmazonBundleResponse | null> {
  if (typeof window === "undefined") return null;

  const asins = normalizeAsins(request.asins);
  const searchQueries = normalizeQueries(request.searchQueries);
  const variationAsin = normalizeVariationAsin(request.variationAsin);

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return null;
  }

  const cacheKey = buildCacheKey(asins, searchQueries, variationAsin);
  const cached = bundleCache.get(cacheKey);
  if (cached && Date.now() - cached.at < cached.ttlMs) {
    return cached.data;
  }

  const existing = inFlightRequests.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async (): Promise<AmazonBundleResponse | null> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const payload: Record<string, unknown> = {
        action: "bundle",
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
      };
      if (asins.length > 0) payload.asins = asins;
      if (searchQueries.length > 0) payload.search_queries = searchQueries;
      if (variationAsin) payload.variation_asin = variationAsin;

      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) return null;
      const json = (await res.json().catch(() => null)) as Partial<AmazonBundleResponse> | null;
      if (!json || json.ok !== true) return null;

      const normalized: AmazonBundleResponse = {
        ok: true,
        action: json.action || "bundle",
        country: "ES",
        partner_tag: json.partner_tag || AMAZON_TAG_ES,
        live: json.live === true,
        reason: json.reason,
        items: json.items && typeof json.items === "object" ? json.items : {},
        searches: json.searches && typeof json.searches === "object" ? json.searches : {},
        dimensions: Array.isArray(json.dimensions) ? json.dimensions : [],
        variations: Array.isArray(json.variations) ? json.variations : [],
      };

      bundleCache.set(cacheKey, {
        at: Date.now(),
        ttlMs: normalized.live ? LIVE_CACHE_TTL_MS : FALLBACK_CACHE_TTL_MS,
        data: normalized,
      });

      return normalized;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonVariations(asin: string): Promise<{
  dimensions: string[];
  variations: AmazonLiveVariation[];
  live: boolean;
} | null> {
  const clean = normalizeVariationAsin(asin);
  if (!clean) return null;
  const bundle = await fetchAmazonBundle({ variationAsin: clean });
  if (!bundle) return null;
  return {
    dimensions: bundle.dimensions,
    variations: bundle.variations,
    live: bundle.live && bundle.variations.length > 0,
  };
}

export function pickPrimaryLiveItem(
  bundle: AmazonBundleResponse | null,
  options: { asin?: string; queryES?: string; usedAsins?: Set<string> }
): { primary: AmazonLiveProduct | null; alternatives: AmazonLiveProduct[] } {
  if (!bundle || !bundle.live) {
    return { primary: null, alternatives: [] };
  }

  const queryResults =
    options.queryES && Array.isArray(bundle.searches[options.queryES])
      ? bundle.searches[options.queryES]
      : [];

  let primary: AmazonLiveProduct | null = null;
  const cleanAsin = normalizeVariationAsin(options.asin);
  if (cleanAsin && bundle.items[cleanAsin]) {
    primary = bundle.items[cleanAsin];
  } else if (queryResults.length > 0) {
    const unusedInStock = queryResults.find(
      (item) => item.in_stock && !item.is_out_of_stock && !options.usedAsins?.has(item.asin)
    );
    const anyUnused = queryResults.find((item) => !options.usedAsins?.has(item.asin));
    primary = unusedInStock || anyUnused || queryResults[0];
  }

  if (primary?.asin && options.usedAsins) {
    options.usedAsins.add(primary.asin);
  }

  const alternatives = queryResults
    .filter(
      (item) =>
        item.in_stock &&
        !item.is_out_of_stock &&
        (!primary || item.asin !== primary.asin)
    )
    .slice(0, 2);

  return { primary, alternatives };
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
