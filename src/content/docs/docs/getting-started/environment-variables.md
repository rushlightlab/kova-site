---
title: Environment Variables
description: Complete reference of Kova runtime environment variables.
---

| Variable                                           | Required    | Default                 | Purpose                                                                                                                                     |
| :------------------------------------------------- | :---------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `KOVA_ENCRYPTION_KEY`                              | **Yes**     | —                       | 32-byte hex or base64 key for AES-256-GCM encryption of saved S3 credentials.                                                               |
| `KOVA_ENCRYPTION_KEY_PREVIOUS`                     | No          | —                       | Previous key for zero-downtime key rotation (`bun apps/server/dist/crypto/reencrypt-cli.js` in Docker, or `bun run cli:reencrypt` locally). |
| `KOVA_BASE_URL`                                    | Recommended | `http://localhost:3000` | Public origin for cookies, Passkeys RP ID, OIDC callbacks, and `/s/:token` links.                                                           |
| `KOVA_PORT`                                        | No          | `3000`                  | HTTP port bound by Kova.                                                                                                                    |
| `KOVA_DB_PATH`                                     | No          | `/data/kova.db`         | Local SQLite database path (WAL mode enabled automatically).                                                                                |
| `KOVA_TURSO_URL` / `KOVA_TURSO_AUTH_TOKEN`         | No          | —                       | Optional remote libSQL/Turso database connection.                                                                                           |
| `KOVA_TRUSTED_PROXIES`                             | No          | _(none)_                | Trusted reverse-proxy CIDRs (e.g. `127.0.0.1,10.0.0.0/8`) or hop count (local peers).                                                       |
| `KOVA_CLIENT_IP_HEADER`                            | No          | `x-forwarded-for`       | Forwarded client-IP header (`x-forwarded-for` or `cf-connecting-ip` behind Cloudflare).                                                     |
| `KOVA_ALLOW_PRIVATE_ENDPOINTS`                     | No          | `false`                 | Allow connections to loopback/RFC1918 endpoints (local MinIO, Garage, RustFS).                                                              |
| `KOVA_ADMIN_EMAIL` / `KOVA_ADMIN_PASSWORD`         | No          | —                       | Headless first-run Admin seed when zero users exist (recommended on public hosts).                                                          |
| `KOVA_OIDC_ISSUER` / `CLIENT_ID` / `CLIENT_SECRET` | No          | —                       | Optional OIDC/SSO login (Authentik, Authelia, Pocket ID, Keycloak, Okta).                                                                   |
| `KOVA_OIDC_AUTO_PROVISION`                         | No          | `false`                 | Auto-creates new OIDC users as **Member** with zero bucket scopes when `true`.                                                              |
| `KOVA_OIDC_ALLOW_IMPLICIT_LINKING`                 | No          | `false`                 | Allow OIDC sign-in to implicitly link to pre-existing password accounts by email.                                                           |
