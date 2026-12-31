import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://descansoprenatal.com";
const SOURCE_DOMAIN = "descansoprenatal.com";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];

const AMAZON_TAG_ES = "charlielingan-21";
const AMAZON_TAG_US = "charlielingan-20";
const AMAZON_PRODUCTS_ENDPOINT = SUPABASE_URL
  ? `${SUPABASE_URL.replace(/\/+$/, "")}/functions/v1/amazon-products`
  : "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";
const AMAZON_SEARCH_TIMEOUT_MS = 2200;

interface ArticleRow {
  slug: string;
  title: string;
  category: string;
  category_name: string;
  excerpt: string | null;
  featured_image: string | null;
  read_time: string | null;
  search_text: string | null;
}

interface ArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface CuratedProduct {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  categoryType: "pillow" | "nursing" | "pregnancy" | "bag" | "baby-sleep" | "stroller";
  queryES: string;
  queryUS: string;
  ctaLabel: string;
  keywords: string[];
}

interface LiveAmazonItem {
  asin?: string;
  title?: string | null;
  detail_page_url?: string | null;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  availability_type?: string | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

interface RecommendedProductCard {
  id: string;
  asin: string | null;
  badge: string;
  title: string;
  subtitle: string;
  url: string;
  image_url: string | null;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  live: boolean;
  region: "ES" | "US";
  cta_label: string;
  fetched_at: string | null;
}

// Curated catalog mirroring src/lib/amazon.ts (no invented prices/ASINs)
const CURATED_CATALOG: CuratedProduct[] = [
  {
    id: "almohada-u-cuerpo-completo",
    badge: "Soporte integral 360°",
    title: "Almohada de Embarazo en Forma de U (Cuerpo Completo)",
    subtitle:
      "Acompaña espalda, barriga y rodillas al mismo tiempo para cambiar de lado sin mover el cojín.",
    categoryType: "pillow",
    queryES: "almohada embarazo forma U funda algodon lavable",
    queryUS: "U shaped pregnancy pillow washable cotton cover",
    ctaLabel: "Ver opciones en Amazon",
    keywords: [
      "almohada", "almohadas", "cojin", "forma u", "en u", "cuerpo completo", "dormir",
      "lado", "izquierdo", "tercer trimestre", "espalda", "cadera", "rodillas", "barriga",
      "cama", "sueno", "insomnio", "lumbar",
    ],
  },
  {
    id: "almohada-c-ergonomica",
    badge: "Ideal para camas medianas",
    title: "Almohada Prenatal en Forma de C",
    subtitle:
      "Libera espacio en la cama compartida mientras sostiene cabeza, abdomen y piernas alineadas.",
    categoryType: "pillow",
    queryES: "almohada embarazada forma C ergonomica",
    queryUS: "C shaped maternity body pillow pregnancy",
    ctaLabel: "Ver opciones en Amazon",
    keywords: [
      "almohada", "almohadas", "cojin", "forma c", "en c", "ergonomica", "dormir",
      "lado", "izquierdo", "tercer trimestre", "segundo trimestre", "cadera", "lumbar",
      "cama", "sueno",
    ],
  },
  {
    id: "cuna-abdominal-compacta",
    badge: "Compacta y portátil",
    title: "Cuña Abdominal de Espuma Viscoelástica",
    subtitle:
      "Soporte puntual debajo de la barriga o en la zona lumbar, fácil de llevar de viaje.",
    categoryType: "pillow",
    queryES: "almohada cuna embarazo barriga viscoelastica",
    queryUS: "pregnancy wedge pillow memory foam belly support",
    ctaLabel: "Ver opciones en Amazon",
    keywords: [
      "cuna abdominal", "almohada cuna", "viscoelastica", "compacta", "viaje", "barriga",
      "lumbar", "almohada", "dormir", "lado", "tercer trimestre",
    ],
  },
  {
    id: "extractor-leche-electrico",
    badge: "Regreso al trabajo",
    title: "Extractor de Leche Eléctrico Doble o Manos Libres",
    subtitle:
      "Pensado para crear banco de leche en casa o extraer con discreción durante la jornada laboral.",
    categoryType: "nursing",
    queryES: "extractor de leche electrico doble manos libres",
    queryUS: "wearable double electric breast pump BPA free",
    ctaLabel: "Ver extractores en Amazon",
    keywords: [
      "extractor", "sacaleches", "leche", "lactancia", "banco de leche", "pecho",
      "electrico", "manos libres", "trabajo",
    ],
  },
  {
    id: "cojin-lactancia-ergonomico",
    badge: "Postura sin tensión",
    title: "Cojín de Lactancia Firme con Funda de Algodón",
    subtitle:
      "Eleva al bebé a la altura del pecho evitando sobrecargar cuello, hombros y muñecas.",
    categoryType: "nursing",
    queryES: "cojin de lactancia ergonomico funda algodon",
    queryUS: "ergonomic nursing pillow removable cotton cover",
    ctaLabel: "Ver cojines en Amazon",
    keywords: [
      "cojin de lactancia", "lactancia", "dar pecho", "amamantar", "postura", "bebe", "cojin",
    ],
  },
  {
    id: "bolsas-almacenamiento-leche",
    badge: "Banco de leche seguro",
    title: "Bolsas Esterilizadas para Conservar Leche Materna",
    subtitle:
      "Cierre doble hermético y escala graduada para congelar tomas en porciones exactas.",
    categoryType: "nursing",
    queryES: "bolsas almacenamiento leche materna cierre doble",
    queryUS: "breast milk storage bags double zipper BPA free",
    ctaLabel: "Ver bolsas en Amazon",
    keywords: [
      "bolsas", "almacenamiento", "congelar", "leche materna", "banco de leche", "lactancia",
    ],
  },
  {
    id: "faja-prenatal-soporte",
    badge: "Alivio lumbar y pélvico",
    title: "Faja Prenatal de Soporte Abdominal Ajustable",
    subtitle: "Distribuye el peso del abdomen al caminar o pasar varias horas de pie.",
    categoryType: "pregnancy",
    queryES: "faja embarazo soporte lumbar abdominal transpirable",
    queryUS: "maternity belly support band breathable",
    ctaLabel: "Ver fajas en Amazon",
    keywords: [
      "faja", "soporte abdominal", "dolor lumbar", "pelvico", "pubalgia", "caminar", "espalda baja",
    ],
  },
  {
    id: "pelota-parto-antirreventon",
    badge: "Preparación al parto",
    title: "Pelota de Parto y Pilates Antirreventón (65 cm)",
    subtitle:
      "Ayuda a movilizar la pelvis en el tercer trimestre y aliviar molestias lumbares sentada.",
    categoryType: "pregnancy",
    queryES: "pelota pilates embarazo parto 65 cm antirreventon",
    queryUS: "birthing ball pregnancy exercise ball anti burst",
    ctaLabel: "Ver pelotas en Amazon",
    keywords: [
      "pelota", "pilates", "parto", "pelvis", "ejercicios", "preparacion", "dilatacion",
    ],
  },
  {
    id: "bolso-maternal-organizador",
    badge: "Listo para la clínica",
    title: "Mochila o Bolso Maternal con Cambiador y Bolsillos Térmicos",
    subtitle:
      "Organiza la ropa del bebé, documentación y básicos de parto en compartimentos accesibles.",
    categoryType: "bag",
    queryES: "mochila maternal hospital cambiador impermeable",
    queryUS: "diaper bag backpack hospital maternity changing pad",
    ctaLabel: "Ver bolsos en Amazon",
    keywords: [
      "bolso", "mochila", "maleta", "hospital", "clinica", "parto", "cambiador", "maternal",
    ],
  },
  {
    id: "cuna-colecho-regulable",
    badge: "Descanso nocturno seguro",
    title: "Cuna de Colecho con Laterales de Malla Transpirable",
    subtitle:
      "Facilita las tomas nocturnas manteniendo al bebé en su propia superficie firme y segura.",
    categoryType: "baby-sleep",
    queryES: "cuna colecho regulable malla transpirable bebe",
    queryUS: "bedside bassinet sleeper breathable mesh adjustable",
    ctaLabel: "Ver cunas en Amazon",
    keywords: [
      "cuna", "colecho", "moises", "bebe", "recien nacido", "sueno seguro", "dormir bebe",
    ],
  },
  {
    id: "vigilabebes-video-sin-wifi",
    badge: "Tranquilidad sin cortes",
    title: "Monitor Vigilabebés con Pantalla y Visión Nocturna",
    subtitle:
      "Supervisa siestas y noches con conexión privada estable y sensor de temperatura ambiente.",
    categoryType: "baby-sleep",
    queryES: "vigilabebes camara pantalla sin wifi vision nocturna",
    queryUS: "video baby monitor no wifi night vision temperature",
    ctaLabel: "Ver monitores en Amazon",
    keywords: [
      "vigilabebes", "monitor", "camara", "pantalla", "vision nocturna", "siestas", "bebe",
    ],
  },
  {
    id: "saco-dormir-bebe-algodon",
    badge: "Alternativa segura a mantas",
    title: "Saco de Dormir para Bebé en Algodón (TOG 0.5 / 1.0 / 2.5)",
    subtitle:
      "Mantiene una temperatura estable toda la noche sin mantas sueltas en la cuna.",
    categoryType: "baby-sleep",
    queryES: "saco de dormir bebe algodon TOG cremallera doble",
    queryUS: "baby sleep sack cotton wearable blanket two way zipper",
    ctaLabel: "Ver sacos en Amazon",
    keywords: [
      "saco", "saco de dormir", "tog", "manta", "bebe", "cuna", "frio", "sueno seguro",
    ],
  },
  {
    id: "mochila-portabebes-ergonomica",
    badge: "Porteo ergonómico en M",
    title: "Mochila Portabebés Ergonómica Ajustable",
    subtitle:
      "Permite llevar al recién nacido cerca con manos libres y soporte lumbar para los padres.",
    categoryType: "stroller",
    queryES: "mochila portabebes ergonomica recien nacido transpirable",
    queryUS: "ergonomic baby carrier newborn lumbar support breathable",
    ctaLabel: "Ver portabebés en Amazon",
    keywords: [
      "portabebes", "porteo", "fular", "paseo", "mochila ergonomica", "recien nacido",
    ],
  },
];

function calculateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (model.includes("mini")) {
    return Number((promptTokens * 0.00000015 + completionTokens * 0.0000006).toFixed(6));
  }
  return Number((promptTokens * 0.0000025 + completionTokens * 0.00001).toFixed(6));
}

const norm = (s: string) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOPWORDS = new Set([
  "como", "cual", "cuales", "que", "quien", "donde", "cuando", "por", "para", "con", "sin",
  "una", "uno", "unos", "unas", "los", "las", "del", "al", "hola", "buenas", "quiero",
  "puedo", "saber", "dime", "favor", "recomienda", "mejor", "mejores", "sobre", "este",
  "esta", "mas", "muy", "hay", "tiene", "son", "todo", "toda", "guia", "pagina",
]);

function extractTokens(text: string): string[] {
  return Array.from(
    new Set(
      norm(text)
        .split(" ")
        .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    )
  );
}

function buildAmazonSearchUrl(queryES: string, queryUS: string, region: "ES" | "US"): string {
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${encodeURIComponent(queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(queryUS)}&tag=${AMAZON_TAG_US}`;
}

function ensureTagOnUrl(rawUrl: string | null | undefined, fallbackUrl: string, tag: string): string {
  if (!rawUrl) return fallbackUrl;
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.get("tag")) {
      parsed.searchParams.set("tag", tag);
    }
    return parsed.toString();
  } catch {
    return fallbackUrl;
  }
}

const PRODUCT_INTENT_SIGNALS = [
  "almohada", "almohadas", "cojin", "cojines", "amazon", "comprar", "precio", "precios",
  "recomienda", "recomiendas", "recomendacion", "mejor", "mejores", "comparativa", "marca",
  "marcas", "extractor", "sacaleches", "cuna", "colecho", "vigilabebes", "monitor", "bolso",
  "mochila", "maleta", "hospital", "faja", "pelota", "pilates", "saco", "portabebes", "porteo",
  "dormir", "lado", "cadera", "lumbar", "espalda", "tercer trimestre", "lactancia", "leche",
];

const PURE_LABOR_SIGNALS = [
  "licencia", "subsidio", "essalud", "mtpe", "imss", "chileatiende", "anses", "iess",
  "mintrabajo", "permiso postnatal", "cuantos dias dura", "descanso prenatal en",
];

function selectCuratedProducts(
  userMessage: string,
  matchedArticles: ArticleCard[],
  limit = 3
): CuratedProduct[] {
  const normalizedMsg = norm(userMessage);
  if (!normalizedMsg) return [];

  const hasProductSignal = PRODUCT_INTENT_SIGNALS.some((kw) => normalizedMsg.includes(kw));
  const hasExplicitBuyOrGear = [
    "almohada", "cojin", "amazon", "comprar", "precio", "extractor", "sacaleches",
    "cuna", "colecho", "vigilabebes", "bolso", "mochila", "faja", "pelota", "saco", "portabebes",
  ].some((kw) => normalizedMsg.includes(kw));

  const isPureLaborQuery =
    PURE_LABOR_SIGNALS.some((kw) => normalizedMsg.includes(kw)) && !hasExplicitBuyOrGear;

  if (!hasProductSignal || isPureLaborQuery) {
    return [];
  }

  const articleHints = norm(
    matchedArticles.map((a) => `${a.category} ${a.title}`).join(" ")
  );

  const scored = CURATED_CATALOG.map((item) => {
    let score = 0;
    for (const kw of item.keywords) {
      if (normalizedMsg.includes(kw)) {
        score += kw.includes(" ") ? 5 : 3;
      } else if (articleHints.includes(kw)) {
        score += 1;
      }
    }
    // Strong boost for explicit U / C / wedge pillow requests
    if (
      item.id === "almohada-u-cuerpo-completo" &&
      (/\ben u\b|\bforma u\b|\bforma de u\b/.test(normalizedMsg) ||
        normalizedMsg.includes("almohada"))
    ) {
      score += 4;
    }
    if (
      item.id === "almohada-c-ergonomica" &&
      (/\ben c\b|\bforma c\b|\bforma de c\b/.test(normalizedMsg) ||
        normalizedMsg.includes("almohada"))
    ) {
      score += 4;
    }
    if (
      item.id === "cuna-abdominal-compacta" &&
      (normalizedMsg.includes("cuna") || normalizedMsg.includes("compacta"))
    ) {
      score += 4;
    }
    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0 && hasExplicitBuyOrGear) {
    return CURATED_CATALOG.slice(0, limit);
  }

  return scored.slice(0, limit).map((s) => s.item);
}

async function fetchLiveSearchES(keywords: string): Promise<LiveAmazonItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AMAZON_SEARCH_TIMEOUT_MS);
  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "search",
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        keywords,
        limit: 2,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => null);
    if (!data || data.ok !== true || data.live !== true || !Array.isArray(data.results)) {
      return [];
    }
    return data.results as LiveAmazonItem[];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function resolveRecommendedProducts(
  selected: CuratedProduct[],
  region: "ES" | "US"
): Promise<RecommendedProductCard[]> {
  if (selected.length === 0) return [];

  const toFallbackCard = (item: CuratedProduct): RecommendedProductCard => ({
    id: item.id,
    asin: null,
    badge: item.badge,
    title: item.title,
    subtitle: item.subtitle,
    url: buildAmazonSearchUrl(item.queryES, item.queryUS, region),
    image_url: null,
    price_display: null,
    list_price_display: null,
    savings_percentage: null,
    in_stock: false,
    is_out_of_stock: false,
    live: false,
    region,
    cta_label: item.ctaLabel,
    fetched_at: null,
  });

  // Never invent prices or call ES API for US users
  if (region !== "ES") {
    return selected.map(toFallbackCard);
  }

  const nowIso = new Date().toISOString();
  const queryKeys = selected.map((item) => `all:${item.queryES.trim().toLowerCase()}`);

  // 1) Fast lookup in amazon_search_cache
  const searchCacheByKey = new Map<string, LiveAmazonItem[]>();
  try {
    const { data: cachedSearchRows } = await supabase
      .from("amazon_search_cache")
      .select("query_key, items")
      .eq("country", "ES")
      .eq("partner_tag", AMAZON_TAG_ES)
      .in("query_key", queryKeys)
      .gt("expires_at", nowIso);

    for (const row of cachedSearchRows || []) {
      if (row.query_key && Array.isArray(row.items) && row.items.length > 0) {
        searchCacheByKey.set(String(row.query_key), row.items as LiveAmazonItem[]);
      }
    }
  } catch {
    // Silent fallback
  }

  // 2) Parallel live lookup via amazon-products (timeout 2200ms) for uncached queries
  const missingItems = selected.filter(
    (item) => !searchCacheByKey.has(`all:${item.queryES.trim().toLowerCase()}`)
  );
  if (missingItems.length > 0) {
    const liveSettled = await Promise.allSettled(
      missingItems.map(async (item) => {
        const results = await fetchLiveSearchES(item.queryES);
        return { key: `all:${item.queryES.trim().toLowerCase()}`, results };
      })
    );
    for (const res of liveSettled) {
      if (res.status === "fulfilled" && res.value.results.length > 0) {
        searchCacheByKey.set(res.value.key, res.value.results);
      }
    }
  }

  // 3) Optionally hydrate latest price/availability from amazon_products_cache for discovered ASINs
  const candidateAsins = Array.from(
    new Set(
      Array.from(searchCacheByKey.values())
        .flat()
        .map((it) => String(it.asin || "").toUpperCase())
        .filter((a) => /^[A-Z0-9]{10}$/.test(a))
    )
  );
  const productsCacheByAsin = new Map<string, LiveAmazonItem>();
  if (candidateAsins.length > 0) {
    try {
      const { data: cachedProductRows } = await supabase
        .from("amazon_products_cache")
        .select(
          "asin, title, detail_page_url, image_large_url, image_medium_url, price_display, list_price_display, savings_percentage, availability_type, fetched_at"
        )
        .eq("country", "ES")
        .eq("partner_tag", AMAZON_TAG_ES)
        .in("asin", candidateAsins)
        .gt("expires_at", nowIso);

      for (const row of cachedProductRows || []) {
        const avail = String(row.availability_type || "").toUpperCase();
        const isOut =
          avail === "OUT_OF_STOCK" ||
          avail === "UNAVAILABLE" ||
          avail === "PREORDER_UNAVAILABLE";
        const inStock =
          !isOut &&
          (avail === "IN_STOCK" || avail === "IN_STOCK_SCARCE" || Boolean(row.price_display));
        productsCacheByAsin.set(String(row.asin).toUpperCase(), {
          ...row,
          in_stock: inStock,
          is_out_of_stock: isOut,
        });
      }
    } catch {
      // Silent fallback
    }
  }

  // 4) Assemble deduplicated cards with silent fallback to curated catalog
  const usedAsins = new Set<string>();
  return selected.map((curated) => {
    const key = `all:${curated.queryES.trim().toLowerCase()}`;
    const candidates = searchCacheByKey.get(key) || [];
    const hydrated = candidates.map((c) => {
      const asin = String(c.asin || "").toUpperCase();
      return (asin && productsCacheByAsin.get(asin)) || c;
    });

    const picked =
      hydrated.find((c) => c.asin && !usedAsins.has(c.asin) && c.in_stock && !c.is_out_of_stock) ||
      hydrated.find((c) => c.asin && !usedAsins.has(c.asin)) ||
      null;

    if (!picked || !picked.asin) {
      return toFallbackCard(curated);
    }

    usedAsins.add(picked.asin);
    const fallbackUrl = buildAmazonSearchUrl(curated.queryES, curated.queryUS, "ES");
    const isOutOfStock = Boolean(picked.is_out_of_stock);
    const inStock = Boolean(picked.in_stock) && !isOutOfStock;

    return {
      id: curated.id,
      asin: picked.asin,
      badge: curated.badge,
      title: picked.title ? String(picked.title).slice(0, 120) : curated.title,
      subtitle: curated.subtitle,
      url: ensureTagOnUrl(picked.detail_page_url, fallbackUrl, AMAZON_TAG_ES),
      image_url: picked.image_large_url || picked.image_medium_url || null,
      price_display: picked.price_display || null,
      list_price_display: picked.list_price_display || null,
      savings_percentage:
        typeof picked.savings_percentage === "number" && picked.savings_percentage > 0
          ? picked.savings_percentage
          : null,
      in_stock: inStock,
      is_out_of_stock: isOutOfStock,
      live: true,
      region: "ES",
      cta_label: curated.ctaLabel,
      fetched_at: picked.fetched_at || nowIso,
    };
  });
}

let catalogCache: { at: number; rows: ArticleRow[] } | null = null;

async function loadCatalog(): Promise<ArticleRow[]> {
  if (catalogCache && Date.now() - catalogCache.at < 10 * 60 * 1000 && catalogCache.rows.length > 0) {
    return catalogCache.rows;
  }
  const { data } = await supabase
    .from("descansoprenatal_articles")
    .select("slug, title, category, category_name, excerpt, featured_image, read_time, search_text")
    .eq("active", true)
    .limit(1200);
  const rows = (data || []) as ArticleRow[];
  catalogCache = { at: Date.now(), rows };
  return rows;
}

function findMatchingArticles(rows: ArticleRow[], query: string, limit = 3): ArticleCard[] {
  const tokens = extractTokens(query);
  if (tokens.length === 0 || rows.length === 0) return [];
  const scored: { row: ArticleRow; score: number }[] = [];
  for (const r of rows) {
    const hay = norm(`${r.title} ${r.category_name} ${r.search_text || ""}`);
    const titleNorm = norm(r.title);
    let score = 0;
    for (const tk of tokens) {
      if (titleNorm.includes(tk)) score += 3;
      else if (hay.includes(tk)) score += 1;
    }
    if (score > 0) scored.push({ row: r, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ row }) => ({
    slug: row.slug,
    title: row.title,
    category: row.category,
    categoryName: row.category_name,
    url: `${SITE}/${row.category}/${row.slug}/`,
    readTime: row.read_time || "6 min",
    excerpt: row.excerpt || "",
  }));
}

function jsonResp(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { data: cfgRow } = await supabase
      .from("descansoprenatal_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    const config = cfgRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.35,
      max_messages_per_session: 30,
      daily_budget_usd: 5.0,
      welcome_message:
        "¡Hola! Soy la asistente de Descanso Prenatal. Puedo orientarte sobre sueño en el embarazo, almohadas, lactancia, licencias de maternidad y cuidados del bebé. ¿En qué te ayudo?",
      custom_instructions: "",
    };

    if (req.method === "GET") {
      return jsonResp({
        is_enabled: config.is_enabled,
        ai_model: ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini",
        welcome_message: config.welcome_message,
      });
    }

    const body = await req.json().catch(() => ({}));

    if (body.mode === "config") {
      return jsonResp({
        is_enabled: config.is_enabled,
        ai_model: ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini",
        welcome_message: config.welcome_message,
      });
    }

    if (body.mode === "track_click") {
      const targetUrl = String(body.target_url || "").slice(0, 500);
      if (targetUrl) {
        await supabase.from("descansoprenatal_chat_clicks").insert({
          session_id: body.session_id || null,
          visitor_id: String(body.visitor_id || "").slice(0, 120) || null,
          article_slug: String(body.article_slug || "").slice(0, 200) || null,
          article_title: String(body.article_title || "").slice(0, 240) || null,
          category: String(body.category || "").slice(0, 100) || null,
          target_url: targetUrl,
          page_url: String(body.page_url || SITE).slice(0, 500),
        });
        if (body.session_id) {
          const { data: sRow } = await supabase
            .from("descansoprenatal_chat_sessions")
            .select("clicks_count, clicked_urls")
            .eq("id", body.session_id)
            .maybeSingle();
          if (sRow) {
            const urls = Array.isArray(sRow.clicked_urls)
              ? [...sRow.clicked_urls, targetUrl]
              : [targetUrl];
            await supabase
              .from("descansoprenatal_chat_sessions")
              .update({ clicks_count: (sRow.clicks_count || 0) + 1, clicked_urls: urls.slice(-20) })
              .eq("id", body.session_id);
          }
        }
      }
      return jsonResp({ ok: true });
    }

    if (!config.is_enabled) {
      return jsonResp({
        reply:
          "El asistente se encuentra temporalmente desactivado. Puedes explorar nuestras guías desde el menú superior.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 800);
    if (!userMessage) return jsonResp({ error: "Mensaje vacío" }, 400);

    const region: "ES" | "US" =
      String(body.region || "ES").trim().toUpperCase() === "US" ? "US" : "ES";
    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || `${SITE}/`).slice(0, 500);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);

    // Daily budget check
    const utcMidnight = new Date();
    utcMidnight.setUTCHours(0, 0, 0, 0);
    const { data: todaySessions } = await supabase
      .from("descansoprenatal_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", utcMidnight.toISOString());
    const spentToday = (todaySessions || []).reduce(
      (acc: number, row: { estimated_cost_usd: number }) => acc + Number(row.estimated_cost_usd || 0),
      0
    );
    if (spentToday >= Number(config.daily_budget_usd || 5.0)) {
      return jsonResp({
        reply:
          "Hoy hemos alcanzado el límite diario de consultas del asistente. Puedes usar nuestras calculadoras y guías gratuitas en el menú superior.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    const activeModel = ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini";

    // Get or create session
    let sessionId: string | null = body.session_id || null;
    let sessionRow: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data } = await supabase
        .from("descansoprenatal_chat_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();
      if (data) sessionRow = data;
      else sessionId = null;
    }

    if (!sessionId) {
      const { data: created } = await supabase
        .from("descansoprenatal_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          model_used: activeModel,
        })
        .select("*")
        .single();
      sessionRow = created;
      sessionId = created?.id || null;
    }

    const currentMsgCount = Number(sessionRow?.messages_count || 0);
    if (currentMsgCount >= Number(config.max_messages_per_session || 30) * 2) {
      return jsonResp({
        session_id: sessionId,
        reply:
          "Llegamos al máximo de mensajes para esta conversación. Te invitamos a revisar nuestras guías detalladas en el sitio o iniciar una nueva consulta más tarde.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    // Save user message
    if (sessionId) {
      await supabase.from("descansoprenatal_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
      });
    }

    // Fetch last 8 messages for context
    const history: { role: "user" | "assistant"; content: string }[] = [];
    if (sessionId) {
      const { data: prevMsgs } = await supabase
        .from("descansoprenatal_chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(8);
      if (prevMsgs) {
        for (const m of [...prevMsgs].reverse()) {
          history.push({ role: m.role as "user" | "assistant", content: m.content });
        }
      }
    }
    if (history.length === 0) history.push({ role: "user", content: userMessage });

    // Search site catalog for relevant articles + enrich recommended products in parallel
    const catalog = await loadCatalog();
    const matched = findMatchingArticles(catalog, userMessage, 3);
    const curatedSelected = selectCuratedProducts(userMessage, matched, 3);
    const recommendedProducts = await resolveRecommendedProducts(curatedSelected, region);

    const catalogContext =
      matched.length > 0
        ? matched.map((a) => `- ${a.title} (${a.url})`).join("\n")
        : "- Calculadora de descanso prenatal (https://descansoprenatal.com/herramientas/calculadora-descanso-prenatal/)\n- Calculadora de semanas de embarazo (https://descansoprenatal.com/herramientas/calculadora-semanas-de-embarazo/)";

    const productContext =
      recommendedProducts.length > 0
        ? `\nProductos de Amazon (${region === "ES" ? "Amazon.es" : "Amazon.com"}) que mostraremos en tarjetas debajo de tu respuesta (NUNCA inventes precios):\n` +
          recommendedProducts
            .map(
              (p) =>
                `- ${p.title} (${p.badge})${p.live && p.region === "ES" && p.price_display ? ` · Precio verificado hoy: ${p.price_display}` : ""}`
            )
            .join("\n")
        : "";

    const systemPrompt = `Eres la Asistente Editorial IA de Descanso Prenatal (${SITE}).
Responde SIEMPRE en español claro, cálido, empático y conciso (máximo 2-3 párrafos breves).
Reglas obligatorias:
1. NUNCA emitas diagnósticos médicos ni prescribas medicamentos.
2. Ante cualquier consulta clínica, síntoma de embarazo/posparto o duda sobre el bebé, añade siempre una recomendación breve de consultar con su médico obstetra, matrona o pediatra.
3. Ante consultas sobre licencias de maternidad, descanso prenatal/postnatal o subsidios, recuerda verificar siempre los requisitos vigentes ante la entidad oficial de su país (EsSalud/MTPE, ChileAtiende/DT, EPS/Mintrabajo, IMSS, Seguridad Social, ANSES o IESS).
4. NUNCA inventes precios ni disponibilidad de productos. Si hay productos recomendados abajo, invita brevemente a revisar las tarjetas con enlaces directos a Amazon.
5. Apóyate en las guías disponibles del sitio cuando sean relevantes:
${catalogContext}${productContext}
${config.custom_instructions ? `\nInstrucciones adicionales:\n${config.custom_instructions}` : ""}

Devuelve EXCLUSIVAMENTE un objeto JSON válido con estas claves:
{
  "reply": "Tu respuesta en español clara y útil",
  "suggested_options": ["Hasta 3 preguntas breves de seguimiento en español"]
}`;

    let replyText =
      "Gracias por tu consulta. Te recomiendo explorar las guías y opciones recomendadas aquí abajo y confirmar cualquier duda clínica o laboral con tu obstetra o la entidad oficial de tu país.";
    let suggestedOptions: string[] = [
      "¿Qué almohada prenatal conviene más?",
      "Calcular mi descanso prenatal",
    ];
    let promptTokens = 0;
    let completionTokens = 0;

    if (OPENAI_API_KEY) {
      const oaRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: activeModel,
          temperature: Number(config.temperature || 0.35),
          max_tokens: 700,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: systemPrompt }, ...history],
        }),
      });
      const oaJson = await oaRes.json().catch(() => ({}));
      promptTokens = Number(oaJson?.usage?.prompt_tokens || 0);
      completionTokens = Number(oaJson?.usage?.completion_tokens || 0);
      const rawContent = oaJson?.choices?.[0]?.message?.content;
      if (rawContent) {
        try {
          const parsed = JSON.parse(rawContent);
          if (typeof parsed.reply === "string" && parsed.reply.trim()) {
            replyText = parsed.reply.trim();
          }
          if (Array.isArray(parsed.suggested_options)) {
            suggestedOptions = parsed.suggested_options
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
              .slice(0, 3);
          }
        } catch {
          replyText = rawContent;
        }
      }
    }

    const totalTokens = promptTokens + completionTokens;
    const costUsd = calculateCostUsd(activeModel, promptTokens, completionTokens);

    if (sessionId) {
      await supabase.from("descansoprenatal_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: replyText,
        recommended_articles: matched,
        recommended_products: recommendedProducts,
        suggested_options: suggestedOptions,
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        cost_usd: costUsd,
      });

      await supabase
        .from("descansoprenatal_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: currentMsgCount + 2,
          recommended_articles: matched,
          prompt_tokens: Number(sessionRow?.prompt_tokens || 0) + promptTokens,
          completion_tokens: Number(sessionRow?.completion_tokens || 0) + completionTokens,
          total_tokens: Number(sessionRow?.total_tokens || 0) + totalTokens,
          estimated_cost_usd: Number(
            (Number(sessionRow?.estimated_cost_usd || 0) + costUsd).toFixed(6)
          ),
          model_used: activeModel,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    if (totalTokens > 0) {
      await supabase.from("token_usage").insert({
        source: SOURCE_DOMAIN,
        content_type: "ai_chat",
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        estimated_cost_usd: costUsd,
      });
    }

    return jsonResp({
      session_id: sessionId,
      reply: replyText,
      recommended_articles: matched,
      recommended_products: recommendedProducts,
      suggested_options: suggestedOptions,
      model: activeModel,
    });
  } catch (err) {
    return jsonResp(
      {
        reply:
          "Tuvimos un inconveniente momentáneo al procesar tu consulta. Inténtalo nuevamente o explora nuestras guías desde el menú principal.",
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
        error: String(err),
      },
      200
    );
  }
});
