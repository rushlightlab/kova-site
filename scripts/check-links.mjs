// Checks every internal link and anchor in the built site (dist/).
// Usage: bun run build && bun run check:links
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const DIST = join(import.meta.dirname, "..", "dist");
const SITE = new URL(process.env.SITE_URL ?? "https://kova.rushlightlab.com");
const SKIP_SCHEMES = /^(?:mailto:|tel:|javascript:|data:|blob:)/i;
const ATTR_PATTERN = /\s(?:href|src|content)="([^"]*)"/g;
const ID_PATTERN = /\s(?:id|name)="([^"]*)"/g;

if (!existsSync(DIST)) {
  console.error("dist/ not found. Run `bun run build` first.");
  process.exit(1);
}

function listHtmlFiles(dir) {
  const files = [];

  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);

    if (statSync(full).isDirectory()) {
      files.push(...listHtmlFiles(full));
    } else if (entry.endsWith(".html")) {
      files.push(full);
    }
  }

  return files;
}

function decodeEntities(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function readRedirectSources() {
  const file = join(DIST, "_redirects");
  const sources = new Set();

  if (!existsSync(file)) return sources;

  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const source = line.trim().split(/\s+/)[0];

    if (source && !source.startsWith("#")) sources.add(source);
  }

  return sources;
}

// Maps a URL path to the file in dist/ that serves it, or null. Mirrors Cloudflare's
// "auto-trailing-slash" handling: /a/ and /a can be served by a/index.html or a.html.
function resolveTarget(pathname) {
  const clean = safeDecode(pathname);

  const candidates = clean.endsWith("/")
    ? [join(DIST, clean, "index.html"), join(DIST, `${clean.slice(0, -1)}.html`)]
    : [join(DIST, clean), join(DIST, clean, "index.html"), join(DIST, `${clean}.html`)];

  return (
    candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null
  );
}

const idCache = new Map();

function idsIn(file) {
  const cached = idCache.get(file);

  if (cached) return cached;

  const ids = new Set();

  for (const match of readFileSync(file, "utf8").matchAll(ID_PATTERN)) {
    ids.add(decodeEntities(match[1]));
  }

  idCache.set(file, ids);

  return ids;
}

const redirectSources = readRedirectSources();
const htmlFiles = listHtmlFiles(DIST);
const problems = [];
let checked = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const pagePath = `/${relative(DIST, file).split(sep).join("/")}`.replace(/index\.html$/, "");
  const pageUrl = new URL(pagePath, SITE);

  for (const match of html.matchAll(ATTR_PATTERN)) {
    const raw = decodeEntities(match[1]).trim();
    const isContentAttr = match[0].trimStart().startsWith("content=");

    if (!raw || SKIP_SCHEMES.test(raw)) continue;

    // <meta content="..."> only matters when it holds a URL on this site (og:image, og:url).
    if (isContentAttr && !raw.startsWith(SITE.origin)) continue;

    let url;

    try {
      url = new URL(raw, pageUrl);
    } catch {
      continue;
    }

    if (url.origin !== SITE.origin) continue;

    checked += 1;

    const sameDocument = raw.startsWith("#");
    const target = sameDocument ? file : resolveTarget(url.pathname);

    if (!target) {
      if (!redirectSources.has(url.pathname)) {
        problems.push(`${pagePath}: broken link ${raw}`);
      }

      continue;
    }

    const anchor = safeDecode(url.hash.slice(1));

    if (anchor && target.endsWith(".html") && !idsIn(target).has(anchor)) {
      problems.push(`${pagePath}: missing anchor ${raw}`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} broken link(s) in ${htmlFiles.length} pages.`);
  process.exit(1);
}

console.log(`Checked ${checked} internal links in ${htmlFiles.length} pages: all good.`);
