---
title: Environment Variables
description: Copy-paste .env template and complete reference of Kova runtime environment variables.
---

## Copy-paste template

Copy this block into your env file (`kova.env` for `docker run`, `.env` for Compose) or paste it into Coolify's **Developer View** / Dokploy's **Environment** tab, then fill in the placeholders. Generate `KOVA_ENCRYPTION_KEY` **once** with `openssl rand -hex 32` and keep it.

```dotenv title="kova.env"
# Exact public origin in your browser (scheme + host + port)
KOVA_BASE_URL=https://kova.example.com

# Required: 32-byte key (64 hex chars or base64) that encrypts saved S3 credentials
KOVA_ENCRYPTION_KEY=<generated-64-hex-key>

# Recommended on public hosts (skips unauthenticated /setup when zero users exist):
KOVA_ADMIN_EMAIL=you@example.com
KOVA_ADMIN_PASSWORD=<strong-12+-char-password>

# Behind a reverse proxy: the address the proxy connects from, as a single /32
# KOVA_TRUSTED_PROXIES=172.17.0.1/32
# Only when Kova sits directly behind Cloudflare (and Cloudflare is trusted above):
# KOVA_CLIENT_IP_HEADER=cf-connecting-ip

# Set true to connect to local/LAN MinIO, Garage, or RustFS:
# KOVA_ALLOW_PRIVATE_ENDPOINTS=true
```

Keep the file at mode `600` (`chmod 600 kova.env`), never commit it to Git, and store a copy in your password manager, separate from `/data`. Docker reads env files when it **creates** a container, so recreate the container after editing (`docker compose up -d`, or `docker rm -f kova` and your `docker run` command).

Boolean variables are on when set to `true` or `1`. For variables that default to `false`, anything else (including an empty value) means `false`. Variables that default to `true` stay on when unset or empty; set them to `false` to turn them off.

## Core

| Variable                       | Required    | Default                 | Purpose                                                                                                                                                                                                                                        |
| :----------------------------- | :---------- | :---------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `KOVA_ENCRYPTION_KEY`          | **Yes**     | —                       | 32-byte hex or base64 key for `AES-256-GCM` encryption of saved S3 credentials. Generate once and keep it.                                                                                                                                     |
| `KOVA_ENCRYPTION_KEY_PREVIOUS` | No          | —                       | The old key during a rotation, so Kova can still read values the CLI hasn't re-encrypted yet. Rotation needs two restarts; see [Encryption Key Rotation](/docs/security/encryption-key-rotation/).                                             |
| `KOVA_AUTH_SECRET`             | No          | Derived from the key    | Secret for sign-in sessions and share passcode cookies. When unset, Kova derives it from `KOVA_ENCRYPTION_KEY`, so rotating that key signs everyone out. Set it (32+ characters, for example `openssl rand -hex 32`) to keep the two separate. |
| `KOVA_BASE_URL`                | Recommended | `http://localhost:3000` | Public origin for cookies, the Passkeys RP ID, OIDC callbacks, CORS rules, and `/s/:token` links. Must match the browser address exactly.                                                                                                      |
| `KOVA_PORT`                    | No          | `3000`                  | HTTP port Kova listens on.                                                                                                                                                                                                                     |
| `NODE_ENV`                     | No          | `development`           | The Docker image sets `production`. Production trusts only the `KOVA_BASE_URL` origin, enables sign-in rate limits, and sends HSTS over HTTPS. Leave it alone unless you run from source.                                                      |

## Database

| Variable                | Required | Default                         | Purpose                                                                                                                                                              |
| :---------------------- | :------- | :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `KOVA_DB_PATH`          | No       | `./data/kova.db`                | Local SQLite file (WAL mode). The Docker image sets `/data/kova.db`.                                                                                                 |
| `KOVA_TURSO_URL`        | No       | —                               | Remote libSQL / Turso database URL. When set, Kova uses it instead of `KOVA_DB_PATH`. See [Turso / libSQL](/docs/self-hosting/turso-libsql/).                        |
| `KOVA_TURSO_AUTH_TOKEN` | No       | —                               | Auth token for `KOVA_TURSO_URL`.                                                                                                                                     |
| `KOVA_BACKUP_DIR`       | No       | `backups/` next to the database | Where scheduled and manual database backups are written. With the Docker image that's `/data/backups`. See [Backups & Restore](/docs/self-hosting/backups-restore/). |

## Network & reverse proxy

| Variable                       | Required | Default  | Purpose                                                                                                                                                                                                                                                                    |
| :----------------------------- | :------- | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `KOVA_TRUSTED_PROXIES`         | No       | _(none)_ | Comma-separated addresses Kova accepts forwarded client IPs from: IPv4 or IPv6 addresses, IPv4 CIDRs (IPv6 CIDRs are ignored), or a hop count such as `1`. Use your proxy's own `/32`. See [Reverse Proxies & Trusted IPs](/docs/self-hosting/reverse-proxy-trusted-ips/). |
| `KOVA_CLIENT_IP_HEADER`        | No       | _(none)_ | Set to `cf-connecting-ip` when Kova sits directly behind Cloudflare. Only read when the connection comes from a trusted proxy. Without it, Kova reads `X-Forwarded-For` from trusted proxies.                                                                              |
| `KOVA_ALLOW_PRIVATE_ENDPOINTS` | No       | `false`  | Allow storage endpoints on localhost, `.local` names, and private or reserved IP ranges (local MinIO, Garage, RustFS). See [SSRF & Private Endpoints](/docs/security/ssrf-private-endpoints/).                                                                             |

## Accounts & sign-in

| Variable                           | Required | Default      | Purpose                                                                                                                                                                                                                       |
| :--------------------------------- | :------- | :----------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `KOVA_ADMIN_EMAIL`                 | No       | —            | Creates the first Admin on startup when no users exist, so `/setup` is never exposed. Recommended on public hosts.                                                                                                            |
| `KOVA_ADMIN_PASSWORD`              | No       | —            | Password for that Admin: 12+ characters with upper and lower case, a digit, and a symbol.                                                                                                                                     |
| `KOVA_OIDC_ISSUER`                 | No       | —            | OIDC issuer URL (Authentik, Authelia, Pocket ID, Keycloak, Okta). OIDC turns on when the issuer, client ID, and secret are set.                                                                                               |
| `KOVA_OIDC_CLIENT_ID`              | No       | —            | OIDC client ID.                                                                                                                                                                                                               |
| `KOVA_OIDC_CLIENT_SECRET`          | No       | —            | OIDC client secret.                                                                                                                                                                                                           |
| `KOVA_OIDC_NAME`                   | No       | `OIDC / SSO` | Button label on the sign-in screen.                                                                                                                                                                                           |
| `KOVA_OIDC_AUTO_PROVISION`         | No       | `false`      | Creates unknown OIDC users as **Member** with no bucket access until an Admin grants it.                                                                                                                                      |
| `KOVA_OIDC_ALLOW_IMPLICIT_LINKING` | No       | `true`       | Lets an OIDC sign-in link to an existing Kova user with the same email, so users an Admin created can sign in with SSO. The identity provider must assert `email_verified` for that address. Set `false` to turn linking off. |

## Transfers & operations

| Variable                      | Required | Default  | Purpose                                                                                                                                                                                                                                         |
| :---------------------------- | :------- | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `KOVA_MAX_UPLOAD_CONCURRENCY` | No       | `4`      | How many parts of one multipart upload the web uploader sends at the same time (`1`–`16`). Lower it on slow links, raise it on fast ones.                                                                                                       |
| `KOVA_ZIP_MAX_FILES`          | No       | `100000` | Most files one authenticated ZIP download (selected items, a folder, or a whole bucket) can include after folders are expanded recursively. Raise it for larger buckets or lower it to cap job size.                                            |
| `KOVA_ZIP_MAX_BYTES`          | No       | `0`      | Most bytes one authenticated ZIP download can include. `0` means no aggregate size cap (the default); set a byte count, for example `1073741824` for 1 GiB, to enforce one. Public share ZIP limits are separate.                               |
| `KOVA_ACCESS_LOG`             | No       | `true`   | Writes one JSON line per HTTP request to stdout (`docker logs kova`) with the method, route, status, duration, user ID, and request ID. Successful health checks aren't logged. Set `false` or `0` to turn it off.                              |
| `KOVA_METRICS_TOKEN`          | No       | —        | Bearer token (16+ characters) for `GET /api/metrics` (Prometheus format), sent as `Authorization: Bearer <token>`. When unset, only a signed-in Admin can read metrics. See [Upgrading & Health Checks](/docs/self-hosting/upgrading/#metrics). |
