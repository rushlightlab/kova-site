---
title: API Overview
description: How Kova's HTTP API is organized, how requests are authenticated, and the rules every request must follow.
---

Kova's web app talks to the server through a JSON API under `/api/*`. This page maps out the route groups so you can debug requests, write proxy rules, or monitor the right endpoints. The API is built for Kova's own web app and isn't a stable public API yet: routes and payloads can change between minor versions.

## Route groups

| Prefix                   | Sign-in        | What it does                                                                                                                                                                                                                                                         |
| :----------------------- | :------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/health`            | No             | Health probe: `{ status, version, db, uptimeSec }`; `503` with `degraded` or `draining`. See [Health check](/docs/self-hosting/upgrading/#health-check).                                                                                                             |
| `/api/metrics`           | Admin or token | Prometheus metrics for a signed-in Admin, or with `Authorization: Bearer <KOVA_METRICS_TOKEN>`.                                                                                                                                                                      |
| `/api/auth/*`            | Mixed          | Sign-in, sign-out, passkeys, and OIDC callbacks, plus first-run setup, password changes, and your sessions. Public sign-up is disabled.                                                                                                                              |
| `/api/connections`       | Yes            | List connections; Admins create, edit, delete, and test them, and set their icons.                                                                                                                                                                                   |
| `/api/buckets`           | Yes            | List, create, and delete buckets; read and apply CORS; list and clean up unfinished multipart uploads; search index status and reindex (a background job).                                                                                                           |
| `/api/objects`           | Yes            | List folders (including `/recursive` without delimiter); presigned download, batch presign (`/presign-get-batch`), and upload URLs; create folders; rename, move, and delete single objects; transfers through Kova; read metadata, save edits, and update metadata. |
| `/api/objects/zip-link`  | Yes            | `POST` creates a single-use ZIP64 download link (60 seconds) for files, folders, or a whole bucket (with lazy listing for large buckets); `GET /:token` streams the ZIP64 archive. See [Downloads & Links](/docs/guides/downloads/).                                 |
| `/api/object-jobs/*`     | Yes            | Start folder and bulk operations as background jobs: `preview` (count a folder), `list`, `delete`, `move`, `rename`, `copy/plan` (dry run), and `copy`. Returns `202` with the job.                                                                                  |
| `/api/jobs`              | Yes            | List jobs, read one job, and `POST /:id/cancel`. Admins see every job; others see only their own.                                                                                                                                                                    |
| `/api/versions`          | Yes            | Versioning status, a file's versions, and presigned links, restore, and permanent delete for one version. See [Version History](/docs/guides/version-history/).                                                                                                      |
| `/api/permissions`       | Yes            | Your effective permissions for a connection, bucket, and folder. The web app uses it to enable or disable actions.                                                                                                                                                   |
| `/api/multipart`         | Yes            | Create, sign parts for, complete, and abort multipart uploads, and send parts through Kova.                                                                                                                                                                          |
| `/api/bookmarks`         | Yes            | Your pinned folders.                                                                                                                                                                                                                                                 |
| `/api/search`            | Yes            | Search indexed files and manage bucket indexes.                                                                                                                                                                                                                      |
| `/api/shares`            | Yes            | Create, edit, list, and revoke share links.                                                                                                                                                                                                                          |
| `/api/public/shares/*`   | No             | What share link visitors use: open a share, unlock it with a passcode, list files, download (including folder ZIPs), and get upload URLs.                                                                                                                            |
| `/api/users`             | Admin          | Users, roles, scope rules, password resets, passkey removal, disabling and enabling accounts, and a user's sessions.                                                                                                                                                 |
| `/api/activity`          | Yes            | Activity log entries and CSV/JSON export, filtered to what you can see.                                                                                                                                                                                              |
| `/api/settings/activity` | Yes / Admin    | Read the audit policy; Admins change retention, download tracking, and the webhook URL, read webhook status, and send a test event.                                                                                                                                  |
| `/api/system/*`          | Admin          | Backups (list, settings, **Back up now**, download), storage cleanup (unfinished multipart uploads, expired share purge). See [Backups & Restore](/docs/self-hosting/backups-restore/).                                                                              |

Everything outside `/api/*` serves the web app, and `/s/:token` is the public share page.

## Authentication

- **Session cookie:** Signing in sets an `HttpOnly`, `SameSite=Lax` session cookie (`Secure` when `KOVA_BASE_URL` is HTTPS). Sessions last 7 days and refresh once a day while in use. There are no API keys yet.
- **Permissions:** Admins can do everything. Every request from a Member is checked against their [scope rules](/docs/security/rbac-scopes/) for the connection, bucket, and folder involved.
- **Share links** use their own short-lived signed cookie after a passcode unlock, scoped to that one share.

## Rules for every request

- **Same origin for changes:** `POST`, `PUT`, `PATCH`, and `DELETE` requests must come from `KOVA_BASE_URL`. A different `Origin`, or a cross-site `Sec-Fetch-Site`, gets `403 INVALID_ORIGIN`.
- **JSON bodies:** Changes send `Content-Type: application/json`. Form-style content types get `415 UNSUPPORTED_MEDIA_TYPE`. File uploads through Kova and connection icons are the exceptions.
- **Rate limits:** `/api/auth/*` allows 30 requests per minute per client IP, and `/api/public/*` allows 60. Limits use the IP resolved through [trusted proxies](/docs/self-hosting/reverse-proxy-trusted-ips/). After 10 failed password sign-ins within 15 minutes, an account is locked out for the rest of that window, whatever the IP. Heavy endpoints are also limited per user: search 120 requests per minute, background job requests 60, ZIP downloads 20, activity exports 10, and reindexing 5 per 10 minutes. Over the limit, Kova answers `429`.
- **Size limits:** Sign-in and public share requests are capped at 64 KB; ZIP requests and multipart aborts at 256 KB; saved text edits at 10 MB; connection icons at 128 KB; and each part sent through Kova at 100 MiB.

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
