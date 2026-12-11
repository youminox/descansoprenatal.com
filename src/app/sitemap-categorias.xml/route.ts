import { NextResponse } from "next/server";
import { getAllArticlesIndex } from "@/lib/content";
import { CATEGORIES, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

function toIsoDate(str?: string): string {
  if (!str) return "2026-12-11";
  const m = str.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : "2026-12-11";
}

export async function GET() {
  const indexable = getAllArticlesIndex().filter((a) => a.tier === "A");

  const rows = CATEGORIES.map((c) => {
    const latest =
      indexable
        .filter((a) => a.category === c.slug)
        .map((a) => toIsoDate(a.dateModified || a.datePublished))
        .sort()
        .at(-1) || "2026-12-11";
    return { loc: `${SITE_URL}/category/${c.slug}/`, lastmod: latest };
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows
  .map(
    (r) => `  <url>
    <loc>${r.loc}</loc>
    <lastmod>${r.lastmod}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>
`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
