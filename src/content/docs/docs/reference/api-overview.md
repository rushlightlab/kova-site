---
title: API Overview
description: How Kova's HTTP API is organized, how requests are authenticated, and the rules every request must follow.
---

Kova's web app talks to the server through a JSON API under `/api/*`. This page maps out the route groups so you can debug requests, write proxy rules, or monitor the right endpoints. The API is built for Kova's own web app and isn't a stable public API yet: routes and payloads can change between minor versions.

## Route groups

| Prefix                   | Sign-in      | What it does                                                                                                                                                                       |
| :----------------------- | :----------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/health`            | No           | Readiness probe: `{ status, version, db, uptimeSec }`. See [Health check](/docs/self-hosting/upgrading/#health-check).                                                             |
| `/api/metrics`           | Bearer token | Prometheus metrics, protected by `KOVA_METRICS_TOKEN`.                                                                                                                             |
| `/api/auth/*`            | Mixed        | Sign-in, sign-out, passkeys, and OIDC callbacks, plus first-run setup, password changes, and your sessions. Public sign-up is disabled.                                            |
| `/api/connections`       | Yes          | List connections; Admins create, edit, delete, and test them, and set their icons.                                                                                                 |
| `/api/buckets`           | Yes          | List, create, and delete buckets; read and apply CORS; clean up unfinished multipart uploads; search index status and reindex.                                                     |
| `/api/objects`           | Yes          | List folders; presigned download and upload URLs; create folders; rename, move, and delete; ZIP downloads; transfers through Kova; read metadata, save edits, and update metadata. |
| `/api/multipart`         | Yes          | Create, sign parts for, complete, and abort multipart uploads.                                                                                                                     |
| `/api/bookmarks`         | Yes          | Your pinned folders.                                                                                                                                                               |
| `/api/search`            | Yes          | Search indexed files and manage bucket indexes.                                                                                                                                    |
| `/api/shares`            | Yes          | Create, edit, list, and revoke share links.                                                                                                                                        |
| `/api/public/shares/*`   | No           | What share link visitors use: open a share, unlock it with a passcode, download, and get upload URLs.                                                                              |
| `/api/users`             | Admin        | Users, roles, scope rules, password resets, and passkey removal.                                                                                                                   |
| `/api/activity`          | Yes          | Activity log entries and CSV/JSON export, filtered to what you can see.                                                                                                            |
| `/api/settings/activity` | Yes / Admin  | Read the audit policy; Admins change retention, download tracking, and the webhook URL.                                                                                            |

Everything outside `/api/*` serves the web app, and `/s/:token` is the public share page.

## Authentication

- **Session cookie:** Signing in sets an `HttpOnly`, `SameSite=Lax` session cookie (`Secure` when `KOVA_BASE_URL` is HTTPS). Sessions last 7 days and refresh once a day while in use. There are no API keys yet.
- **Permissions:** Admins can do everything. Every request from a Member is checked against their [scope rules](/docs/security/rbac-scopes/) for the connection, bucket, and folder involved.
- **Share links** use their own short-lived signed cookie after a passcode unlock, scoped to that one share.

## Rules for every request

- **Same origin for changes:** `POST`, `PUT`, `PATCH`, and `DELETE` requests must come from `KOVA_BASE_URL`. A different `Origin`, or a cross-site `Sec-Fetch-Site`, gets `403 INVALID_ORIGIN`.
- **JSON bodies:** Changes send `Content-Type: application/json`. Form-style content types get `415 UNSUPPORTED_MEDIA_TYPE`. File uploads through Kova and connection icons are the exceptions.
- **Rate limits:** `/api/auth/*` allows 30 requests per minute per client IP, and `/api/public/*` allows 60. Limits use the IP resolved through [trusted proxies](/docs/self-hosting/reverse-proxy-trusted-ips/).
- **Size limits:** Sign-in and public share requests are capped at 64 KB, saved text edits at 10 MB, and connection icons at 128 KB.

## Errors

Errors are JSON with a stable `code` and sometimes a `hint`:

```json
{
  "error": "Request blocked by origin security check.",
  "code": "INVALID_ORIGIN",
  "hint": "Ensure KOVA_BASE_URL matches the address in your browser."
}
```

Errors from the storage provider keep the provider's code, such as `AccessDenied`, `NoSuchBucket`, or `SignatureDoesNotMatch`, with a hint for common causes. Unknown `/api/*` routes return `404 NOT_FOUND`.
