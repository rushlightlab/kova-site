---
title: Quickstart
description: Deploy Kova in one container in under a minute.
---

Kova ships as a single multi-architecture Docker container (`linux/amd64`, `linux/arm64`) with embedded SQLite—no PostgreSQL or Redis required.

## 1. Run with Docker

```bash
docker run -d \
  --name kova \
  -p 3000:3000 \
  -e KOVA_ENCRYPTION_KEY="$(openssl rand -hex 32)" \
  -e KOVA_BASE_URL="http://localhost:3000" \
  -v kova_data:/data \
  ghcr.io/rushlightlab/kova:latest
```

## 2. First-Run Setup

Open `http://localhost:3000/setup` to create your initial **Admin** account. Once created, `/setup` permanently locks and redirects to `/login`.

For headless deployments, set `KOVA_ADMIN_EMAIL` and `KOVA_ADMIN_PASSWORD` (minimum 12 characters with mixed case, number, and symbol) to bootstrap the Admin account automatically on first boot.
