import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const STATIC_PAGES = [
  "/",
  "/herramientas/",
  "/herramientas/calculadora-semanas-de-embarazo/",
  "/herramientas/calculadora-descanso-prenatal/",
  "/herramientas/encuentra-tu-almohada/",
  "/sobre-nosotros/",
  "/carlos-eden-lingan-borja/",
  "/aviso-medico-laboral/",
  "/aviso-de-afiliados/",
  "/privacy-policy/",
  "/terminos-y-condiciones/",
  "/politica-de-cookies/",
  "/aviso-legal/",
  "/hola-hablamos/",
  "/author/charlie-lingan/",
  "/mapa-del-sitio/",
];

export async function GET() {
  const lastmod = "2026-12-11";
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${STATIC_PAGES.map(
  (p) => `  <url>
    <loc>${SITE_URL}${p}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`
).join("\n")}
</urlset>
`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
