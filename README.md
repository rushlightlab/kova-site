# Kova Site

Docs and landing page for [Kova](https://github.com/rushlightlab/kova) — the self-hosted S3 & R2 object storage client in one container. Built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build) with static output (`dist/`).

Production URL: **https://kova.rushlightlab.com**

## Development

```bash
bun install
bun run dev          # http://localhost:4321
bun run build        # static output in dist/
bun run lint         # oxlint
bun run format       # oxfmt
bun run format:check
bun run check:links  # after build: every internal link and #anchor in dist/
```

## Deploy

Production is configured for **Cloudflare Workers Static Assets** via [`wrangler.jsonc`](./wrangler.jsonc). Wrangler is pinned in `devDependencies`, so deploys use the same version everywhere:

```bash
bun run deploy       # bun run build && wrangler deploy
```

- Build command: `bun run build`
- Deploy command: `bunx wrangler deploy`
- Output directory: `./dist`

`public/_headers` sets security headers and long-lived caching for `/_astro/*`, and `public/_redirects` sends `/docs` to the quickstart with a `301`. Both are copied into `dist/` and read by Cloudflare.

Set `SITE_URL` to build for another origin (canonical URLs, Open Graph tags, sitemap, and `robots.txt` follow it):

```bash
SITE_URL=https://docs.example.com bun run build
```
