#!/usr/bin/env node
/**
 * gen-images.mjs — generates responsive AVIF/WebP/JPEG variants of the OBRYS
 * project photography from the curated originals in assets/img/src/.
 *
 * Source photos (2200px-wide JPEGs, credited in assets/img/CREDITS.md):
 *   hero.jpg, podil-riverhouse.jpg, sikorsky-lounge.jpg, lypky-atelier.jpg,
 *   trukhaniv-pavilion.jpg, obolon-waterline.jpg, kontraktova-loft.jpg
 *
 * Output: assets/img/<name>-<width>.<avif|webp|jpg>
 *   - Work-card photos: 640 / 960 / 1280w
 *   - Hero photo:       1280 / 1920 / 2560w
 *
 * All variants keep the source's native aspect ratio (no crop) so the plain
 * <img> intrinsic ratio is correct; the CSS aspect-ratio on each card's
 * .work__media box (which differs per card/breakpoint) crops via object-fit:
 * cover, independent of the file's own ratio.
 *
 * Metadata (EXIF/ICC/GPS) is stripped — sharp does not carry it over unless
 * .withMetadata() is called, so the default pipeline below already does this.
 *
 * Usage: node scripts/gen-images.mjs
 * Requires: sharp (devDependency).
 */
import { readdir, mkdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SRC_DIR = path.join(ROOT, "assets", "img", "src");
const OUT_DIR = path.join(ROOT, "assets", "img");

const CARD_WIDTHS = [640, 960, 1280];
// Sources are 2200px wide; 2560 would silently be capped to 2200 by
// withoutEnlargement below while the filename still claimed "2560", which
// would mislabel the srcset width descriptor. Cap the largest hero step at
// the source's native width instead.
const HERO_WIDTHS = [1280, 1920, 2200];

const QUALITY = { avif: 50, webp: 72, jpeg: 78 };

const SOURCES = [
  { name: "hero", widths: HERO_WIDTHS },
  { name: "podil-riverhouse", widths: CARD_WIDTHS },
  { name: "sikorsky-lounge", widths: CARD_WIDTHS },
  { name: "lypky-atelier", widths: CARD_WIDTHS },
  { name: "trukhaniv-pavilion", widths: CARD_WIDTHS },
  { name: "obolon-waterline", widths: CARD_WIDTHS },
  { name: "kontraktova-loft", widths: CARD_WIDTHS },
];

async function verifySources() {
  const found = new Set(await readdir(SRC_DIR));
  const missing = SOURCES.filter((s) => !found.has(`${s.name}.jpg`));
  if (missing.length) {
    throw new Error(
      `Missing source photo(s): ${missing.map((s) => `${s.name}.jpg`).join(", ")} in ${SRC_DIR}`
    );
  }
}

async function genVariant(srcPath, width, format) {
  const outFile = path.join(OUT_DIR, `${path.basename(srcPath, ".jpg")}-${width}.${format === "jpeg" ? "jpg" : format}`);
  const pipeline = sharp(srcPath).resize({ width, withoutEnlargement: true });

  if (format === "avif") {
    await pipeline.avif({ quality: QUALITY.avif }).toFile(outFile);
  } else if (format === "webp") {
    await pipeline.webp({ quality: QUALITY.webp }).toFile(outFile);
  } else {
    await pipeline.jpeg({ quality: QUALITY.jpeg, mozjpeg: true }).toFile(outFile);
  }
  return outFile;
}

async function genAll() {
  const outputs = [];
  for (const { name, widths } of SOURCES) {
    const srcPath = path.join(SRC_DIR, `${name}.jpg`);
    for (const width of widths) {
      for (const format of ["avif", "webp", "jpeg"]) {
        outputs.push(await genVariant(srcPath, width, format));
      }
    }
  }
  return outputs;
}

async function report(outputs) {
  let totalBytes = 0;
  for (const f of outputs) {
    const [meta, stats] = await Promise.all([sharp(f).metadata(), stat(f)]);
    const kb = (stats.size / 1024).toFixed(1);
    totalBytes += stats.size;
    console.log(`${path.relative(ROOT, f)} — ${meta.width}x${meta.height} ${meta.format} (${kb} KB)`);
  }
  console.log(`\n${outputs.length} files generated, ${(totalBytes / 1024 / 1024).toFixed(2)} MB total.`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await verifySources();
  const outputs = await genAll();
  await report(outputs);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
