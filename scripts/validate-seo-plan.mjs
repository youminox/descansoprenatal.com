#!/usr/bin/env node
/**
 * scripts/validate-seo-plan.mjs
 * Enforces strict anti-cannibalization, exact counts (360 info / 120 trans / 20 images),
 * 0 WP collisions, Jaccard < 0.5, commercial modifiers, Tier-A relatedWpPaths, and 0 orphans.
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const WP_INV_PATH = path.join(ROOT, "data", "wp-migrated-urls.json");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const wpInv = JSON.parse(fs.readFileSync(WP_INV_PATH, "utf8"));

const wpPaths = new Set(wpInv.map((i) => i.path));
const wpTierASet = new Set(wpInv.filter((i) => i.tier === "A").map((i) => i.path));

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

const errors = [];

const info = plan.filter((i) => i.type === "informational");
const trans = plan.filter((i) => i.type === "transactional");
const imgs = plan.filter((i) => i.requiresImage === true);

if (info.length !== 360) errors.push(`Expected 360 informational, got ${info.length}`);
if (trans.length !== 120) errors.push(`Expected 120 transactional, got ${trans.length}`);
if (imgs.length !== 20) errors.push(`Expected 20 requiresImage, got ${imgs.length}`);
if (imgs.some((i) => i.type !== "transactional")) {
  errors.push("Some requiresImage item is not transactional");
}

const seenSlugs = new Set();
const seenKws = new Set();
const seenTitles = new Set();
const seenMetaTitles = new Set();
const seenMetaDescs = new Set();

const wpToks = wpInv
  .filter((i) => i.type === "post")
  .map((i) => ({
    path: i.path,
    titleToks: tokenize(i.cleanTitle),
    slugToks: tokenize(i.slug),
  }));

const commercialRe = /\b(mejores|mejor|comparativa|comprar|elegir|guia de compra|recomendados|recomendadas)\b/i;

const newToks = [];
const allSlugs = new Set(plan.map((i) => i.slug));
const inboundCount = new Map(plan.map((i) => [i.slug, 0]));

for (const item of plan) {
  const urlPath = `/${item.category}/${item.slug}/`;
  if (wpPaths.has(urlPath)) errors.push(`WP path collision: ${urlPath}`);
  if (!/^[a-z0-9-]+$/.test(item.slug) || item.slug.length > 60) {
    errors.push(`Invalid slug: ${item.slug}`);
  }
  if (seenSlugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  seenSlugs.add(item.slug);

  const kwNorm = normText(item.primaryKeyword);
  if (seenKws.has(kwNorm)) errors.push(`Duplicate keyword: ${item.primaryKeyword}`);
  seenKws.add(kwNorm);

  const tNorm = normText(item.title);
  if (seenTitles.has(tNorm)) errors.push(`Duplicate title: ${item.title}`);
  seenTitles.add(tNorm);

  if (seenMetaTitles.has(item.metaTitle.toLowerCase())) {
    errors.push(`Duplicate metaTitle: ${item.metaTitle}`);
  }
  seenMetaTitles.add(item.metaTitle.toLowerCase());
  if (item.metaTitle.length > 60) {
    errors.push(`metaTitle > 60 (${item.metaTitle.length}): ${item.slug}`);
  }

  if (seenMetaDescs.has(item.metaDescription.toLowerCase())) {
    errors.push(`Duplicate metaDescription: ${item.slug}`);
  }
  seenMetaDescs.add(item.metaDescription.toLowerCase());
  if (item.metaDescription.length < 135 || item.metaDescription.length > 155) {
    errors.push(`metaDescription length ${item.metaDescription.length} out of range: ${item.slug}`);
  }

  if (item.type === "transactional" && !commercialRe.test(normText(item.primaryKeyword))) {
    errors.push(`Transactional item missing commercial modifier: ${item.slug} (${item.primaryKeyword})`);
  }

  for (const wpP of item.relatedWpPaths || []) {
    if (!wpTierASet.has(wpP)) {
      errors.push(`relatedWpPath not Tier A: ${item.slug} -> ${wpP}`);
    }
  }

  for (const relS of item.relatedNewSlugs || []) {
    if (!allSlugs.has(relS)) errors.push(`Unknown relatedNewSlug: ${item.slug} -> ${relS}`);
    else inboundCount.set(relS, (inboundCount.get(relS) || 0) + 1);
  }

  const toks = tokenize(item.primaryKeyword);
  for (const w of wpToks) {
    const j1 = jaccard(toks, w.titleToks);
    const j2 = jaccard(toks, w.slugToks);
    if (j1 >= 0.5 || j2 >= 0.5) {
      errors.push(`WP overlap >= 0.5: ${item.slug} vs ${w.path} (${Math.max(j1, j2).toFixed(2)})`);
      break;
    }
  }
  for (const prev of newToks) {
    const j = jaccard(toks, prev.toks);
    if (j >= 0.5) {
      errors.push(`New overlap >= 0.5: ${item.slug} vs ${prev.slug} (${j.toFixed(2)})`);
      break;
    }
  }
  newToks.push({ slug: item.slug, toks });
}

const orphans = [...inboundCount.entries()].filter(([, c]) => c === 0).map(([s]) => s);
if (orphans.length > 0) errors.push(`Orphan new slugs (${orphans.length}): ${orphans.slice(0, 5).join(", ")}`);

if (errors.length > 0) {
  console.error(`VALIDATION FAILED with ${errors.length} error(s):`);
  errors.slice(0, 30).forEach((e) => console.error(" -", e));
  process.exit(1);
}

console.log(
  `SEO PLAN VALIDATED OK: total=${plan.length} (info=${info.length}, trans=${trans.length}, requiresImage=${imgs.length}, orphans=0, collisions=0)`
);
