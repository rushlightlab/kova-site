// Converts the product screenshots in scripts/screens-src/ (1600x900 PNG, captured from
// the real app in light and dark mode) into the WebP files the landing hero serves from
// public/screens/. Run after replacing a screenshot:
//   bun run screens
import { mkdirSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import sharp from "sharp";

const ROOT = join(import.meta.dirname, "..");
const SRC_DIR = join(ROOT, "scripts", "screens-src");
const OUT_DIR = join(ROOT, "public", "screens");

// Full size for desktop and 2x screens, a smaller one for phones.
const WIDTHS = [1600, 960];

mkdirSync(OUT_DIR, { recursive: true });

for (const file of readdirSync(SRC_DIR).filter((name) => name.endsWith(".png"))) {
  const name = basename(file, ".png");

  for (const width of WIDTHS) {
    const out = join(OUT_DIR, `${name}-${width}.webp`);

    const info = await sharp(join(SRC_DIR, file))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 86, effort: 6 })
      .toFile(out);

    console.log(
      `${name}-${width}.webp  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`,
    );
  }
}
