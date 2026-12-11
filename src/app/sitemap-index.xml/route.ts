import { NextResponse } from "next/server";
import { getAllArticlesIndex } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

function toIsoDate(str?: string): string {
  if (!str) return "2026-12-11";
  const m = str.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : "2026-12-11";
}

export async function GET() {
  const all = getAllArticlesIndex().filter((a) => a.tier === "A");
  const wpLatest = all
    .filter((a) => a.source === "wordpress")
    .map((a) => toIsoDate(a.dateModified || a.datePublished))
    .sort()
    .at(-1) || "2026-01-31";
  const newLatest = all
    .filter((a) => a.source === "new")
    .map((a) => toIsoDate(a.dateModified || a.datePublished))
    .sort()
    .at(-1) || "2026-12-11";

  const sitemaps = [
    { loc: `${SITE_URL}/sitemap-paginas.xml`, lastmod: "2026-12-11" },
    { loc: `${SITE_URL}/sitemap-categorias.xml`, lastmod: newLatest },
    { loc: `${SITE_URL}/sitemap-posts.xml`, lastmod: wpLatest },
    { loc: `${SITE_URL}/sitemap-nuevos.xml`, lastmod: newLatest },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (s) => `  <sitemap>
    <loc>${s.loc}</loc>
    <lastmod>${s.lastmod}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>
`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
