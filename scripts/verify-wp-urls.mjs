#!/usr/bin/env node
/**
 * scripts/verify-wp-urls.mjs
 * Starts `next start -p 3100` (or uses BASE_URL) and verifies:
 * (a) All 674 XML paths (669 posts + 5 pages) -> 200 OK (never redirect)
 * (b) <link rel="canonical"> and robots meta match inventory
 * (c) Every featured image (legacy jpg/png path + sibling .webp) -> 200 OK
 * (d) Hub URLs /category/{c}/ and in-range pagination -> 200 OK
 * (e) Legacy WP redirect samples -> single-hop 301 whose destination returns 200
 * (f) BFS crawl from / shows every indexable URL reachable within 3 clicks & 0 orphan new articles
 * (g) sitemap-index.xml and child sitemaps valid XML containing every indexable URL exactly once
 */
import fs from "fs";
import path from "path";
import { spawn } from "child_process";

const ROOT = process.cwd();
const PORT = 3100;
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const SITE_URL = "https://descansoprenatal.com";
const CONCURRENCY = 10;

const wpInv = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-migrated-urls.json"), "utf8"));
const articlesIndex = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "articles-index.json"), "utf8"));
const wpImages = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-images.json"), "utf8"));
const catPageCounts = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "category-page-counts.json"), "utf8"));
const wpIdMap = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-id-map.json"), "utf8"));

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status === 200) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

async function mapPool(items, fn, concurrency = CONCURRENCY) {
  let idx = 0;
  const results = new Array(items.length);
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, items.length)) }, worker));
  return results;
}

function extractCanonical(html) {
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)
    || html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  return m ? m[1] : null;
}

function extractRobots(html) {
  const m = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']robots["']/i);
  return m ? m[1].toLowerCase() : null;
}

function extractInternalLinks(html) {
  const out = new Set();
  for (const m of html.matchAll(/href=["'](\/[^"'#?]*)/gi)) {
    let p = m[1];
    if (!p || p.startsWith("/_next/") || p.startsWith("/wp-content/") || p.startsWith("/images/")) continue;
    if (p.endsWith(".xml") || p.endsWith(".txt") || p.endsWith(".ico") || p.endsWith(".svg") || p.endsWith(".json")) continue;
    if (!p.endsWith("/")) p = p + "/";
    out.add(p);
  }
  return out;
}

async function run() {
  let serverProc = null;
  if (!process.env.BASE_URL) {
    serverProc = spawn("npx", ["next", "start", "-p", String(PORT)], {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const ok = await waitForServer(`${BASE_URL}/`);
    if (!ok) {
      serverProc.kill();
      throw new Error("Timed out waiting for next start on port " + PORT);
    }
  }

  const report = {
    checkedAt: new Date().toISOString(),
    wpTotal: wpInv.length,
    wp200Ok: 0,
    wpFailures: [],
    metaMismatches: [],
    imagesChecked: 0,
    imageFailures: [],
    hubsChecked: 0,
    hubFailures: [],
    redirectsChecked: 0,
    redirectFailures: [],
    bfsReachable: 0,
    bfsUnreachableIndexable: [],
    orphanNewArticles: [],
    sitemapUrlCount: 0,
    sitemapErrors: [],
  };

  try {
    // (a) & (b): Check all 674 XML paths -> 200 OK + canonical + robots
    const htmlCache = new Map();
    await mapPool(wpInv, async (item) => {
      const res = await fetch(`${BASE_URL}${item.path}`, { redirect: "manual" });
      if (res.status !== 200) {
        report.wpFailures.push({ path: item.path, status: res.status, location: res.headers.get("location") });
        return;
      }
      report.wp200Ok++;
      const html = await res.text();
      htmlCache.set(item.path, html);

      const canon = extractCanonical(html);
      const expectedCanon = item.canonical || `${SITE_URL}${item.path}`;
      if (canon !== expectedCanon) {
        report.metaMismatches.push({ path: item.path, field: "canonical", got: canon, expected: expectedCanon });
      }
      const robots = extractRobots(html);
      const expectNoindex = (item.robots || "").includes("noindex");
      if (expectNoindex && (!robots || !robots.includes("noindex"))) {
        report.metaMismatches.push({ path: item.path, field: "robots", got: robots, expected: item.robots });
      } else if (!expectNoindex && robots && robots.includes("noindex")) {
        report.metaMismatches.push({ path: item.path, field: "robots", got: robots, expected: "index" });
      }
    });

    // (c) Check every featured image (legacy path + webp) -> 200 OK
    const imgPaths = new Set();
    for (const item of wpInv) {
      if (item.featuredImage) {
        imgPaths.add(item.featuredImage);
        if (wpImages[item.featuredImage]?.webp) imgPaths.add(wpImages[item.featuredImage].webp);
      }
    }
    for (const art of articlesIndex) {
      if (art.source === "new" && art.image?.src) imgPaths.add(art.image.src);
    }
    report.imagesChecked = imgPaths.size;
    await mapPool([...imgPaths], async (imgPath) => {
      const res = await fetch(`${BASE_URL}${imgPath}`, { method: "HEAD", redirect: "manual" });
      if (res.status !== 200) {
        report.imageFailures.push({ path: imgPath, status: res.status });
      }
    });

    // (d) Hubs /category/{c}/ + sample in-range pagination
    const hubUrls = [];
    for (const [cat, maxPage] of Object.entries(catPageCounts)) {
      hubUrls.push(`/category/${cat}/`);
      if (maxPage >= 2) hubUrls.push(`/category/${cat}/page/2/`);
      if (maxPage >= 3) hubUrls.push(`/category/${cat}/page/${maxPage}/`);
    }
    report.hubsChecked = hubUrls.length;
    await mapPool(hubUrls, async (u) => {
      const res = await fetch(`${BASE_URL}${u}`, { redirect: "manual" });
      if (res.status !== 200) {
        report.hubFailures.push({ path: u, status: res.status });
      } else {
        htmlCache.set(u, await res.text());
      }
    });

    // (e) Legacy WP redirects -> single-hop 301/308 whose target returns 200
    const sampleWpId = Object.keys(wpIdMap).find((id) => wpIdMap[id] !== "/");
    const redirectSamples = [
      "/feed/",
      "/wp-admin/",
      "/wp-login.php",
      `/?p=${sampleWpId}`,
      "/wp-sitemap.xml",
      "/author/charlie-lingan/page/13/",
      "/curiosidades/",
      "/category/curiosidades/page/999/",
    ];
    report.redirectsChecked = redirectSamples.length;
    for (const u of redirectSamples) {
      const res = await fetch(`${BASE_URL}${u}`, { redirect: "manual" });
      const loc = res.headers.get("location");
      if (![301, 308].includes(res.status) || !loc) {
        report.redirectFailures.push({ path: u, status: res.status, location: loc, reason: "not-permanent-redirect" });
        continue;
      }
      const destUrl = loc.startsWith("http") ? loc : `${BASE_URL}${loc}`;
      const res2 = await fetch(destUrl, { redirect: "manual" });
      if (res2.status !== 200) {
        report.redirectFailures.push({ path: u, location: loc, destStatus: res2.status, reason: "multi-hop-or-non-200" });
      }
    }

    // (f) BFS crawl up to depth 3 from / to verify all indexable URLs reachable within 3 clicks
    const depthMap = new Map([["/", 0]]);
    const queue = ["/"];
    const inboundCounts = new Map();

    while (queue.length > 0) {
      const batch = queue.splice(0, 20);
      await mapPool(batch, async (curr) => {
        const d = depthMap.get(curr);
        let html = htmlCache.get(curr);
        if (!html) {
          const r = await fetch(`${BASE_URL}${curr}`, { redirect: "manual" });
          if (r.status !== 200) return;
          html = await r.text();
          htmlCache.set(curr, html);
        }
        const links = extractInternalLinks(html);
        for (const next of links) {
          inboundCounts.set(next, (inboundCounts.get(next) || 0) + 1);
          if (!depthMap.has(next) && d < 3) {
            depthMap.set(next, d + 1);
            if (d + 1 < 3) queue.push(next);
          }
        }
      });
    }

    report.bfsReachable = depthMap.size;

    const expectedIndexable = new Set([
      "/",
      "/herramientas/",
      "/herramientas/calculadora-semanas-de-embarazo/",
      "/herramientas/calculadora-descanso-prenatal/",
      "/herramientas/encuentra-tu-almohada/",
      "/sobre-nosotros/",
      "/aviso-medico-laboral/",
      "/aviso-de-afiliados/",
      "/privacy-policy/",
      "/terminos-y-condiciones/",
      "/politica-de-cookies/",
      "/aviso-legal/",
      "/hola-hablamos/",
      "/author/charlie-lingan/",
      "/mapa-del-sitio/",
      ...Object.keys(catPageCounts).map((c) => `/category/${c}/`),
      ...articlesIndex.filter((a) => a.tier === "A").map((a) => a.path),
    ]);

    for (const p of expectedIndexable) {
      if (!depthMap.has(p)) report.bfsUnreachableIndexable.push(p);
    }

    for (const a of articlesIndex.filter((x) => x.source === "new")) {
      if ((inboundCounts.get(a.path) || 0) < 1) {
        report.orphanNewArticles.push(a.path);
      }
    }

    // (g) Sitemaps validation
    const smIndexRes = await fetch(`${BASE_URL}/sitemap-index.xml`);
    if (smIndexRes.status !== 200) {
      report.sitemapErrors.push(`sitemap-index.xml HTTP ${smIndexRes.status}`);
    } else {
      const smIndexXml = await smIndexRes.text();
      const childLocs = [...smIndexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      if (childLocs.length !== 4) {
        report.sitemapErrors.push(`Expected 4 child sitemaps, got ${childLocs.length}`);
      }
      const smUrls = [];
      for (const loc of childLocs) {
        const childPath = new URL(loc).pathname;
        const r = await fetch(`${BASE_URL}${childPath}`);
        if (r.status !== 200) {
          report.sitemapErrors.push(`${childPath} HTTP ${r.status}`);
          continue;
        }
        const xml = await r.text();
        for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
          smUrls.push(new URL(m[1]).pathname);
        }
      }
      report.sitemapUrlCount = smUrls.length;
      const smSet = new Set(smUrls);
      if (smSet.size !== smUrls.length) {
        report.sitemapErrors.push(`Duplicate URLs in sitemaps: ${smUrls.length - smSet.size}`);
      }
      for (const p of expectedIndexable) {
        if (!smSet.has(p)) report.sitemapErrors.push(`Missing in sitemap: ${p}`);
      }
      for (const p of smSet) {
        if (!expectedIndexable.has(p)) report.sitemapErrors.push(`Unexpected URL in sitemap: ${p}`);
      }
    }

    fs.writeFileSync(path.join(ROOT, "data", "verify-report.json"), JSON.stringify(report, null, 2) + "\n");

    const ok =
      report.wpFailures.length === 0 &&
      report.metaMismatches.length === 0 &&
      report.imageFailures.length === 0 &&
      report.hubFailures.length === 0 &&
      report.redirectFailures.length === 0 &&
      report.bfsUnreachableIndexable.length === 0 &&
      report.orphanNewArticles.length === 0 &&
      report.sitemapErrors.length === 0;

    console.log(
      "VERIFY SUMMARY:",
      JSON.stringify({
        ok,
        wp200Ok: `${report.wp200Ok}/${report.wpTotal}`,
        metaMismatches: report.metaMismatches.length,
        images: `${report.imagesChecked - report.imageFailures.length}/${report.imagesChecked}`,
        hubs: `${report.hubsChecked - report.hubFailures.length}/${report.hubsChecked}`,
        redirects: `${report.redirectsChecked - report.redirectFailures.length}/${report.redirectsChecked}`,
        bfsReachable: report.bfsReachable,
        bfsUnreachable: report.bfsUnreachableIndexable.length,
        orphanNew: report.orphanNewArticles.length,
        sitemapUrlCount: report.sitemapUrlCount,
        sitemapErrors: report.sitemapErrors.length,
      })
    );

    if (!ok) {
      if (report.wpFailures.length) console.error("wpFailures:", report.wpFailures.slice(0, 5));
      if (report.metaMismatches.length) console.error("metaMismatches:", report.metaMismatches.slice(0, 5));
      if (report.imageFailures.length) console.error("imageFailures:", report.imageFailures.slice(0, 5));
      if (report.hubFailures.length) console.error("hubFailures:", report.hubFailures.slice(0, 5));
      if (report.redirectFailures.length) console.error("redirectFailures:", report.redirectFailures.slice(0, 5));
      if (report.bfsUnreachableIndexable.length) console.error("bfsUnreachable:", report.bfsUnreachableIndexable.slice(0, 5));
      if (report.orphanNewArticles.length) console.error("orphanNew:", report.orphanNewArticles.slice(0, 5));
      if (report.sitemapErrors.length) console.error("sitemapErrors:", report.sitemapErrors.slice(0, 10));
      process.exit(1);
    }
  } finally {
    if (serverProc) serverProc.kill("SIGTERM");
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
