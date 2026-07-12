#!/usr/bin/env node
/**
 * gen-assets.mjs — regenerates OBRYS raster assets from source SVGs.
 *
 * Produces:
 *   assets/favicon/icon-192.png        192x192, from favicon.svg
 *   assets/favicon/icon-512.png        512x512, from favicon.svg
 *   assets/favicon/apple-touch-icon.png 180x180, from favicon.svg, flattened onto
 *                                       solid #1A1917 (no alpha — required by iOS)
 *   assets/img/og.jpg                  1200x630 JPEG, brand card composed as an
 *                                       inline SVG (wordmark + tagline + datum line)
 *
 * Usage: node scripts/gen-assets.mjs
 * Requires: sharp (devDependency — also reused by Task 14 for photo optimization).
 *
 * Re-run this whenever favicon.svg or the OG copy/palette changes; the outputs
 * are committed to the repo so a rebuild isn't required to view the site.
 */
import { readFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const FAVICON_DIR = path.join(ROOT, "assets", "favicon");
const IMG_DIR = path.join(ROOT, "assets", "img");

const GRAPHITE = "#1A1917";
const PLASTER = "#EDE8E0";
const BRASS = "#B08D4F";

async function ensureDirs() {
  await mkdir(FAVICON_DIR, { recursive: true });
  await mkdir(IMG_DIR, { recursive: true });
}

async function genFavicons() {
  const svgPath = path.join(FAVICON_DIR, "favicon.svg");
  const svg = await readFile(svgPath);

  await sharp(svg, { density: 384 })
    .resize(192, 192)
    .png()
    .toFile(path.join(FAVICON_DIR, "icon-192.png"));

  await sharp(svg, { density: 384 })
    .resize(512, 512)
    .png()
    .toFile(path.join(FAVICON_DIR, "icon-512.png"));

  // Apple touch icon: flatten onto solid graphite so there is no alpha
  // channel (iOS renders transparency as black, which is fine here since
  // the mark already sits on a graphite square — flatten() makes it explicit).
  await sharp(svg, { density: 384 })
    .resize(180, 180)
    .flatten({ background: GRAPHITE })
    .png()
    .toFile(path.join(FAVICON_DIR, "apple-touch-icon.png"));
}

function ogSvg() {
  const w = 1200;
  const h = 630;
  const datumY = h - 140;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${GRAPHITE}"/>
  <text x="90" y="330" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="180" letter-spacing="6" fill="${PLASTER}">OBRYS</text>
  <text x="92" y="400" font-family="Arial, Helvetica, sans-serif" font-weight="400" font-size="40" letter-spacing="2" fill="${PLASTER}" opacity="0.82">Architecture &amp; interior · Kyiv</text>
  <line x1="90" y1="${datumY}" x2="${w - 90}" y2="${datumY}" stroke="${BRASS}" stroke-width="4"/>
  <line x1="90" y1="${datumY - 16}" x2="90" y2="${datumY + 16}" stroke="${BRASS}" stroke-width="4"/>
  <line x1="${w - 90}" y1="${datumY - 16}" x2="${w - 90}" y2="${datumY + 16}" stroke="${BRASS}" stroke-width="4"/>
</svg>`;
}

async function genOg() {
  const svgBuffer = Buffer.from(ogSvg());
  const outFile = path.join(IMG_DIR, "og.jpg");
  try {
    await sharp(svgBuffer).jpeg({ quality: 90 }).toFile(outFile);
    // Sanity-check that text actually rasterized (not just the flat background):
    // a render with no fontconfig/pango support would still produce a valid
    // JPEG of the right size, so this alone doesn't prove text worked, but a
    // failed toFile() call below is the primary failure mode we guard against.
  } catch (err) {
    console.warn("SVG text composition failed, falling back to a solid brand card:", err.message);
    const fallback = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <rect width="1200" height="630" fill="${GRAPHITE}"/>
      <rect x="90" y="290" width="420" height="10" fill="${BRASS}"/>
    </svg>`;
    await sharp(Buffer.from(fallback)).jpeg({ quality: 90 }).toFile(outFile);
  }
}

async function report() {
  const files = [
    path.join(FAVICON_DIR, "icon-192.png"),
    path.join(FAVICON_DIR, "icon-512.png"),
    path.join(FAVICON_DIR, "apple-touch-icon.png"),
    path.join(IMG_DIR, "og.jpg"),
  ];
  for (const f of files) {
    const meta = await sharp(f).metadata();
    console.log(`${path.relative(ROOT, f)} — ${meta.width}x${meta.height} ${meta.format}`);
  }
}

async function main() {
  await ensureDirs();
  await genFavicons();
  await genOg();
  await report();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
