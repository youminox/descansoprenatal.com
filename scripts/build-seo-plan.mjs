#!/usr/bin/env node
/**
 * scripts/build-seo-plan.mjs
 * Normalizes, deduplicates (token-bag Jaccard < 0.5 vs WP and vs new), trims to exact
 * Wave 1 counts (360 informational + 120 transactional, 20 with requiresImage:true),
 * assigns relatedWpPaths (Tier A) & relatedNewSlugs, and writes data/seo-plan.json (1 object per line).
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const TOPICS_DIR = path.join(ROOT, "scripts", ".cache", "topics");
const WP_INV_PATH = path.join(ROOT, "data", "wp-migrated-urls.json");
const OUT_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const wpInv = JSON.parse(fs.readFileSync(WP_INV_PATH, "utf8"));
const wpPaths = new Set(wpInv.map((i) => i.path));
const wpTierA = wpInv.filter((i) => i.type === "post" && i.tier === "A");

const STOPWORDS = new Set(
  "de la el en y para que con los las un una del por como cual cuales que es se al tu mi lo su sus a o embarazo embarazada embarazadas guia completa mejores mejor comparativa comprar elegir cuales son durante".split(
    " "
  )
);

function normText(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(s) {
  return new Set(
    normText(s)
      .replace(/-/g, " ")
      .split(/\s+/)
      .filter((w) => (/^\d+$/.test(w) || w.length > 2) && !STOPWORDS.has(w))
  );
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter);
}

function cleanSlug(raw) {
  return normText(raw)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")
    .slice(0, 58)
    .replace(/-+$/, "");
}

function trimToMax(str, maxLen) {
  const s = (str || "").replace(/\s+/g, " ").trim();
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen);
  const lastSp = cut.lastIndexOf(" ");
  return (lastSp > Math.floor(maxLen * 0.6) ? cut.slice(0, lastSp) : cut)
    .replace(/[,:;|\-–]+$/, "")
    .trim();
}

function buildMetaTitle(title, used) {
  let base = trimToMax(title, 60);
  if (base.length < 44) {
    const withBrand = `${base} | Descanso Prenatal`;
    if (withBrand.length <= 60) base = withBrand;
    else if (base.length + 11 <= 60) base = `${base} — Guía útil`;
  }
  if (!used.has(base.toLowerCase())) {
    used.add(base.toLowerCase());
    return base;
  }
  let n = 2;
  while (true) {
    const tag = ` (${n})`;
    const cand = `${trimToMax(title, 60 - tag.length)}${tag}`;
    if (!used.has(cand.toLowerCase())) {
      used.add(cand.toLowerCase());
      return cand;
    }
    n++;
  }
}

function buildMetaDescription(item, used) {
  const base =
    item.type === "transactional"
      ? `Comparativa práctica sobre ${item.primaryKeyword}: analiza ventajas, características clave y qué modelo elegir según tu etapa y presupuesto.`
      : `Guía clara y actualizada sobre ${item.primaryKeyword}: respuesta directa, pasos prácticos, tabla resumen y preguntas frecuentes en español.`;
  let desc = trimToMax(base, 155);
  if (desc.length < 140) {
    desc = trimToMax(`${desc} Información verificada en Descanso Prenatal.`, 155);
  }
  if (!used.has(desc.toLowerCase())) {
    used.add(desc.toLowerCase());
    return desc;
  }
  let n = 2;
  while (true) {
    const suffix = ` Guía #${n}.`;
    const cand = `${trimToMax(desc, 155 - suffix.length)}${suffix}`;
    if (!used.has(cand.toLowerCase())) {
      used.add(cand.toLowerCase());
      return cand;
    }
    n++;
  }
}

// Precompute WP token sets for anti-cannibalization & relatedWpPaths matching
const wpTokenBank = wpInv
  .filter((i) => i.type === "post")
  .map((i) => ({
    path: i.path,
    category: i.category,
    tier: i.tier,
    titleToks: tokenize(i.cleanTitle),
    slugToks: tokenize(i.slug),
  }));

const wpTierABank = wpTokenBank.filter((w) => w.tier === "A");

const PREFERRED_WP_CATS = {
  "descanso-prenatal": ["consejos", "beneficios"],
  embarazo: ["curiosidades", "consejos", "beneficios"],
  parto: ["curiosidades", "consejos"],
  postparto: ["consejos", "cuidado", "beneficios"],
  lactancia: ["curiosidades", "beneficios", "consejos"],
  bebe: ["curiosidades", "consejos"],
  resenas: ["tipos-de-almohadas", "beneficios", "cuidado"],
};

function findRelatedWpPaths(itemCategory, kwTokens) {
  const pref = PREFERRED_WP_CATS[itemCategory] || ["consejos", "curiosidades"];
  const scored = wpTierABank.map((w) => {
    const sim = Math.max(jaccard(kwTokens, w.titleToks), jaccard(kwTokens, w.slugToks));
    const catBonus = pref.includes(w.category) ? 0.08 : 0;
    return { path: w.path, score: sim + catBonus };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((s) => s.path);
}

// Deterministic week-by-week 38 items (weeks 4..41)
const WEEK_HINTS = {
  4: "implantación, prueba de embarazo positiva y primeros síntomas",
  5: "desarrollo inicial del embrión y ácido fólico",
  6: "primer latido fetal y manejo de náuseas matutinas",
  7: "cambios hormonales, fatiga temprana y primera consulta",
  8: "primera ecografía prenatal y formación de extremidades",
  9: "crecimiento embrionario y cuidados digestivos",
  10: "transición a etapa fetal y análisis del primer trimestre",
  11: "tamizaje del primer trimestre y evolución del útero",
  12: "ecografía de translucencia nucal y cierre del primer trimestre",
  13: "inicio del segundo trimestre y recuperación de energía",
  14: "movimientos iniciales del bebé y cambios en la piel",
  15: "crecimiento abdominal y ropa cómoda sin presión",
  16: "cambios posturales y primeras señales de movimiento fetal",
  17: "circulación materna y prevención de mareos al incorporarse",
  18: "audición fetal y preparación de la ecografía morfológica",
  19: "dolor de ligamento redondo y estiramientos seguros",
  20: "mitad del embarazo y ecografía morfológica detallada",
  21: "patadas más claras y alimentación rica en hierro",
  22: "desarrollo sensorial del bebé y cuidado de piernas cansadas",
  23: "hinchazón leve de tobillos y control de presión arterial",
  24: "prueba de glucosa y signos de alarma en la semana 24",
  25: "crecimiento acelerado del abdomen y soporte lumbar diurno",
  26: "acidez gástrica y organización de comidas ligeras",
  27: "cierre del segundo trimestre y preparación de vacunas",
  28: "inicio del tercer trimestre y conteo de movimientos fetales",
  29: "contracciones de Braxton Hicks y control de anemia",
  30: "planificación del descanso prenatal y trámites laborales",
  31: "desarrollo cerebral del bebé y falta de aire leve",
  32: "posición cefálica, ecografía del tercer trimestre y bolso",
  33: "aumento de peso fetal y preparación del plan de parto",
  34: "maduración pulmonar y revisión de fecha probable de parto",
  35: "exudado estreptococo B y seguimiento obstétrico cercano",
  36: "descenso del bebé y diferencias entre falsa y real labor",
  37: "embarazo a término temprano y señales para ir a la clínica",
  38: "encajamiento fetal, tapón mucoso y calma antes del parto",
  39: "embarazo a término completo y preparación final en casa",
  40: "fecha probable de parto y qué esperar si aún no inicia",
  41: "embarazo prolongado, monitoreo fetal y opciones de inducción",
};

function buildWeekItems() {
  const out = [];
  for (let w = 4; w <= 41; w++) {
    const hint = WEEK_HINTS[w] || "desarrollo del bebé, síntomas y controles recomendados";
    const shortHint = hint.split(",")[0].trim();
    out.push({
      type: "informational",
      category: "embarazo",
      cluster: "embarazo-semanas",
      slug: `semana-${w}-de-embarazo`,
      title: `Semana ${w} de embarazo: ${shortHint}`,
      primaryKeyword: `semana ${w} de embarazo ${normText(shortHint)}`,
      secondaryKeywords: [
        `embarazo semana ${w}`,
        `sintomas semana ${w} de embarazo`,
        `desarrollo del bebe semana ${w}`,
      ],
      intent: `Guía completa de la semana ${w} de embarazo: ${hint}.`,
      amazonFocus: w >= 18 ? "almohada embarazo ergonomica" : "cuidados del embarazo",
    });
  }
  return out;
}

const COMMERCIAL_RE = /\b(mejores|mejor|comparativa|comprar|elegir|guia de compra|recomendados|recomendadas)\b/i;

const TARGETS = [
  { file: "descanso-prenatal.json", type: "informational", category: "descanso-prenatal", cluster: "descanso-prenatal", need: 90 },
  { file: "embarazo-salud.json", type: "informational", category: "embarazo", cluster: "embarazo-salud", need: 90 },
  { file: "parto.json", type: "informational", category: "parto", cluster: "parto", need: 35 },
  { file: "postparto.json", type: "informational", category: "postparto", cluster: "postparto", need: 30 },
  { file: "lactancia.json", type: "informational", category: "lactancia", cluster: "lactancia", need: 40 },
  { file: "bebe.json", type: "informational", category: "bebe", cluster: "bebe", need: 37 },
  { file: "resenas-almohadas.json", type: "transactional", category: "resenas", cluster: "almohadas-y-cojines", need: 20, images: 4 },
  { file: "resenas-lactancia.json", type: "transactional", category: "resenas", cluster: "lactancia-productos", need: 22, images: 4 },
  { file: "resenas-embarazo.json", type: "transactional", category: "resenas", cluster: "embarazo-productos", need: 18, images: 3 },
  { file: "resenas-bolso-postparto.json", type: "transactional", category: "resenas", cluster: "bolso-y-postparto", need: 15, images: 2 },
  { file: "resenas-sueno-bebe.json", type: "transactional", category: "resenas", cluster: "sueno-seguridad-bebe", need: 25, images: 4 },
  { file: "resenas-paseo.json", type: "transactional", category: "resenas", cluster: "paseo-y-transporte", need: 20, images: 3 },
];

const VISUAL_BRIEFS_BY_CLUSTER = {
  "almohadas-y-cojines": "plush ergonomic pregnancy pillow with soft removable organic cotton cover resting neatly on a sunlit linen bed",
  "lactancia-productos": "modern cordless electric breast pump and silicone nursing accessories arranged neatly on a warm wooden nursery tray",
  "embarazo-productos": "breathable maternity belly support belt and anti-burst birthing exercise ball in a serene pastel bedroom corner",
  "bolso-y-postparto": "structured neutral canvas hospital maternity backpack beside neatly folded newborn muslin swaddles and organizer pouches",
  "sueno-seguridad-bebe": "breathable mesh bedside co-sleeping bassinet and sleek handheld baby monitor screen beside a calm nursery bed",
  "paseo-y-transporte": "ergonomic woven baby carrier and compact folded travel stroller beside a bright minimalist home entryway",
};

const accepted = [];
const usedSlugs = new Set();
const usedKeywords = new Set();
const usedTitles = new Set();
const usedMetaTitles = new Set(wpInv.map((i) => (i.metaTitle || "").toLowerCase()));
const usedMetaDescs = new Set(wpInv.map((i) => (i.metaDescription || "").toLowerCase()));
const acceptedKwTokens = [];

function canAccept(item) {
  const slug = cleanSlug(item.slug);
  if (!slug || slug.length < 6) return { ok: false, reason: "bad-slug" };
  const urlPath = `/${item.category}/${slug}/`;
  if (wpPaths.has(urlPath)) return { ok: false, reason: "wp-path-collision" };
  if (usedSlugs.has(slug)) return { ok: false, reason: "dup-slug" };

  let kw = (item.primaryKeyword || "").trim();
  if (item.type === "transactional" && !COMMERCIAL_RE.test(normText(kw))) {
    kw = `mejores ${kw}`;
  }
  const kwNorm = normText(kw);
  if (!kwNorm || usedKeywords.has(kwNorm)) return { ok: false, reason: "dup-kw" };

  const titleClean = (item.title || "").replace(/\s+/g, " ").trim();
  if (!titleClean || usedTitles.has(normText(titleClean))) return { ok: false, reason: "dup-title" };

  // Exclude fetal dopplers explicitly
  if (/doppler\s*fetal/i.test(`${titleClean} ${kw} ${slug}`)) return { ok: false, reason: "banned-doppler" };

  const toks = tokenize(kw);
  if (toks.size < 1) return { ok: false, reason: "too-few-tokens" };

  // Anti-cannibalization against ALL WP posts (Jaccard < 0.5)
  for (const w of wpTokenBank) {
    if (jaccard(toks, w.titleToks) >= 0.5 || jaccard(toks, w.slugToks) >= 0.5) {
      return { ok: false, reason: `wp-overlap:${w.path}` };
    }
  }
  // Anti-cannibalization against all already accepted new items (Jaccard < 0.5)
  for (const prev of acceptedKwTokens) {
    if (jaccard(toks, prev.toks) >= 0.5) {
      return { ok: false, reason: `new-overlap:${prev.slug}` };
    }
  }

  return { ok: true, slug, kw, titleClean, toks };
}

function registerAccepted(base, check, requiresImage = false) {
  usedSlugs.add(check.slug);
  usedKeywords.add(normText(check.kw));
  usedTitles.add(normText(check.titleClean));
  acceptedKwTokens.push({ slug: check.slug, toks: check.toks });

  const metaTitle = buildMetaTitle(check.titleClean, usedMetaTitles);
  const metaDescription = buildMetaDescription(
    { ...base, primaryKeyword: check.kw },
    usedMetaDescs
  );
  const relatedWpPaths = findRelatedWpPaths(base.category, check.toks);

  accepted.push({
    id: "",
    type: base.type,
    category: base.category,
    cluster: base.cluster,
    slug: check.slug,
    primaryKeyword: check.kw,
    secondaryKeywords: Array.isArray(base.secondaryKeywords)
      ? base.secondaryKeywords.slice(0, 5)
      : [],
    intent: (base.intent || "").trim(),
    title: check.titleClean,
    metaTitle,
    metaDescription,
    relatedWpPaths,
    relatedNewSlugs: [],
    amazonFocus: base.amazonFocus || check.kw,
    minWords: base.type === "transactional" ? 1100 : 850,
    targetWords: base.type === "transactional" ? "1200-1800" : "900-1300",
    requiresImage,
    uniqueVisualBrief: requiresImage
      ? `${VISUAL_BRIEFS_BY_CLUSTER[base.cluster] || "maternity and baby care essential"}, specifically showcasing ${check.slug.replace(/-/g, " ")}`
      : null,
    country: base.country || null,
    status: "pending",
  });
}

// 1. Add deterministic 38 week-by-week items first
for (const wItem of buildWeekItems()) {
  const check = canAccept(wItem);
  if (!check.ok) {
    console.error("Failed week item:", wItem.slug, check.reason);
    process.exit(1);
  }
  registerAccepted(wItem, check, false);
}

// 2. Load each discovered cluster file
const shortages = [];
for (const t of TARGETS) {
  const fpath = path.join(TOPICS_DIR, t.file);
  if (!fs.existsSync(fpath)) {
    console.error("Missing topic candidate file:", fpath);
    process.exit(1);
  }
  const raw = JSON.parse(fs.readFileSync(fpath, "utf8"));
  const candidates = Array.isArray(raw.items) ? raw.items : [];
  let picked = 0;
  let imgPicked = 0;
  const imgGoal = t.images || 0;
  const rejectedReasons = {};

  for (const cand of candidates) {
    if (picked >= t.need) break;
    const item = {
      ...cand,
      type: t.type,
      category: t.category,
      cluster: t.cluster,
    };
    const check = canAccept(item);
    if (!check.ok) {
      const k = check.reason.split(":")[0];
      rejectedReasons[k] = (rejectedReasons[k] || 0) + 1;
      continue;
    }
    const wantImg = t.type === "transactional" && imgPicked < imgGoal;
    registerAccepted(item, check, wantImg);
    picked++;
    if (wantImg) imgPicked++;
  }

  console.log(
    `Cluster ${t.cluster}: picked ${picked}/${t.need} (images: ${imgPicked}/${imgGoal}, candidates: ${candidates.length}, rejected: ${JSON.stringify(rejectedReasons)})`
  );
  if (picked < t.need) {
    shortages.push({ cluster: t.cluster, file: t.file, picked, need: t.need, missing: t.need - picked });
  }
}

// 3. Assign IDs and relatedNewSlugs (ring within same cluster so 0 orphans)
const byCluster = new Map();
for (const item of accepted) {
  if (!byCluster.has(item.cluster)) byCluster.set(item.cluster, []);
  byCluster.get(item.cluster).push(item);
}

for (const [, list] of byCluster.entries()) {
  for (let i = 0; i < list.length; i++) {
    const rel = [];
    if (list.length > 1) rel.push(list[(i + 1) % list.length].slug);
    if (list.length > 2) rel.push(list[(i + 2) % list.length].slug);
    list[i].relatedNewSlugs = rel;
  }
}

// Sort so transactional with requiresImage=true come first (dp-0001..dp-0020), then interleave clusters
const imgFirst = accepted.filter((a) => a.requiresImage);
const rest = accepted.filter((a) => !a.requiresImage);

// Interleave remaining items across clusters so hubs grow evenly during Stage 2
const buckets = new Map();
for (const r of rest) {
  if (!buckets.has(r.cluster)) buckets.set(r.cluster, []);
  buckets.get(r.cluster).push(r);
}
const interleaved = [];
const keys = [...buckets.keys()];
let progressed = true;
while (progressed) {
  progressed = false;
  for (const k of keys) {
    const arr = buckets.get(k);
    if (arr.length > 0) {
      interleaved.push(arr.shift());
      progressed = true;
    }
  }
}

const finalPlan = [...imgFirst, ...interleaved];
finalPlan.forEach((item, idx) => {
  item.id = `dp-${String(idx + 1).padStart(4, "0")}`;
});

// Write 1 object per line
const lines = ["["];
finalPlan.forEach((item, idx) => {
  lines.push("  " + JSON.stringify(item) + (idx < finalPlan.length - 1 ? "," : ""));
});
lines.push("]");
fs.writeFileSync(OUT_PLAN_PATH, lines.join("\n") + "\n");

const infoCount = finalPlan.filter((i) => i.type === "informational").length;
const transCount = finalPlan.filter((i) => i.type === "transactional").length;
const imgCount = finalPlan.filter((i) => i.requiresImage).length;

console.log(`PLAN WRITTEN: total=${finalPlan.length} (info=${infoCount}, trans=${transCount}, requiresImage=${imgCount})`);
if (shortages.length > 0) {
  console.error("SHORTAGES:", JSON.stringify(shortages));
  process.exit(2);
}
