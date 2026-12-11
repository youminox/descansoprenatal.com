#!/usr/bin/env node
/**
 * scripts/generate-image.mjs
 * Strict-cap image generator for DescansoPrenatal.com:
 * 1. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project.
 * 2. Only transactional items with requiresImage === true are eligible.
 * 3. Calls Supabase Edge Function `descansoprenatal-images` (gpt-image-2.5-flare, low, webp).
 * 4. Compresses every .webp strictly under 100 KB (102,400 bytes) with sharp.
 * 5. Logs every prompt & visual signature in data/used-image-prompts.json for zero visual duplication.
 */
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/descansoprenatal-images";
const OUT_DIR = path.join(ROOT, "public", "images", "articulos");
const LOG_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

function loadEnvToken() {
  if (process.env.DP_IMG_TOKEN) return process.env.DP_IMG_TOKEN.trim();
  const envFile = path.join(ROOT, ".env.local");
  if (fs.existsSync(envFile)) {
    const lines = fs.readFileSync(envFile, "utf8").split("\n");
    for (const line of lines) {
      if (line.startsWith("DP_IMG_TOKEN=")) {
        return line.slice("DP_IMG_TOKEN=".length).trim().replace(/^["']|["']$/g, "");
      }
    }
  }
  return "";
}

const CAMERA_ANGLES = [
  "35mm eye-level bedroom editorial composition",
  "45-degree three-quarter overhead tabletop angle",
  "50mm soft natural side perspective with gentle bokeh",
  "40mm diagonal room shot showcasing textures and fabric weave",
  "low bedside perspective highlighting cushion loft and contour",
  "clean flat-lay arrangement from slightly angled overhead view",
  "intimate detail framing at 60mm focusing on stitched seams and hardware",
  "wide natural nursery corner framing with soft depth",
  "three-quarter benchtop view with curated daily essentials",
  "gentle sunlit window-side diagonal framing",
];

const LIGHTINGS = [
  "soft morning daylight filtering through sheer linen curtains",
  "warm late-afternoon golden window light casting delicate shadows",
  "bright diffused overcast Scandinavian daylight",
  "cozy bedside lamp glow balanced with soft dusk ambient light",
  "crisp natural north-facing window illumination",
  "gentle sunlit nursery ambiance with warm cream bounce",
  "soft pastel sunrise light across natural cotton textiles",
  "bright clean editorial studio-natural hybrid daylight",
];

const SETTINGS = [
  "a serene master bedroom with unbleached linen bedding and pale oak nightstand",
  "a calm minimalist nursery with warm birch crib rails and woven storage basket",
  "a tidy sunlit nursery dresser top beside folded organic muslin cloths",
  "a cozy reading corner armchair with knitted throw blanket and soft rug",
  "a bright modern kitchen counter with warm stone surface and ceramic mug",
  "a sunlit bedroom bench next to a packed neutral canvas hospital bag",
  "a peaceful wooden floor play nook with woven cotton mat and soft cushions",
  "a bright entryway console table next to a compact folded stroller frame",
  "a clean pastel-toned nursery changing station with neatly arranged essentials",
  "a sunlit master bed corner with layered cream, dusty rose, and sage cushions",
];

const PALETTES = [
  "warm oatmeal, dusty rose, and soft ivory tones",
  "calm sage green, natural birch wood, and off-white linen",
  "muted terracotta, warm cream, and soft taupe neutrals",
  "blush beige, dove gray, and crisp white cotton",
  "soft eucalyptus, sand, and pale walnut wood accents",
  "warm alabaster, honey oak, and muted clay highlights",
  "gentle stone gray, cream muslin, and soft rose undertones",
  "natural flax, warm ivory, and subtle sage textile accents",
];

function loadLog() {
  if (!fs.existsSync(LOG_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(LOG_PATH, "utf8"));
  } catch {
    return [];
  }
}

function saveLog(entries) {
  fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });
  fs.writeFileSync(LOG_PATH, JSON.stringify(entries, null, 2) + "\n");
}

function countDiskImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

async function optimizeWebpUnder100KB(inputBuffer) {
  let width = 1000;
  let quality = 74;
  let out = await sharp(inputBuffer)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (out.length >= MAX_BYTES && quality > 28) {
    quality -= 8;
    if (quality <= 54 && width > 840) width = 840;
    if (quality <= 38 && width > 680) width = 680;
    out = await sharp(inputBuffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (out.length >= MAX_BYTES) {
    out = await sharp(inputBuffer)
      .resize({ width: 560, withoutEnlargement: true })
      .webp({ quality: 26, effort: 6 })
      .toBuffer();
  }

  const meta = await sharp(out).metadata();
  if (out.length >= MAX_BYTES) {
    throw new Error(`Image still >= 100KB (${out.length} bytes) after max compression`);
  }
  return {
    buffer: out,
    width: meta.width || width,
    height: meta.height || Math.round(width * 0.66),
    bytes: out.length,
  };
}

export async function generateImageForItem(item) {
  if (!item || item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`Item ${item?.slug} is not eligible for image generation`);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  const publicSrc = `/images/articulos/${item.slug}.webp`;
  const log = loadLog();

  // Fast return if already generated and valid < 100 KB
  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      const meta = await sharp(outPath).metadata();
      return {
        src: publicSrc,
        width: meta.width || 840,
        height: meta.height || 560,
        bytes: stat.size,
        alt: item.imageAlt || `Fotografía editorial de ${item.title.toLowerCase()}`,
      };
    }
  }

  // HARD CAP GUARD: MAX_TOTAL_IMAGES = 20
  const existingDiskCount = countDiskImages();
  const existingLoggedSlugs = new Set(log.map((e) => e.slug));
  if (
    existingDiskCount >= MAX_TOTAL_IMAGES ||
    (!existingLoggedSlugs.has(item.slug) && existingLoggedSlugs.size >= MAX_TOTAL_IMAGES)
  ) {
    throw new Error(
      `STRICT IMAGE CAP REACHED (${existingDiskCount}/${MAX_TOTAL_IMAGES} on disk, ${existingLoggedSlugs.size}/${MAX_TOTAL_IMAGES} logged): Blocking API call for ${item.slug}`
    );
  }

  const token = loadEnvToken();
  if (!token) throw new Error("DP_IMG_TOKEN missing in environment or .env.local");

  const usedSigs = new Set(log.map((e) => e.signature));
  const seed = hashSeed(item.slug);
  let attemptOffset = 0;
  let angle, lighting, setting, palette, signature;
  do {
    angle = CAMERA_ANGLES[(seed + attemptOffset * 3) % CAMERA_ANGLES.length];
    lighting = LIGHTINGS[(seed + attemptOffset * 5 + 1) % LIGHTINGS.length];
    setting = SETTINGS[(seed + attemptOffset * 7 + 2) % SETTINGS.length];
    palette = PALETTES[(seed + attemptOffset * 11 + 3) % PALETTES.length];
    signature = `${angle}|${lighting}|${setting}|${palette}`;
    attemptOffset++;
  } while (usedSigs.has(signature) && attemptOffset < 40);

  const subject = item.uniqueVisualBrief || item.amazonFocus || item.title;
  const prompt = `${angle} of ${subject}, arranged neatly in ${setting}, illuminated by ${lighting}, color palette of ${palette}`;

  const retryDelays = [3000, 8000, 15000, 25000];
  let data = null;
  let lastErr = null;

  for (let i = 0; i <= retryDelays.length; i++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-dp-token": token,
        },
        body: JSON.stringify({
          slug: item.slug,
          prompt,
          size: "landscape",
        }),
        signal: AbortSignal.timeout(90000),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok || !j.b64_json) {
        const errText = String(j?.error || `HTTP ${res.status}`);
        if (/billing|insufficient_quota|invalid_api_key|model_not_found|unauthorized/i.test(errText)) {
          throw new Error(`FATAL_IMAGE_API_ERROR: ${errText}`);
        }
        throw new Error(errText);
      }
      data = j;
      break;
    } catch (err) {
      lastErr = err;
      if (/FATAL_IMAGE_API_ERROR|billing|insufficient_quota|invalid_api_key|model_not_found/i.test(String(err))) {
        throw err;
      }
      if (i < retryDelays.length) {
        await new Promise((r) => setTimeout(r, retryDelays[i]));
      }
    }
  }

  if (!data?.b64_json) {
    throw lastErr || new Error("Image generation failed after retries");
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const opt = await optimizeWebpUnder100KB(rawBuf);
  fs.writeFileSync(outPath, opt.buffer);

  const record = {
    slug: item.slug,
    subject,
    setting,
    lighting,
    palette,
    angle,
    signature,
    prompt,
    model: data.model || "gpt-image-2.5-flare",
    quality: "low",
    output_format: "webp",
    bytes: opt.bytes,
    width: opt.width,
    height: opt.height,
    createdAt: new Date().toISOString(),
  };

  const nextLog = [...log.filter((e) => e.slug !== item.slug), record];
  saveLog(nextLog);

  return {
    src: publicSrc,
    width: opt.width,
    height: opt.height,
    bytes: opt.bytes,
    alt: item.imageAlt || `Fotografía realista de ${item.title.toLowerCase()}`,
  };
}

// CLI usage: node scripts/generate-image.mjs --slug <slug>
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const slugIdx = process.argv.indexOf("--slug");
  const slug = slugIdx >= 0 ? process.argv[slugIdx + 1] : "";
  if (!slug) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug>");
    process.exit(1);
  }
  const planPath = path.join(ROOT, "data", "seo-plan.json");
  const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
  const item = plan.find((x) => x.slug === slug);
  if (!item) {
    console.error("Slug not found in data/seo-plan.json:", slug);
    process.exit(1);
  }
  generateImageForItem(item)
    .then((res) => console.log("IMAGE_GENERATED:", JSON.stringify(res)))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
