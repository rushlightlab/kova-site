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
```

## Deploy

Production is configured for **Cloudflare Workers Static Assets** via [`wrangler.jsonc`](./wrangler.jsonc):

- Build command: `bun run build`
- Deploy command: `npx wrangler deploy`
- Output directory: `./dist`
