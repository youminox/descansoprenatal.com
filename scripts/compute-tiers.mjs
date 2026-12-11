#!/usr/bin/env node
/**
 * scripts/compute-tiers.mjs
 * Computes quality tiers A / B / C for the 674 migrated WordPress URLs
 * without breaking or removing any URL (every URL still renders 200 OK).
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const SITE_URL = "https://descansoprenatal.com";
const INV_PATH = path.join(ROOT, "data", "wp-migrated-urls.json");
const GSC_PATH = path.join(ROOT, "data", "gsc-pages.json");

const inventory = JSON.parse(fs.readFileSync(INV_PATH, "utf8"));
const gscPages = fs.existsSync(GSC_PATH) ? JSON.parse(fs.readFileSync(GSC_PATH, "utf8")) : [];

const gscMap = new Map();
for (const row of gscPages) {
  if (row.impressions > 0) {
    gscMap.set(row.path, { clicks: row.clicks || 0, impressions: row.impressions || 0 });
  }
}

const isProtected = (item) => gscMap.has(item.path);
const gscScore = (item) => {
  const g = gscMap.get(item.path);
  return g ? g.clicks * 1000 + g.impressions : 0;
};

// Leader comparator: protected (higher GSC score) > more words > older date
function compareLeaders(a, b) {
  const ga = gscScore(a);
  const gb = gscScore(b);
  if (ga !== gb) return gb - ga;
  if (a.words !== b.words) return b.words - a.words;
  return String(a.date).localeCompare(String(b.date));
}

const STOPWORDS = new Set(
  "de la el en y para que con los las un una del por como cómo qué es se al tu mi lo su sus a o embarazo embarazada embarazadas almohada almohadas guia guía completa descubre consejos mejores beneficios tips".split(
    " "
  )
);

function tokenize(str) {
  return new Set(
    (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w))
  );
}

function jaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const w of setA) if (setB.has(w)) inter++;
  return inter / (setA.size + setB.size - inter);
}

// Reset all to Tier A first
for (const item of inventory) {
  item.tier = "A";
  item.canonical = `${SITE_URL}${item.path}`;
  item.robots = "index, follow";
  item.canonicalTargetPath = null;
  item.tierReason = null;
  item.protectedByGsc = isProtected(item);
}

const posts = inventory.filter((i) => i.type === "post");
const byPath = new Map(inventory.map((i) => [i.path, i]));

// 1. Tier C — Matrix 125 posts: /tipos-de-almohadas/guia-completa-de-almohada-tipo-
const matrixPrefix = "/tipos-de-almohadas/guia-completa-de-almohada-tipo-";
const matrixGroups = new Map();
for (const p of posts) {
  if (p.path.startsWith(matrixPrefix)) {
    const rest = p.path.slice(matrixPrefix.length);
    const shapeToken = rest.split("-")[0] || "otro";
    if (!matrixGroups.has(shapeToken)) matrixGroups.set(shapeToken, []);
    matrixGroups.get(shapeToken).push(p);
  }
}

for (const [shape, group] of matrixGroups.entries()) {
  group.sort(compareLeaders);
  // Keep ONE leader per shape token (plus any GSC-protected URL) as A
  group.forEach((item, idx) => {
    if (idx === 0 || item.protectedByGsc) {
      item.tier = "A";
      item.tierReason = idx === 0 ? `matrix-leader:${shape}` : `gsc-protected`;
    } else {
      item.tier = "C";
      item.robots = "noindex, follow";
      item.canonical = `${SITE_URL}${item.path}`; // noindex keeps self canonical
      item.tierReason = `matrix-variant:${shape}`;
    }
  });
}

// 1b. Tier C — Second programmatic matrix: /tipos-de-almohadas/guia-completa-de-almohada-viscoelasticas-
const matrix2Prefix = "/tipos-de-almohadas/guia-completa-de-almohada-viscoelasticas-";
const matrix2Groups = new Map();
for (const p of posts) {
  if (p.tier === "C") continue;
  if (p.path.startsWith(matrix2Prefix)) {
    const rest = p.path.slice(matrix2Prefix.length);
    const attrToken = rest.split("-")[0] || "otro";
    if (!matrix2Groups.has(attrToken)) matrix2Groups.set(attrToken, []);
    matrix2Groups.get(attrToken).push(p);
  }
}

// Guard: preview how many would move to C so we don't push total A below 300
let previewDrop = 0;
for (const [, group] of matrix2Groups.entries()) {
  group.sort(compareLeaders);
  group.forEach((item, idx) => {
    if (idx > 0 && !item.protectedByGsc) previewDrop++;
  });
}

// 2. Tier C — Keyword-stuffed slugs containing -usando-tecnicas-como- / -con-ayuda-de- / -y-que-evitar-
const stuffedRe = /-(?:usando-tecnicas-como|con-ayuda-de|y-que-evitar)-/;
const stuffedGroups = new Map();
for (const p of posts) {
  if (p.tier === "C") continue;
  if (stuffedRe.test(p.slug)) {
    const markerIdx = p.slug.search(stuffedRe);
    let lead = p.slug.slice(0, markerIdx);
    lead = lead.replace(/^(?:como-)+/, "").replace(/^consejos-para-/, "");
    // Group by category + first 6 meaningful tokens of lead phrase
    const leadKey = `${p.category}::${lead.split("-").slice(0, 6).join("-")}`;
    if (!stuffedGroups.has(leadKey)) stuffedGroups.set(leadKey, []);
    stuffedGroups.get(leadKey).push(p);
  }
}

for (const [leadKey, group] of stuffedGroups.entries()) {
  group.sort(compareLeaders);
  group.forEach((item, idx) => {
    if (idx === 0 || item.protectedByGsc) {
      item.tier = "A";
      item.tierReason = idx === 0 ? `stuffed-leader:${leadKey}` : `gsc-protected`;
    } else {
      item.tier = "C";
      item.robots = "noindex, follow";
      item.canonical = `${SITE_URL}${item.path}`; // self canonical
      item.tierReason = `stuffed-variant:${leadKey}`;
    }
  });
}

// 3. Tier B — Exact -2 duplicates -> base slug
for (const p of posts) {
  if (p.tier === "C") continue;
  if (p.slug.endsWith("-2")) {
    const baseSlug = p.slug.slice(0, -2);
    const basePath = `/${p.category}/${baseSlug}/`;
    const baseItem = byPath.get(basePath);
    if (baseItem && baseItem.tier === "A" && !p.protectedByGsc) {
      p.tier = "B";
      p.robots = "index, follow";
      p.canonical = `${SITE_URL}${baseItem.path}`;
      p.canonicalTargetPath = baseItem.path;
      p.tierReason = `exact-dup-2->${baseItem.path}`;
    }
  }
}

// 4. Tier B — Remaining same-category near-duplicates (slug Jaccard >= 0.75 AND cleanTitle Jaccard >= 0.60)
const remainingA = posts.filter((p) => p.tier === "A");
const slugToks = new Map(remainingA.map((p) => [p.path, tokenize(p.slug.replace(/-/g, " "))]));
const titleToks = new Map(remainingA.map((p) => [p.path, tokenize(p.cleanTitle)]));

// Sort remainingA so leaders come first (compareLeaders)
const sortedA = [...remainingA].sort(compareLeaders);
for (let i = 0; i < sortedA.length; i++) {
  const leader = sortedA[i];
  if (leader.tier !== "A") continue;
  const sA = slugToks.get(leader.path);
  const tA = titleToks.get(leader.path);
  for (let j = i + 1; j < sortedA.length; j++) {
    const cand = sortedA[j];
    if (cand.tier !== "A") continue;
    if (cand.category !== leader.category) continue;
    if (cand.protectedByGsc) continue;
    const sJac = jaccard(sA, slugToks.get(cand.path));
    if (sJac < 0.75) continue;
    const tJac = jaccard(tA, titleToks.get(cand.path));
    if (tJac < 0.6) continue;
    cand.tier = "B";
    cand.robots = "index, follow";
    cand.canonical = `${SITE_URL}${leader.path}`;
    cand.canonicalTargetPath = leader.path;
    cand.tierReason = `near-dup(s=${sJac.toFixed(2)},t=${tJac.toFixed(2)})->${leader.path}`;
  }
}

// Apply second matrix (viscoelasticas) only if total A stays >= 300
const currentACount = inventory.filter((i) => i.tier === "A").length;
if (currentACount - previewDrop >= 300) {
  for (const [attr, group] of matrix2Groups.entries()) {
    group.sort(compareLeaders);
    group.forEach((item, idx) => {
      if (idx === 0 || item.protectedByGsc) {
        item.tier = "A";
        item.tierReason = idx === 0 ? `matrix2-leader:${attr}` : `gsc-protected`;
      } else {
        item.tier = "C";
        item.robots = "noindex, follow";
        item.canonical = `${SITE_URL}${item.path}`;
        item.tierReason = `matrix2-variant:${attr}`;
      }
    });
  }
} else {
  console.log(
    `SKIPPED matrix2 (viscoelasticas): would drop A from ${currentACount} to ${currentACount - previewDrop} (< 300)`
  );
}

// Verify zero B->B or B->C chains
for (const item of inventory) {
  if (item.tier === "B") {
    const target = byPath.get(item.canonicalTargetPath);
    if (!target || target.tier !== "A") {
      console.error("CHAIN DETECTED:", item.path, "->", item.canonicalTargetPath);
      process.exit(1);
    }
  }
}

// Persist updated inventory (1 object per line)
const invLines = ["["];
inventory.forEach((item, idx) => {
  invLines.push("  " + JSON.stringify(item) + (idx < inventory.length - 1 ? "," : ""));
});
invLines.push("]");
fs.writeFileSync(INV_PATH, invLines.join("\n") + "\n");

// Also update each content/wp/*.json with tier, canonical, robots, canonicalTargetPath
for (const item of posts) {
  const filePath = path.join(ROOT, "content", "wp", `${item.category}__${item.slug}.json`);
  if (fs.existsSync(filePath)) {
    const doc = JSON.parse(fs.readFileSync(filePath, "utf8"));
    doc.tier = item.tier;
    doc.canonical = item.canonical;
    doc.robots = item.robots;
    doc.canonicalTargetPath = item.canonicalTargetPath;
    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2));
  }
}

// Generate report
const summary = {
  total: inventory.length,
  posts: posts.length,
  pages: inventory.length - posts.length,
  byTier: { A: 0, B: 0, C: 0 },
  postsByTier: { A: 0, B: 0, C: 0 },
  byCategory: {},
  gscProtectedCount: inventory.filter((i) => i.protectedByGsc).length,
  tierBList: [],
  tierCList: [],
};

for (const item of inventory) {
  summary.byTier[item.tier]++;
  if (item.type === "post") {
    summary.postsByTier[item.tier]++;
    if (!summary.byCategory[item.category]) {
      summary.byCategory[item.category] = { A: 0, B: 0, C: 0, total: 0 };
    }
    summary.byCategory[item.category][item.tier]++;
    summary.byCategory[item.category].total++;
  }
  if (item.tier === "B") {
    summary.tierBList.push({
      path: item.path,
      canonicalTargetPath: item.canonicalTargetPath,
      reason: item.tierReason,
    });
  } else if (item.tier === "C") {
    summary.tierCList.push({
      path: item.path,
      reason: item.tierReason,
    });
  }
}

fs.writeFileSync(path.join(ROOT, "data", "index-tiers-report.json"), JSON.stringify(summary, null, 2) + "\n");

console.log("TIER SUMMARY:", JSON.stringify({
  total: summary.total,
  byTier: summary.byTier,
  postsByTier: summary.postsByTier,
  byCategory: summary.byCategory,
  gscProtectedCount: summary.gscProtectedCount,
}, null, 2));

if (summary.byTier.A < 300 || summary.byTier.A > 560) {
  console.error(`RE-PLAN TRIGGER: Tier A count (${summary.byTier.A}) outside expected range 300..560`);
  process.exit(2);
}
