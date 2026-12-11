#!/usr/bin/env node
/**
 * scripts/build-index.mjs
 * Rebuilds lightweight data/articles-index.json and public/search-index.json
 * from content/wp/*.json + content/new/*.json + data/wp-images.json.
 * Computes bidirectional internal links between WP Tier-A posts and new articles.
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const SITE_URL = "https://descansoprenatal.com";
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");
const WP_IMAGES_PATH = path.join(ROOT, "data", "wp-images.json");
const OUT_INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const OUT_SEARCH_PATH = path.join(ROOT, "public", "search-index.json");
const MAX_IMG_BYTES = 100 * 1024;

const CATEGORY_NAMES = {
  "descanso-prenatal": "Descanso Prenatal y Licencias",
  embarazo: "Embarazo y Semanas",
  parto: "Parto y Preparación",
  postparto: "Postparto y Recuperación",
  lactancia: "Lactancia Materna",
  bebe: "Cuidados del Bebé",
  resenas: "Comparativas y Reseñas",
  consejos: "Consejos de Sueño y Bienestar en el Embarazo",
  "tipos-de-almohadas": "Tipos de Almohadas",
  curiosidades: "Curiosidades",
  cuidado: "Cuidado y Mantenimiento",
  beneficios: "Beneficios y Usos",
};

const wpImages = fs.existsSync(WP_IMAGES_PATH)
  ? JSON.parse(fs.readFileSync(WP_IMAGES_PATH, "utf8"))
  : {};

function calcReadTime(words) {
  const mins = Math.max(2, Math.round((words || 500) / 210));
  return `${mins} min`;
}

function resolveVerifiedWebp(srcPath, fallbackAlt) {
  if (!srcPath) return null;
  // Check if it's a WP legacy image
  if (wpImages[srcPath]) {
    const info = wpImages[srcPath];
    const abs = path.join(PUBLIC_DIR, decodeURIComponent(info.webp).replace(/^\/+/, ""));
    if (fs.existsSync(abs)) {
      const st = fs.statSync(abs);
      if (st.size > 0 && st.size < MAX_IMG_BYTES) {
        return {
          src: info.webp,
          width: info.width,
          height: info.height,
          bytes: st.size,
          alt: fallbackAlt,
        };
      }
    }
  }
  // Check direct public .webp path
  if (srcPath.endsWith(".webp")) {
    const abs = path.join(PUBLIC_DIR, decodeURIComponent(srcPath).replace(/^\/+/, ""));
    if (fs.existsSync(abs)) {
      const st = fs.statSync(abs);
      if (st.size > 0 && st.size < MAX_IMG_BYTES) {
        return {
          src: srcPath,
          width: 840,
          height: 560,
          bytes: st.size,
          alt: fallbackAlt,
        };
      }
    }
  }
  return null;
}

const entries = [];

// 1. Load WordPress posts
if (fs.existsSync(WP_DIR)) {
  const wpFiles = fs.readdirSync(WP_DIR).filter((f) => f.endsWith(".json")).sort();
  for (const file of wpFiles) {
    const doc = JSON.parse(fs.readFileSync(path.join(WP_DIR, file), "utf8"));
    const img = resolveVerifiedWebp(doc.featuredImage, doc.title);
    entries.push({
      id: `wp-${doc.wpId}`,
      source: "wordpress",
      file: `content/wp/${file}`,
      type: "informational",
      path: doc.path,
      slug: doc.slug,
      category: doc.category,
      categoryName: CATEGORY_NAMES[doc.category] || doc.categoryName || doc.category,
      cluster: doc.category,
      title: doc.title,
      metaTitle: doc.metaTitle,
      metaDescription: doc.metaDescription,
      excerpt: doc.excerpt,
      datePublished: doc.datePublished,
      dateModified: doc.dateModified,
      words: doc.words || 0,
      readTime: calcReadTime(doc.words),
      tier: doc.tier || "A",
      canonical: doc.canonical || `${SITE_URL}${doc.path}`,
      robots: doc.robots || "index, follow",
      canonicalTargetPath: doc.canonicalTargetPath || null,
      requiresImage: false,
      image: img,
      relatedPaths: [],
    });
  }
}

// 2. Load new articles
if (fs.existsSync(NEW_DIR)) {
  const newFiles = fs.readdirSync(NEW_DIR).filter((f) => f.endsWith(".json")).sort();
  for (const file of newFiles) {
    const doc = JSON.parse(fs.readFileSync(path.join(NEW_DIR, file), "utf8"));
    const urlPath = `/${doc.category}/${doc.slug}/`;
    let img = null;
    if (doc.image?.src) {
      const checked = resolveVerifiedWebp(doc.image.src, doc.image.alt || doc.title);
      if (checked) {
        img = {
          src: checked.src,
          width: doc.image.width || checked.width,
          height: doc.image.height || checked.height,
          bytes: checked.bytes,
          alt: doc.image.alt || doc.title,
        };
      }
    }
    entries.push({
      id: doc.id,
      source: "new",
      file: `content/new/${file}`,
      type: doc.type || "informational",
      path: urlPath,
      slug: doc.slug,
      category: doc.category,
      categoryName: CATEGORY_NAMES[doc.category] || doc.category,
      cluster: doc.cluster || doc.category,
      title: doc.title,
      metaTitle: doc.metaTitle,
      metaDescription: doc.metaDescription,
      excerpt: doc.quickAnswer || doc.metaDescription,
      datePublished: doc.datePublished,
      dateModified: doc.dateModified || doc.datePublished,
      words: doc.words || 0,
      readTime: calcReadTime(doc.words),
      tier: "A",
      canonical: `${SITE_URL}${urlPath}`,
      robots: "index, follow",
      canonicalTargetPath: null,
      requiresImage: Boolean(doc.requiresImage && img),
      image: img,
      relatedPaths: Array.isArray(doc.internalLinks) ? doc.internalLinks.slice(0, 6) : [],
    });
  }
}

// 3. Compute bidirectional relatedPaths for every article (4 links per article)
// Tier-A WP posts should link to related new articles AND same-category WP Tier-A posts.
// New articles link to related WP Tier-A posts AND same-cluster new articles (zero orphans).
const tierA = entries.filter((e) => e.tier === "A");
const byPath = new Map(entries.map((e) => [e.path, e]));

const tierAByCategory = new Map();
const newByCluster = new Map();
const newTierA = tierA.filter((e) => e.source === "new");
const wpTierA = tierA.filter((e) => e.source === "wordpress");

for (const e of tierA) {
  if (!tierAByCategory.has(e.category)) tierAByCategory.set(e.category, []);
  tierAByCategory.get(e.category).push(e);
  if (e.source === "new") {
    if (!newByCluster.has(e.cluster)) newByCluster.set(e.cluster, []);
    newByCluster.get(e.cluster).push(e);
  }
}

// Map WP categories to complementary new categories so WP articles inject equity into new articles
const WP_TO_NEW_CATS = {
  "tipos-de-almohadas": ["resenas", "embarazo"],
  consejos: ["embarazo", "descanso-prenatal", "resenas"],
  curiosidades: ["embarazo", "bebe", "parto"],
  cuidado: ["resenas", "postparto"],
  beneficios: ["resenas", "descanso-prenatal", "embarazo"],
};

function hashInt(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// First ensure every new article gets inbound links in a ring within its category/cluster
for (const [, list] of tierAByCategory.entries()) {
  list.sort((a, b) => a.slug.localeCompare(b.slug));
}

for (const e of entries) {
  const chosen = [];
  const seen = new Set([e.path]);

  const add = (p) => {
    if (!p || seen.has(p)) return;
    const target = byPath.get(p);
    if (!target || target.tier !== "A") return;
    seen.add(p);
    chosen.push(p);
  };

  // Keep valid pre-declared relatedPaths first (up to 2)
  for (const p of e.relatedPaths || []) {
    if (chosen.length >= 2) break;
    add(p);
  }

  // Same-category ring neighbors (guarantees zero orphans & shallow crawl depth)
  const catList = tierAByCategory.get(e.category) || [];
  if (catList.length > 1) {
    const idx = catList.findIndex((x) => x.path === e.path);
    const baseIdx = idx >= 0 ? idx : hashInt(e.path) % catList.length;
    add(catList[(baseIdx + 1) % catList.length].path);
    add(catList[(baseIdx + 2) % catList.length].path);
  }

  // Cross-link WP <-> New
  if (e.source === "wordpress" && newTierA.length > 0) {
    const prefCats = WP_TO_NEW_CATS[e.category] || ["resenas", "descanso-prenatal"];
    const pool = newTierA.filter((n) => prefCats.includes(n.category));
    const srcPool = pool.length > 0 ? pool : newTierA;
    const h = hashInt(e.path);
    add(srcPool[h % srcPool.length].path);
    if (srcPool.length > 1) add(srcPool[(h + 7) % srcPool.length].path);
  } else if (e.source === "new" && wpTierA.length > 0) {
    const h = hashInt(e.path);
    add(wpTierA[h % wpTierA.length].path);
  }

  // Fill up to 4 from same category or global tierA
  if (chosen.length < 4 && catList.length > 1) {
    const h = hashInt(e.path + "fill");
    for (let k = 0; k < catList.length && chosen.length < 4; k++) {
      add(catList[(h + k) % catList.length].path);
    }
  }
  if (chosen.length < 4 && tierA.length > 1) {
    const h = hashInt(e.path + "global");
    for (let k = 0; k < tierA.length && chosen.length < 4; k++) {
      add(tierA[(h + k) % tierA.length].path);
    }
  }

  e.relatedPaths = chosen.slice(0, 4);
}

// Sort entries newest modified/published first (new articles first when same date)
entries.sort((a, b) => {
  if (a.source !== b.source) return a.source === "new" ? -1 : 1;
  return String(b.datePublished).localeCompare(String(a.datePublished));
});

fs.writeFileSync(OUT_INDEX_PATH, JSON.stringify(entries, null, 2) + "\n");

// Lightweight category -> maxPage map for src/proxy.ts (10 posts per page over all entries)
const POSTS_PER_HUB_PAGE = 10;
const catTotals = new Map();
for (const e of entries) {
  catTotals.set(e.category, (catTotals.get(e.category) || 0) + 1);
}
const categoryPageCounts = {};
for (const catSlug of Object.keys(CATEGORY_NAMES)) {
  categoryPageCounts[catSlug] = Math.max(1, Math.ceil((catTotals.get(catSlug) || 0) / POSTS_PER_HUB_PAGE));
}
fs.writeFileSync(
  path.join(ROOT, "data", "category-page-counts.json"),
  JSON.stringify(categoryPageCounts, null, 2) + "\n"
);

// Lightweight search index (Tier A only)
const searchIndex = entries
  .filter((e) => e.tier === "A")
  .map((e) => ({
    t: e.title,
    p: e.path,
    c: e.categoryName,
    cs: e.category,
    y: e.type,
  }));
fs.mkdirSync(path.dirname(OUT_SEARCH_PATH), { recursive: true });
fs.writeFileSync(OUT_SEARCH_PATH, JSON.stringify(searchIndex));

const stats = {
  total: entries.length,
  wp: entries.filter((e) => e.source === "wordpress").length,
  new: entries.filter((e) => e.source === "new").length,
  tierA: entries.filter((e) => e.tier === "A").length,
  withVerifiedWebp: entries.filter((e) => Boolean(e.image)).length,
  newWithImage: entries.filter((e) => e.source === "new" && Boolean(e.image)).length,
};
console.log("INDEX BUILT:", JSON.stringify(stats));
