#!/usr/bin/env node
/**
 * scripts/wp-extract.mjs
 * Extracts 100% of published posts, pages, categories, and attachments from
 * descansoprenatal.WordPress.2026-12-11.xml with strict 1:1 URL preservation.
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const XML_PATH = path.join(ROOT, "descansoprenatal.WordPress.2026-12-11.xml");
const SITE_URL = "https://descansoprenatal.com";

if (!fs.existsSync(XML_PATH)) {
  console.error("XML file not found:", XML_PATH);
  process.exit(1);
}

const xml = fs.readFileSync(XML_PATH, "utf8");

function stripCdata(s) {
  if (!s) return "";
  return s.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
}

function getTag(block, tagName) {
  const re = new RegExp(`<${tagName}>([\\s\\S]*?)<\\/${tagName}>`);
  const m = block.match(re);
  return m ? stripCdata(m[1]) : "";
}

function decodeHtmlEntities(str) {
  if (!str) return "";
  return str
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8217;/g, "’")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&#038;/g, "&")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function slugifyHeading(text) {
  return decodeHtmlEntities(text)
    .replace(/<[^>]+>/g, "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72) || "seccion";
}

function cleanTitleText(raw) {
  let t = decodeHtmlEntities(raw || "").trim();
  // Remove AI junk prefixes like 'Título SEO: "...' or 'Título SEO sugerido: "...'
  t = t.replace(/^T[ií]tulo\s+SEO(\s+sugerido)?\s*:\s*/i, "");
  // Remove leading/trailing unmatched quotes or wrapping quotes
  t = t.replace(/^["'«»“”]+/, "").replace(/["'«»“”]+$/, "").trim();
  // Clean stray internal unmatched quotes if odd count
  const quoteCount = (t.match(/"/g) || []).length;
  if (quoteCount % 2 === 1) t = t.replace(/"/g, "");
  // Clean 2023 year stamps
  t = t
    .replace(/\bGu[ií]a\s+2023\s*:\s*/gi, "")
    .replace(/\bGu[ií]a\s+Completa\s+2023\b/gi, "Guía Completa")
    .replace(/\s*\|\s*Gu[ií]a\s+2023\b/gi, "")
    .replace(/\s*[-–|]\s*2023\b/gi, "")
    .replace(/\b2023\b/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*[:|\-–]\s*$/, "")
    .trim();
  // Collapse exact doubled titles ("X X" -> "X")
  const words = t.split(" ").filter(Boolean);
  const n = words.length;
  if (n > 2 && n % 2 === 0 && words.slice(0, n / 2).join(" ") === words.slice(n / 2).join(" ")) {
    t = words.slice(0, n / 2).join(" ");
  }
  return t;
}

function stripTags(html) {
  return decodeHtmlEntities(
    (html || "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function countWords(text) {
  const cleaned = text.replace(/[^\p{L}\p{N}\s'-]/gu, " ").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function cleanContentHtml(rawHtml) {
  let html = rawHtml || "";

  // 1. Strip Gutenberg comments and orbital cluster blocks
  html = html.replace(/<!--\s*\/?wp:[\s\S]*?-->/g, "");

  // 2. Convert [aib_post_related ...] shortcodes into clean semantic aside cards
  html = html.replace(/\[aib_post_related([^\]]*)\]/gi, (_, attrs) => {
    const urlM = attrs.match(/url=['"]([^'"]+)['"]/i);
    const titleM = attrs.match(/title=['"]([^'"]+)['"]/i);
    const relM = attrs.match(/relatedtext=['"]([^'"]+)['"]/i);
    if (!urlM) return "";
    let url = urlM[1].trim();
    if (url.startsWith(SITE_URL)) url = url.slice(SITE_URL.length);
    if (!url.startsWith("/")) url = "/" + url;
    if (!url.endsWith("/")) url = url + "/";
    const rawRelTitle = titleM ? titleM[1] : "Artículo relacionado";
    const cleanRelTitle = cleanTitleText(rawRelTitle) || "Ver guía relacionada";
    const label = (relM ? relM[1] : "Quizás también te interese:").trim();
    const escTitle = cleanRelTitle.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return `\n<aside class="related-inline"><span>${label}</span> <a href="${url}">${escTitle}</a></aside>\n`;
  });

  // 3. Remove any remaining unknown WordPress [shortcodes]
  html = html.replace(/\[\/?[a-zA-Z0-9_-]+(?:\s+[^\]]*)?\]/g, "");

  // 4. Convert stray markdown **bold** into <strong>
  html = html.replace(/\*\*([^*\n<>]{2,140})\*\*/g, "<strong>$1</strong>");

  // 5. Convert YouTube iframes to lightweight .yt-lite facade divs
  html = html.replace(
    /<iframe[^>]*src=["']https?:\/\/(?:www\.)?(?:youtube\.com\/embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})[^"']*["'][^>]*>[\s\S]*?<\/iframe>/gi,
    (_, videoId) => {
      return `\n<div class="yt-lite" data-id="${videoId}" data-title="Video explicativo sobre descanso prenatal"></div>\n`;
    }
  );

  // Remove stray "Título SEO:" lines inside body if any
  html = html.replace(/<p[^>]*>\s*T[ií]tulo\s+SEO[^<]*<\/p>/gi, "");
  html = html.replace(/(^|\n)\s*T[ií]tulo\s+SEO(\s+sugerido)?\s*:[^\n<]+/gi, "");

  // Light AI-phrase cleanup (conservative, preserves all meaning)
  html = html
    .replace(/\bEn conclusi[oó]n,\s*/g, "Para cerrar, ")
    .replace(/\bEs crucial destacar que\s+/gi, "Conviene saber que ")
    .replace(/\bSum[eé]rgete en\s+/gi, "Descubre ");

  // 6. Strip inline styles and wp-block classes on tags (preserve .related-inline and .yt-lite)
  html = html.replace(/\s+style=["'][^"']*["']/gi, "");
  html = html.replace(/\s+class=["'](?!related-inline|yt-lite)[^"']*["']/gi, "");

  // Normalize <br> clusters
  html = html.replace(/(<br\s*\/?>\s*){2,}/gi, "</p><p>");
  html = html.replace(/<br\s*\/?>\s*(?=<(?:h[1-6]|div|aside|ul|ol|table|p))/gi, "\n");

  // 7. Wrap orphan text blocks in <p>
  const blockTagRe = /^\s*<(?:p|h[1-6]|ul|ol|li|table|thead|tbody|tr|th|td|blockquote|aside|div|figure|section|article|hr)\b/i;
  const chunks = html.split(/\n{2,}/);
  const wrapped = chunks.map((chunk) => {
    const trimmed = chunk.trim();
    if (!trimmed) return "";
    if (blockTagRe.test(trimmed)) return trimmed;
    // If chunk starts with closing tag or inline HTML/text, wrap safely if no block tag inside
    if (!/<(?:p|h[1-6]|ul|ol|table|aside|div|blockquote)\b/i.test(trimmed)) {
      return `<p>${trimmed}</p>`;
    }
    return trimmed;
  });
  html = wrapped.filter(Boolean).join("\n\n");

  // Remove empty paragraphs
  html = html.replace(/<p>\s*(?:&nbsp;|\s|<br\s*\/?>)*<\/p>/gi, "");

  // 8. Add unique id slugs to every H2 and H3 for TOC
  const usedIds = new Map();
  const toc = [];
  html = html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (match, tag, attrs, inner) => {
    const plain = stripTags(inner);
    if (!plain) return "";
    let baseId = slugifyHeading(plain);
    const count = usedIds.get(baseId) || 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
    const level = tag.toLowerCase() === "h2" ? 2 : 3;
    toc.push({ id, text: plain, level });
    const cleanAttrs = attrs.replace(/\s+id=["'][^"']*["']/gi, "");
    return `<${tag.toLowerCase()}${cleanAttrs} id="${id}">${inner.trim()}</${tag.toLowerCase()}>`;
  });

  return { html: html.trim(), toc };
}

const SHORT_CAT_LABELS = {
  "Beneficios y Usos": "Beneficios",
  "Consejos de Sueño y Bienestar en el Embarazo": "Sueño",
  "Cuidado y Mantenimiento": "Cuidado",
  "Curiosidades": "Guía",
  "Tipos de Almohadas": "Almohadas",
};

function trimToMax(str, maxLen) {
  if (str.length <= maxLen) return str;
  const cut = str.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  const res = (lastSpace > Math.floor(maxLen * 0.6) ? cut.slice(0, lastSpace) : cut)
    .replace(/[,:;|\-–]+$/, "")
    .trim();
  return res.slice(0, maxLen).trim();
}

function buildUniqueMetaTitle(cleanTitle, usedTitles, categoryName) {
  let candidate = cleanTitle;
  const suffix = " | Descanso Prenatal";
  if (candidate.length + suffix.length <= 60) {
    candidate = candidate + suffix;
  } else if (candidate.length > 60) {
    candidate = trimToMax(candidate, 60);
  }
  if (!usedTitles.has(candidate.toLowerCase())) {
    usedTitles.add(candidate.toLowerCase());
    return candidate;
  }
  // Disambiguate deterministically while staying strictly <= 60 chars
  const shortCat = SHORT_CAT_LABELS[categoryName] || (categoryName ? categoryName.split(" ")[0] : "");
  let n = 2;
  while (true) {
    const tag = n === 2 && shortCat ? ` (${shortCat})` : ` (${n})`;
    const baseMax = Math.max(20, 60 - tag.length);
    const base = trimToMax(cleanTitle, baseMax);
    const next = `${base}${tag}`;
    if (next.length <= 60 && !usedTitles.has(next.toLowerCase())) {
      usedTitles.add(next.toLowerCase());
      return next;
    }
    n++;
  }
}

function buildUniqueMetaDescription(html, cleanTitle, usedDescs) {
  // Prefer first substantial paragraph
  const pMatches = [...html.matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => stripTags(m[1]));
  let source = pMatches.find((p) => p.length >= 90) || pMatches.join(" ") || cleanTitle;
  source = source.replace(/\s+/g, " ").trim();

  function cutToRange(text, maxLen = 155) {
    if (text.length <= maxLen) return text;
    const slice = text.slice(0, maxLen - 1);
    const lastSpace = slice.lastIndexOf(" ");
    const trimmed = (lastSpace > 110 ? slice.slice(0, lastSpace) : slice).replace(/[,:;\-–]+$/, "").trim();
    return trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
  }

  let desc = cutToRange(source, 155);
  if (desc.length < 130) {
    const extra = ` Guía práctica sobre ${cleanTitle.toLowerCase()} en Descanso Prenatal.`;
    desc = cutToRange(`${desc}${extra}`, 155);
  }
  if (!usedDescs.has(desc.toLowerCase())) {
    usedDescs.add(desc.toLowerCase());
    return desc;
  }
  // Disambiguate using cleanTitle prefix
  const alt = cutToRange(`${cleanTitle}: ${source}`, 155);
  if (!usedDescs.has(alt.toLowerCase())) {
    usedDescs.add(alt.toLowerCase());
    return alt;
  }
  let n = 2;
  while (true) {
    const suffix = ` [${n}]`;
    const next = `${cutToRange(alt, 155 - suffix.length)}${suffix}`;
    if (!usedDescs.has(next.toLowerCase())) {
      usedDescs.add(next.toLowerCase());
      return next;
    }
    n++;
  }
}

// 1. Parse categories
const categories = [...xml.matchAll(/<wp:category>([\s\S]*?)<\/wp:category>/g)].map((m) => ({
  termId: Number(getTag(m[1], "wp:term_id")),
  slug: getTag(m[1], "wp:category_nicename"),
  name: decodeHtmlEntities(getTag(m[1], "wp:cat_name")),
  parent: getTag(m[1], "wp:category_parent") || null,
}));
const catBySlug = new Map(categories.map((c) => [c.slug, c]));

// 2. Parse authors
const authors = new Map();
for (const m of xml.matchAll(/<wp:author>([\s\S]*?)<\/wp:author>/g)) {
  const login = getTag(m[1], "wp:author_login");
  const display = getTag(m[1], "wp:author_display_name") || login;
  authors.set(login, display);
}

// 3. Parse all <item> blocks
const itemBlocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);

// Pass A: attachments map (wpId -> attachment_url)
const attachmentById = new Map();
const attachmentsList = [];
for (const b of itemBlocks) {
  if (getTag(b, "wp:post_type") === "attachment") {
    const wpId = Number(getTag(b, "wp:post_id"));
    const url = getTag(b, "wp:attachment_url");
    const title = decodeHtmlEntities(getTag(b, "title"));
    if (wpId && url) {
      attachmentById.set(wpId, { wpId, url, title });
      attachmentsList.push({ wpId, url, title });
    }
  }
}

// Ensure output directories
fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "content", "wp"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "content", "pages"), { recursive: true });

const inventory = [];
const wpIdMap = {};
const oldSlugCandidates = [];
const usedPaths = new Set();
const usedMetaTitles = new Set();
const usedMetaDescs = new Set();

// Pass B: published posts and pages
for (const b of itemBlocks) {
  const postType = getTag(b, "wp:post_type");
  const status = getTag(b, "wp:status");
  if ((postType !== "post" && postType !== "page") || status !== "publish") continue;

  const wpId = Number(getTag(b, "wp:post_id"));
  const link = getTag(b, "link");
  const parsedUrl = new URL(link);
  const urlPath = parsedUrl.pathname;

  if (usedPaths.has(urlPath)) {
    console.error("DUPLICATE PATH DETECTED:", urlPath);
    process.exit(1);
  }
  usedPaths.add(urlPath);

  const rawTitle = getTag(b, "title");
  const cleanTitle =
    urlPath === "/"
      ? "Descanso Prenatal: Almohadas para Embarazadas, Sueño y Derechos de Maternidad"
      : cleanTitleText(rawTitle) || "Descanso Prenatal";

  const postName = getTag(b, "wp:post_name");
  const postDate = getTag(b, "wp:post_date");
  const postModified = getTag(b, "wp:post_modified") || postDate;
  const creatorLogin = getTag(b, "dc:creator");
  const authorName =
    creatorLogin === "descansoprenatal.com"
      ? "Charlie Lingan"
      : authors.get(creatorLogin) || "Charlie Lingan";

  // Extract category
  let categorySlug = "";
  let categoryName = "";
  if (postType === "post") {
    const pathParts = urlPath.split("/").filter(Boolean);
    categorySlug = pathParts[0] || "";
    const catM = b.match(/<category domain="category" nicename="([^"]+)"[^>]*>([\s\S]*?)<\/category>/);
    if (catM && !categorySlug) categorySlug = catM[1];
    categoryName = catBySlug.get(categorySlug)?.name || (catM ? stripCdata(catM[2]) : categorySlug);
  }

  // Extract postmeta: _thumbnail_id and _wp_old_slug
  let thumbnailId = null;
  let oldSlug = null;
  for (const mm of b.matchAll(
    /<wp:postmeta>\s*<wp:meta_key>([\s\S]*?)<\/wp:meta_key>\s*<wp:meta_value>([\s\S]*?)<\/wp:meta_value>\s*<\/wp:postmeta>/g
  )) {
    const k = stripCdata(mm[1]);
    const v = stripCdata(mm[2]);
    if (k === "_thumbnail_id" && v) thumbnailId = Number(v);
    if (k === "_wp_old_slug" && v) oldSlug = v;
  }

  const attachment = thumbnailId ? attachmentById.get(thumbnailId) || null : null;
  let featuredImage = null;
  if (attachment?.url) {
    try {
      featuredImage = new URL(attachment.url).pathname;
    } catch {
      featuredImage = attachment.url;
    }
  }

  const rawContent = getTag(b, "content:encoded");
  const rawExcerpt = getTag(b, "excerpt:encoded");
  const { html: cleanHtml, toc } = cleanContentHtml(rawContent);
  const plainText = stripTags(cleanHtml);
  const words = countWords(plainText);

  const metaTitle = buildUniqueMetaTitle(cleanTitle, usedMetaTitles, categoryName);
  const metaDescription = buildUniqueMetaDescription(cleanHtml, cleanTitle, usedMetaDescs);

  // Extract quickAnswer (first substantial paragraph) and excerpt
  const firstPara =
    [...cleanHtml.matchAll(/<p>([\s\S]*?)<\/p>/gi)]
      .map((m) => stripTags(m[1]))
      .find((t) => t.length >= 70) || metaDescription;

  const excerpt = rawExcerpt ? stripTags(rawExcerpt) : metaDescription;

  // Save content file
  const pathParts = urlPath.split("/").filter(Boolean);
  const slug = urlPath === "/" ? "home" : pathParts[pathParts.length - 1];

  const docObj = {
    wpId,
    type: postType,
    source: "wordpress",
    path: urlPath,
    slug,
    category: categorySlug || null,
    categoryName: categoryName || null,
    title: cleanTitle,
    rawTitle: decodeHtmlEntities(rawTitle),
    metaTitle,
    metaDescription,
    author: authorName,
    datePublished: postDate.replace(" ", "T") + "Z",
    dateModified: postModified.replace(" ", "T") + "Z",
    words,
    excerpt,
    quickAnswer: firstPara,
    featuredImage,
    featuredImageUrl: attachment?.url || null,
    toc,
    bodyHtml: cleanHtml,
  };

  if (postType === "post") {
    fs.writeFileSync(
      path.join(ROOT, "content", "wp", `${categorySlug}__${slug}.json`),
      JSON.stringify(docObj, null, 2)
    );
  } else {
    fs.writeFileSync(
      path.join(ROOT, "content", "pages", `${slug}.json`),
      JSON.stringify(docObj, null, 2)
    );
  }

  wpIdMap[String(wpId)] = urlPath;

  if (oldSlug) {
    const oldPath = postType === "post" && categorySlug ? `/${categorySlug}/${oldSlug}/` : `/${oldSlug}/`;
    oldSlugCandidates.push({ oldPath, currentPath: urlPath, wpId });
  }

  inventory.push({
    wpId,
    type: postType,
    link,
    path: urlPath,
    slug,
    title: decodeHtmlEntities(rawTitle),
    cleanTitle,
    metaTitle,
    metaDescription,
    category: categorySlug || null,
    categoryName: categoryName || null,
    date: postDate,
    modified: postModified,
    words,
    featuredImage,
    tier: "A",
    canonical: `${SITE_URL}${urlPath}`,
    robots: "index, follow",
    status: "migrated",
  });
}

// Strict assertions per plan 1.2
const publishedPosts = inventory.filter((i) => i.type === "post");
const publishedPages = inventory.filter((i) => i.type === "page");

if (inventory.length !== 674 || publishedPosts.length !== 669 || publishedPages.length !== 5) {
  console.error(
    `ASSERTION FAILED: expected 674 total (669 posts + 5 pages), got ${inventory.length} (${publishedPosts.length} posts + ${publishedPages.length} pages)`
  );
  process.exit(1);
}

const postPathRe = /^\/[a-z0-9-]+\/[a-z0-9-]+\/$/;
const badPostPaths = publishedPosts.filter((p) => !postPathRe.test(p.path));
if (badPostPaths.length > 0) {
  console.error("ASSERTION FAILED: post paths not matching /{cat}/{slug}/:", badPostPaths.slice(0, 5));
  process.exit(1);
}

// Only keep oldSlug redirects that do NOT collide with an active published URL
const safeOldSlugRedirects = oldSlugCandidates.filter((c) => !usedPaths.has(c.oldPath));

// Write wp-migrated-urls.json (1 object per line inside JSON array)
const invLines = ["["];
inventory.forEach((item, idx) => {
  invLines.push("  " + JSON.stringify(item) + (idx < inventory.length - 1 ? "," : ""));
});
invLines.push("]");
fs.writeFileSync(path.join(ROOT, "data", "wp-migrated-urls.json"), invLines.join("\n") + "\n");

fs.writeFileSync(path.join(ROOT, "data", "wp-id-map.json"), JSON.stringify(wpIdMap, null, 2) + "\n");
fs.writeFileSync(path.join(ROOT, "data", "categories.json"), JSON.stringify(categories, null, 2) + "\n");
fs.writeFileSync(path.join(ROOT, "data", "wp-attachments.json"), JSON.stringify(attachmentsList, null, 2) + "\n");
fs.writeFileSync(
  path.join(ROOT, "data", "wp-old-slug-redirects.json"),
  JSON.stringify(safeOldSlugRedirects, null, 2) + "\n"
);

console.log(`SUCCESS: Extracted ${inventory.length} published items (${publishedPosts.length} posts + ${publishedPages.length} pages)`);
console.log(`Attachments: ${attachmentsList.length}`);
console.log(`Old slug candidates: ${oldSlugCandidates.length}, safe non-colliding redirects: ${safeOldSlugRedirects.length}`);
