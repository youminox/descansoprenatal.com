#!/usr/bin/env node
/**
 * scripts/sync-articles-to-supabase.mjs
 * Generates idempotent SQL upsert chunks from data/articles-index.json (Tier A only)
 * for loading into public.descansoprenatal_articles via Supabase MCP execute_sql.
 */
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const OUT_DIR = path.join(ROOT, "scripts", ".cache", "sync-sql");

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const f of fs.readdirSync(OUT_DIR)) {
  if (f.endsWith(".sql")) fs.unlinkSync(path.join(OUT_DIR, f));
}

const all = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")).filter((a) => a.tier === "A");

function sqlStr(val) {
  if (val === null || val === undefined) return "NULL";
  return "'" + String(val).replace(/'/g, "''") + "'";
}

const CHUNK_SIZE = 160;
const files = [];
for (let i = 0; i < all.length; i += CHUNK_SIZE) {
  const chunk = all.slice(i, i + CHUNK_SIZE);
  const values = chunk.map((a) => {
    const shortEx = (a.excerpt || "").slice(0, 120);
    return `(${sqlStr(a.slug)},${sqlStr(a.title)},${sqlStr(a.category)},${sqlStr(a.categoryName)},${sqlStr(shortEx)},${sqlStr(a.image?.src || null)},${sqlStr(a.readTime || "6 min")},${sqlStr(a.cluster)},true,now())`;
  });
  const sql = `INSERT INTO public.descansoprenatal_articles (slug, title, category, category_name, excerpt, featured_image, read_time, search_text, active, updated_at)
VALUES
${values.join(",\n")}
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  category_name = EXCLUDED.category_name,
  excerpt = EXCLUDED.excerpt,
  featured_image = EXCLUDED.featured_image,
  read_time = EXCLUDED.read_time,
  search_text = EXCLUDED.search_text,
  active = true,
  updated_at = now();
`;
  const fname = `chunk-${String(Math.floor(i / CHUNK_SIZE) + 1).padStart(2, "0")}.sql`;
  fs.writeFileSync(path.join(OUT_DIR, fname), sql);
  files.push(fname);
}

console.log(`Generated ${files.length} SQL sync chunks for ${all.length} Tier-A articles in ${OUT_DIR}`);
