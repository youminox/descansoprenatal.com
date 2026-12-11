import { NextResponse } from "next/server";
import { getAllArticlesIndex } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function toIsoDate(str?: string): string {
  if (!str) return "2026-01-31";
  const m = str.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : "2026-01-31";
}

export async function GET() {
  const posts = getAllArticlesIndex().filter(
    (a) => a.source === "wordpress" && a.tier === "A"
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${posts
  .map(
    (p) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${p.path}`)}</loc>
    <lastmod>${toIsoDate(p.dateModified || p.datePublished)}</lastmod>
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
