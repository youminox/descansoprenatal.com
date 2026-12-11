import fs from "fs";
import path from "path";
import { POSTS_PER_HUB_PAGE, SITE_URL } from "./site";

const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");

export interface ArticleImage {
  src: string;
  width: number;
  height: number;
  bytes?: number;
  alt: string;
}

export interface ArticleIndexItem {
  id: string;
  source: "wordpress" | "new";
  file: string;
  type: "informational" | "transactional";
  path: string;
  slug: string;
  category: string;
  categoryName: string;
  cluster: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  datePublished: string;
  dateModified: string;
  words: number;
  readTime: string;
  tier: "A" | "B" | "C";
  canonical: string;
  robots: string;
  canonicalTargetPath: string | null;
  requiresImage: boolean;
  image: ArticleImage | null;
  relatedPaths: string[];
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface TransactionalProduct {
  name: string;
  brand: string;
  bestFor: string;
  keySpecs: string[];
  pros: string[];
  cons: string[];
  amazonQueryES: string;
  amazonQueryUS: string;
}

export interface ArticleComparison {
  columns: string[];
  rows: string[][];
}

export interface ArticleFaq {
  q: string;
  a: string;
}

export interface ArticleSource {
  title: string;
  url: string;
}

export interface FullArticle extends ArticleIndexItem {
  author: string;
  quickAnswer: string;
  keyPoints: string[];
  toc: TocHeading[];
  bodyHtml: string;
  comparison?: ArticleComparison;
  products?: TransactionalProduct[];
  buyingGuideHtml?: string;
  faqs: ArticleFaq[];
  sources: ArticleSource[];
}

let cachedIndex: ArticleIndexItem[] | null = null;
let cachedByPath: Map<string, ArticleIndexItem> | null = null;

export function getAllArticlesIndex(): ArticleIndexItem[] {
  if (cachedIndex) return cachedIndex;
  if (!fs.existsSync(INDEX_PATH)) return [];
  const raw = fs.readFileSync(INDEX_PATH, "utf8");
  cachedIndex = JSON.parse(raw) as ArticleIndexItem[];
  cachedByPath = new Map(cachedIndex.map((a) => [a.path, a]));
  return cachedIndex;
}

export function getIndexMap(): Map<string, ArticleIndexItem> {
  if (!cachedByPath) getAllArticlesIndex();
  return cachedByPath || new Map();
}

export function getArticleIndexByCatSlug(
  category: string,
  slug: string
): ArticleIndexItem | null {
  const target = `/${category}/${slug}/`;
  return getIndexMap().get(target) || null;
}

function extractTocFromHtml(html: string): TocHeading[] {
  const toc: TocHeading[] = [];
  const re = /<(h[23])[^>]*id=["']([^"']+)["'][^>]*>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const text = m[3].replace(/<[^>]+>/g, "").trim();
    if (text) {
      toc.push({
        id: m[2],
        text,
        level: m[1].toLowerCase() === "h2" ? 2 : 3,
      });
    }
  }
  return toc;
}

function ensureHeadingIds(html: string): string {
  const used = new Map<string, number>();
  return html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (match, tag, attrs, inner) => {
    if (/\sid=["'][^"']+["']/.test(attrs)) return match;
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    const base =
      plain
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, " ")
        .trim()
        .replace(/\s+/g, "-")
        .slice(0, 64) || "seccion";
    const c = used.get(base) || 0;
    used.set(base, c + 1);
    const id = c === 0 ? base : `${base}-${c + 1}`;
    return `<${tag.toLowerCase()}${attrs} id="${id}">${inner}</${tag.toLowerCase()}>`;
  });
}

export function loadFullArticle(category: string, slug: string): FullArticle | null {
  const idx = getArticleIndexByCatSlug(category, slug);
  if (!idx) return null;
  const fullPath = path.join(ROOT, idx.file);
  if (!fs.existsSync(fullPath)) return null;
  const raw = JSON.parse(fs.readFileSync(fullPath, "utf8"));

  const bodyHtml = ensureHeadingIds(raw.bodyHtml || "");
  const toc: TocHeading[] =
    Array.isArray(raw.toc) && raw.toc.length > 0
      ? raw.toc
      : extractTocFromHtml(bodyHtml);

  const keyPoints: string[] =
    Array.isArray(raw.keyPoints) && raw.keyPoints.length > 0
      ? raw.keyPoints
      : toc
          .filter((h) => h.level === 2)
          .slice(0, 4)
          .map((h) => h.text);

  return {
    ...idx,
    author: raw.author || "Charlie Lingan",
    quickAnswer: raw.quickAnswer || idx.excerpt || idx.metaDescription,
    keyPoints,
    toc,
    bodyHtml,
    comparison: raw.comparison || undefined,
    products: Array.isArray(raw.products) ? raw.products : undefined,
    buyingGuideHtml: raw.buyingGuideHtml || undefined,
    faqs: Array.isArray(raw.faqs) ? raw.faqs : [],
    sources: Array.isArray(raw.sources) ? raw.sources : [],
  };
}

export function getArticlesByCategory(category: string): ArticleIndexItem[] {
  const all = getAllArticlesIndex().filter((a) => a.category === category);
  // Show Tier A (and new) first, then B, then C
  const tierRank = { A: 0, B: 1, C: 2 };
  return all.sort((a, b) => {
    if (tierRank[a.tier] !== tierRank[b.tier]) return tierRank[a.tier] - tierRank[b.tier];
    if (a.source !== b.source) return a.source === "new" ? -1 : 1;
    return String(b.datePublished).localeCompare(String(a.datePublished));
  });
}

export function getCategoryPageCount(category: string): number {
  const count = getArticlesByCategory(category).length;
  return Math.max(1, Math.ceil(count / POSTS_PER_HUB_PAGE));
}

export function getHomeGalleryArticles(limit = 12): ArticleIndexItem[] {
  const all = getAllArticlesIndex().filter((a) => a.tier === "A" && a.image && a.image.src);
  // Prioritize newly generated transactional images first, then distinct migrated featured images
  const newImg = all.filter((a) => a.source === "new" && a.requiresImage);
  const wpImg = all.filter((a) => a.source === "wordpress");

  const picked: ArticleIndexItem[] = [];
  const usedSrc = new Set<string>();
  const usedPath = new Set<string>();

  for (const item of [...newImg, ...wpImg]) {
    if (picked.length >= limit) break;
    if (!item.image?.src) continue;
    if (usedSrc.has(item.image.src) || usedPath.has(item.path)) continue;
    usedSrc.add(item.image.src);
    usedPath.add(item.path);
    picked.push(item);
  }
  return picked;
}

export function getRelatedArticles(paths: string[]): ArticleIndexItem[] {
  const map = getIndexMap();
  const out: ArticleIndexItem[] = [];
  for (const p of paths) {
    const item = map.get(p);
    if (item && item.tier === "A") out.push(item);
  }
  return out.slice(0, 4);
}

export function getSiteStats() {
  const all = getAllArticlesIndex();
  const indexable = all.filter((a) => a.tier === "A");
  const laborCount = indexable.filter((a) => a.category === "descanso-prenatal").length;
  const reviewCount = indexable.filter((a) => a.type === "transactional").length;
  const activeCategories = new Set(all.map((a) => a.category)).size;
  return {
    totalArticles: all.length,
    indexableArticles: indexable.length,
    laborCount,
    reviewCount,
    activeCategories,
    siteUrl: SITE_URL,
  };
}
