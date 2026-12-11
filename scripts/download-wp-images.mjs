#!/usr/bin/env node
/**
 * scripts/download-wp-images.mjs
 * Downloads all 456 WordPress attachments, writes a recompressed copy at the
 * exact legacy /wp-content/uploads/... path, and generates a sibling .webp < 100 KB.
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();
const ATTACHMENTS_PATH = path.join(ROOT, "data", "wp-attachments.json");
const CACHE_DIR = path.join(ROOT, "scripts", ".cache", "wp-raw");
const PUBLIC_DIR = path.join(ROOT, "public");
const OUT_MAP_PATH = path.join(ROOT, "data", "wp-images.json");
const MAX_WEBP_BYTES = 100 * 1024;
const CONCURRENCY = 6;

fs.mkdirSync(CACHE_DIR, { recursive: true });

const attachments = JSON.parse(fs.readFileSync(ATTACHMENTS_PATH, "utf8"));

async function fetchWithRetry(url, retries = 3) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; DescansoPrenatalMigrator/1.0)",
        },
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const ab = await res.arrayBuffer();
      return Buffer.from(ab);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastErr;
}

async function optimizeWebpUnder100KB(inputBuffer) {
  let width = 1200;
  let quality = 76;
  let out = await sharp(inputBuffer)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toBuffer();

  while (out.length >= MAX_WEBP_BYTES && quality > 28) {
    quality -= 8;
    if (quality <= 52 && width > 840) width = 840;
    if (quality <= 36 && width > 680) width = 680;
    out = await sharp(inputBuffer)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer();
  }

  if (out.length >= MAX_WEBP_BYTES) {
    out = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 560, withoutEnlargement: true })
      .webp({ quality: 26, effort: 6 })
      .toBuffer();
  }

  const meta = await sharp(out).metadata();
  return {
    buffer: out,
    width: meta.width || width,
    height: meta.height || Math.round(width * 0.66),
    bytes: out.length,
  };
}

async function processAttachment(att) {
  const parsed = new URL(att.url);
  const rawPathname = parsed.pathname; // may contain %C2%BF etc.
  const decodedPathname = decodeURIComponent(rawPathname);
  const relPath = decodedPathname.replace(/^\/+/, ""); // decoded filename on disk so Next.js serves it at encoded & decoded URLs
  const originalPublicPath = rawPathname;
  const ext = path.extname(relPath).toLowerCase();
  const webpRelPath = relPath.replace(/\.[^.]+$/, ".webp");
  const webpPublicPath = rawPathname.replace(/\.[^.]+$/, ".webp");

  const cacheFile = path.join(CACHE_DIR, rawPathname.replace(/^\/+/, "").replace(/\//g, "__"));
  const destOrig = path.join(PUBLIC_DIR, relPath);
  const destWebp = path.join(PUBLIC_DIR, webpRelPath);

  fs.mkdirSync(path.dirname(destOrig), { recursive: true });

  // Fast resume if both files already exist and webp < 100 KB
  if (fs.existsSync(destOrig) && fs.existsSync(destWebp)) {
    const stat = fs.statSync(destWebp);
    if (stat.size > 0 && stat.size < MAX_WEBP_BYTES) {
      const meta = await sharp(destWebp).metadata();
      return {
        original: originalPublicPath,
        webp: webpPublicPath,
        width: meta.width || 800,
        height: meta.height || 600,
        bytes: stat.size,
      };
    }
  }

  let rawBuf;
  if (fs.existsSync(cacheFile) && fs.statSync(cacheFile).size > 0) {
    rawBuf = fs.readFileSync(cacheFile);
  } else {
    rawBuf = await fetchWithRetry(att.url, 3);
    fs.writeFileSync(cacheFile, rawBuf);
  }

  // (a) Recompressed legacy copy at identical path
  if (ext === ".png") {
    const pngBuf = await sharp(rawBuf)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .png({ compressionLevel: 9, palette: true })
      .toBuffer();
    fs.writeFileSync(destOrig, pngBuf);
  } else {
    const jpgBuf = await sharp(rawBuf)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .jpeg({ quality: 72, mozjpeg: true })
      .toBuffer();
    fs.writeFileSync(destOrig, jpgBuf);
  }

  // (b) Sibling .webp < 100 KB
  const opt = await optimizeWebpUnder100KB(rawBuf);
  fs.writeFileSync(destWebp, opt.buffer);

  return {
    original: originalPublicPath,
    webp: webpPublicPath,
    width: opt.width,
    height: opt.height,
    bytes: opt.bytes,
  };
}

async function main() {
  const results = {};
  const failures = [];
  let idx = 0;
  let done = 0;

  async function worker() {
    while (idx < attachments.length) {
      const myIdx = idx++;
      const att = attachments[myIdx];
      try {
        const res = await processAttachment(att);
        results[res.original] = res;
      } catch (err) {
        failures.push({ wpId: att.wpId, url: att.url, error: String(err) });
      }
      done++;
      if (done % 50 === 0 || done === attachments.length) {
        console.log(`Progress: ${done}/${attachments.length} (failures: ${failures.length})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  fs.writeFileSync(OUT_MAP_PATH, JSON.stringify(results, null, 2) + "\n");
  if (failures.length > 0) {
    fs.writeFileSync(path.join(ROOT, "data", "wp-images-failures.json"), JSON.stringify(failures, null, 2) + "\n");
  }

  const over100 = Object.values(results).filter((r) => r.bytes >= MAX_WEBP_BYTES);
  console.log(`Done. Saved ${Object.keys(results).length}/${attachments.length} images. Failures: ${failures.length}. WebP >=100KB: ${over100.length}`);

  if (failures.length > 5) {
    console.error("RE-PLAN TRIGGER: More than 5 images failed to download.");
    process.exit(2);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
