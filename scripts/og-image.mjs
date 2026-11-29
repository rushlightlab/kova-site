// Renders the 1200x630 Open Graph images in public/og/ from SVG.
// Text is converted to outlines with opentype.js so the result doesn't depend on
// installed system fonts. Run after changing copy or branding:
//   bun run og
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import opentype from "opentype.js";
import sharp from "sharp";

const ROOT = join(import.meta.dirname, "..");
const OUT_DIR = join(ROOT, "public", "og");
const HOST = new URL(process.env.SITE_URL ?? "https://kova.rushlightlab.com").host;

const WIDTH = 1200;
const HEIGHT = 630;

const COLORS = {
  bg: "#111312",
  ink: "#ecefec",
  muted: "#969c97",
  faint: "rgba(236, 239, 236, 0.1)",
  signal: "#ff6730",
};

function loadFont(file) {
  const buffer = readFileSync(join(ROOT, "node_modules", "@fontsource", file));

  return opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.length));
}

const fonts = {
  brand: loadFont("syne/files/syne-latin-700-normal.woff"),
  mono: loadFont("dm-mono/files/dm-mono-latin-400-normal.woff"),
  monoMedium: loadFont("dm-mono/files/dm-mono-latin-500-normal.woff"),
};

// Outlined text as an SVG path. letterSpacing is in em, like CSS.
function text(font, value, x, y, size, fill, letterSpacing = 0) {
  const d = font.getPath(value, x, y, size, { letterSpacing }).toPathData(2);

  return `<path d="${d}" fill="${fill}"/>`;
}

function textWidth(font, value, size, letterSpacing = 0) {
  return font.getAdvanceWidth(value, size, { letterSpacing });
}

// The Kova "Origami Core" mark, drawn on a 64x64 grid.
function mark(x, y, size, color) {
  const scale = size / 64;

  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}">
    <path d="M32 9L52 20.5L46 24L32 16L18 24L12 20.5L32 9Z"/>
    <path d="M32 21.5L40 26L32 30.5L24 26L32 21.5Z"/>
    <path d="M12 26.5L29.5 36.5V54.5L12 44.5V26.5Z"/>
    <path d="M52 26.5L34.5 36.5V54.5L52 44.5V26.5Z" fill-opacity="0.45"/>
  </g>`;
}

function pill(label, rightEdge, baseline) {
  const size = 22;
  const padX = 18;
  const width = textWidth(fonts.monoMedium, label, size) + padX * 2;
  const x = rightEdge - width;

  return `<rect x="${x}" y="${baseline - 34}" width="${width}" height="48" rx="10" fill="${COLORS.signal}"/>
    ${text(fonts.monoMedium, label, x + padX, baseline, size, "#ffffff")}`;
}

function render(spec) {
  const left = 88;
  const maxWidth = WIDTH - left * 2;
  const widest = Math.max(...spec.title.map((line) => textWidth(fonts.brand, line, 100, -0.035)));
  const titleSize = Math.min(spec.titleSize, Math.floor((maxWidth / widest) * 100));
  const lineHeight = titleSize * 1.02;
  const titleTop = 300 - ((spec.title.length - 1) * lineHeight) / 2;

  const titleLines = spec.title
    .map((line, i) =>
      text(fonts.brand, line, left, titleTop + i * lineHeight, titleSize, COLORS.ink, -0.035),
    )
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${COLORS.bg}"/>
  <rect x="24.5" y="24.5" width="${WIDTH - 49}" height="${HEIGHT - 49}" rx="20" fill="none" stroke="${COLORS.faint}"/>
  ${mark(800, 110, 420, "rgba(255, 103, 48, 0.07)")}
  ${mark(left, 70, 52, COLORS.signal)}
  ${text(fonts.brand, "kova", left + 66, 109, 40, COLORS.ink, -0.02)}
  ${titleLines}
  <rect x="${left}" y="498" width="64" height="4" rx="2" fill="${COLORS.signal}"/>
  ${text(fonts.mono, spec.tagline, left, 556, 26, COLORS.muted)}
  ${pill(spec.pill, WIDTH - 88, 112)}
</svg>`;
}

const images = [
  {
    file: "kova.png",
    title: ["Your buckets.", "One clean view."],
    titleSize: 104,
    tagline: `Self-hosted S3 · R2 · B2 · MinIO browser — ${HOST}`,
    pill: "one container",
  },
  {
    file: "kova-docs.png",
    title: ["Deploy, connect,", "and share safely."],
    titleSize: 92,
    tagline: `Guides and reference for Kova — ${HOST}/docs`,
    pill: "documentation",
  },
];

mkdirSync(OUT_DIR, { recursive: true });

for (const image of images) {
  const svg = render(image);
  const out = join(OUT_DIR, image.file);

  await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(out);
  console.log(`Wrote ${out}`);
}
