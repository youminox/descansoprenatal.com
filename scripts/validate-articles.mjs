#!/usr/bin/env node
/**
 * scripts/validate-articles.mjs
 * Audits generated articles in content/new/*.json against strict editorial, SEO,
 * YMYL, and anti-AI-cliche standards.
 * Usage:
 *   node scripts/validate-articles.mjs             (validates all files in content/new/)
 *   node scripts/validate-articles.mjs --slugs a,b (validates specific slugs)
 */
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

const ROOT = process.cwd();
const NEW_DIR = path.join(ROOT, "content", "new");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const WP_INV_PATH = path.join(ROOT, "data", "wp-migrated-urls.json");

const plan = fs.existsSync(PLAN_PATH) ? JSON.parse(fs.readFileSync(PLAN_PATH, "utf8")) : [];
const planBySlug = new Map(plan.map((p) => [p.slug, p]));
const wpInv = JSON.parse(fs.readFileSync(WP_INV_PATH, "utf8"));

const validPaths = new Set([
  "/",
  "/herramientas/",
  "/herramientas/calculadora-semanas-de-embarazo/",
  "/herramientas/calculadora-descanso-prenatal/",
  "/herramientas/encuentra-tu-almohada/",
  "/sobre-nosotros/",
  "/aviso-medico-laboral/",
  "/aviso-de-afiliados/",
  ...wpInv.map((i) => i.path),
  ...plan.map((p) => `/${p.category}/${p.slug}/`),
  ...["descanso-prenatal", "resenas", "embarazo", "tipos-de-almohadas", "consejos", "parto", "postparto", "lactancia", "bebe", "curiosidades", "cuidado", "beneficios"].map(
    (c) => `/category/${c}/`
  ),
]);

const BANNED_PHRASES = [
  "en el mundo actual",
  "sumérgete",
  "sumergete",
  "en conclusión",
  "en conclusion",
  "ya seas madre primeriza o experta",
  "es crucial destacar",
  "en resumen",
  "no es ningún secreto",
  "no es ningun secreto",
  "cabe destacar",
];

function stripTags(html) {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countWords(text) {
  const c = (text || "").replace(/[^\p{L}\p{N}\s'-]/gu, " ").trim();
  return c ? c.split(/\s+/).filter(Boolean).length : 0;
}

export function validateOne(doc, planItem) {
  const errs = [];
  if (!doc || typeof doc !== "object") return { ok: false, errors: ["Invalid JSON object"], words: 0 };

  const type = doc.type || planItem?.type || "informational";
  const category = doc.category || planItem?.category || "";

  // Aggregate visible prose words across all rendered sections
  const productText = Array.isArray(doc.products)
    ? doc.products
        .map((p) =>
          [
            p.name,
            p.brand,
            p.bestFor,
            ...(p.keySpecs || []),
            ...(p.pros || []),
            ...(p.cons || []),
          ].join(" ")
        )
        .join(" ")
    : "";
  const compText =
    doc.comparison && Array.isArray(doc.comparison.rows)
      ? [...(doc.comparison.columns || []), ...doc.comparison.rows.flat()].join(" ")
      : "";
  const faqText = Array.isArray(doc.faqs) ? doc.faqs.map((f) => `${f.q} ${f.a}`).join(" ") : "";
  const kpText = Array.isArray(doc.keyPoints) ? doc.keyPoints.join(" ") : "";

  const fullVisibleText = [
    doc.quickAnswer || "",
    kpText,
    stripTags(doc.bodyHtml || ""),
    compText,
    productText,
    stripTags(doc.buyingGuideHtml || ""),
    faqText,
  ].join(" ");

  const words = countWords(fullVisibleText);
  const minWords = type === "transactional" ? 1100 : 850;
  if (words < minWords) errs.push(`Word count too low: ${words} < ${minWords}`);

  const qaWords = countWords(doc.quickAnswer || "");
  if (qaWords < 30 || qaWords > 85) {
    errs.push(`quickAnswer word count ${qaWords} outside 30..85`);
  }

  const headings = (doc.bodyHtml || "").match(/<h[23]\b/gi) || [];
  if (headings.length < 4 || headings.length > 12) {
    errs.push(`H2/H3 count in bodyHtml is ${headings.length} (expected 4..12)`);
  }

  const hasTableOrList =
    /<(table|ul|ol)\b/i.test(doc.bodyHtml || "") ||
    Boolean(doc.comparison?.rows?.length);
  if (!hasTableOrList) errs.push("Missing HTML table or structured list");

  if (!Array.isArray(doc.faqs) || doc.faqs.length !== 3) {
    errs.push(`Expected exactly 3 FAQs, got ${doc.faqs?.length || 0}`);
  }

  if (
    ["descanso-prenatal", "embarazo", "parto", "postparto", "lactancia", "bebe"].includes(category)
  ) {
    if (!Array.isArray(doc.sources) || doc.sources.length === 0) {
      errs.push("Missing official sources[] for labor/health category");
    }
  }

  // Check banned AI phrases
  const lower = fullVisibleText.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) errs.push(`Contains banned AI phrase: "${phrase}"`);
  }

  // Check meta lengths
  if (!doc.metaTitle || doc.metaTitle.length > 65) {
    errs.push(`Invalid metaTitle length (${doc.metaTitle?.length || 0})`);
  }
  if (!doc.metaDescription || doc.metaDescription.length < 120 || doc.metaDescription.length > 165) {
    errs.push(`Invalid metaDescription length (${doc.metaDescription?.length || 0})`);
  }

  // No <img> inside bodyHtml
  if (/<img\b/i.test(doc.bodyHtml || "")) {
    errs.push("bodyHtml must not contain raw <img> tags");
  }
  if (!planItem?.requiresImage && doc.image) {
    errs.push("Article without requiresImage=true must not define doc.image");
  }

  // Check internal links in bodyHtml + buyingGuideHtml
  const htmlAll = `${doc.bodyHtml || ""} ${doc.buyingGuideHtml || ""}`;
  const hrefs = [...htmlAll.matchAll(/href=["'](\/[^"'#?]+)["']/gi)].map((m) =>
    m[1].endsWith("/") ? m[1] : m[1] + "/"
  );
  const badHrefs = hrefs.filter((h) => !validPaths.has(h));
  if (badHrefs.length > 0) {
    errs.push(`Broken internal links: ${badHrefs.slice(0, 3).join(", ")}`);
  }
  if (planItem?.relatedWpPaths?.length >= 2) {
    const wpSet = new Set(wpInv.map((i) => i.path));
    const wpLinked = new Set(hrefs.filter((h) => wpSet.has(h)));
    if (wpLinked.size < 2) {
      errs.push(`Expected >= 2 internal links to WP posts in bodyHtml, got ${wpLinked.size}`);
    }
  }

  // Transactional specific checks
  if (type === "transactional") {
    if (!doc.comparison || !Array.isArray(doc.comparison.rows) || doc.comparison.rows.length < 4) {
      errs.push("Transactional article needs comparison table with >= 4 rows");
    }
    if (!Array.isArray(doc.products) || doc.products.length < 4 || doc.products.length > 6) {
      errs.push(`Transactional article needs 4..6 products, got ${doc.products?.length || 0}`);
    } else {
      for (const p of doc.products) {
        if (!p.name || !p.amazonQueryES || !p.amazonQueryUS) {
          errs.push(`Product missing name or amazonQueryES/US: ${p?.name}`);
        }
      }
    }
    const bgWords = countWords(stripTags(doc.buyingGuideHtml || ""));
    if (bgWords < 140) errs.push(`buyingGuideHtml too short (${bgWords} words)`);
    // Prohibit hardcoded prices/stars in transactional prose
    if (/\$\s?\d+|\d+\s?€|\b\d\.\d\s*estrellas\b/i.test(fullVisibleText)) {
      errs.push("Transactional article contains hardcoded price or star rating");
    }
  }

  return { ok: errs.length === 0, errors: errs, words };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!fs.existsSync(NEW_DIR)) {
    console.log("No content/new directory yet.");
    process.exit(0);
  }
  const slugsArgIdx = process.argv.indexOf("--slugs");
  const filterSlugs =
    slugsArgIdx >= 0 ? new Set(process.argv[slugsArgIdx + 1].split(",").filter(Boolean)) : null;

  const files = fs
    .readdirSync(NEW_DIR)
    .filter((f) => f.endsWith(".json"))
    .filter((f) => !filterSlugs || filterSlugs.has(f.replace(/\.json$/, "")));

  let passed = 0;
  let failed = 0;
  const failures = [];
  for (const f of files) {
    const slug = f.replace(/\.json$/, "");
    const doc = JSON.parse(fs.readFileSync(path.join(NEW_DIR, f), "utf8"));
    const res = validateOne(doc, planBySlug.get(slug));
    if (res.ok) {
      passed++;
    } else {
      failed++;
      failures.push({ slug, words: res.words, errors: res.errors });
    }
  }

  console.log(`ARTICLE VALIDATION: passed=${passed}, failed=${failed}, total=${files.length}`);
  if (failed > 0) {
    failures.slice(0, 20).forEach((f) => console.error(`FAIL ${f.slug} (${f.words}w): ${f.errors.join("; ")}`));
    process.exit(1);
  }
}
