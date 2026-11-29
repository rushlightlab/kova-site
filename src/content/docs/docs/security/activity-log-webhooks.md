---
title: Activity Log & Webhooks
description: What Kova records, who can see it, retention, CSV and JSON export, and forwarding events to a webhook as NDJSON.
---

Kova keeps an append-only **Activity log** in its database: who did what, to which file, from which IP, and whether it worked. Secrets such as passwords, passcodes, tokens, and keys are replaced with `[redacted]` before anything is written.

Open it in **Settings → Workspace → Activity log**.

## What's recorded

| Category        | Actions                                                                                                                                                                                                                                                                        |
| :-------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objects**     | `object.upload`, `object.edit`, `object.metadata`, `object.delete`, `object.folder_create`, `object.rename`, `object.move`, `object.copy`, `object.version_restore`, `object.version_delete`, `object.download` (optional)                                                     |
| **Shares**      | `share.create`, `share.update`, `share.revoke`, `share.download`, `share.upload`, `share.unlock_failed`, `share.purge_expired`                                                                                                                                                 |
| **Connections** | `connection.create`, `connection.update`, `connection.delete`, `connection.test_failed`, `bucket.create`, `bucket.delete`, `bucket.cors_update`, `bucket.reindex`, `multipart.cleanup`, `settings.audit_policy`, `settings.backups`, `system.backup`, `system.backup_download` |
| **Users**       | `user.create`, `user.update_role`, `user.reset_password`, `user.disable`, `user.enable`, `user.delete`                                                                                                                                                                         |
| **Auth**        | `auth.sign_in`, `auth.sign_in_failed`, `auth.sign_out`, `auth.password_change`, `auth.session_revoke`                                                                                                                                                                          |

Each entry has a time, category, action, status (`ok` or `failed`), the actor (a user, a share link, or the system), the connection, bucket, and key involved, the client IP, and extra details. Expand a row to see the details as a tree or as **Raw JSON**.

Client IPs are only accurate when [trusted proxies](/docs/self-hosting/reverse-proxy-trusted-ips/) are set up.

## Who can see it

- **Admins** see everything.
- **Members** see their own sign-in and share events, plus activity in connections, buckets, and folders where they have the `activity:read` permission.

Filter by category, time window, or free-text search.

## Retention

Admins set the policy with the settings button on the Activity log page:

- **Keep history for (days):** `7` to `3650`, default `90`. Kova deletes older entries on startup and every six hours. Shortening the period removes older entries immediately, and Kova warns you before saving.
- **Log file downloads:** Off by default. When on, every direct download and preview link a user opens is logged as `object.download`. Useful for audits, noisy on busy buckets. Share link downloads are always logged.

## Export

The **CSV** and **JSON** buttons download the entries that match your current filters, limited to what you're allowed to see. CSV has one row per entry with these columns:

```txt
id,created_at,category,action,status,actor_name,actor_email,connection_name,bucket,key,ip_address
```

JSON includes every field, with `metadata` as an object.

## Webhooks

Admins set the webhook URL in **Settings → Administration → System** (the **Activity webhook** card) or as **Webhook URL (optional)** in the Activity log settings. Kova then forwards every new entry to a log collector or SIEM, such as Kinglet, Vector, Loki, or an HTTPS endpoint of your own.

- Kova sends `POST` requests with an [NDJSON](https://github.com/ndjson/ndjson-spec) body (`Content-Type: application/x-ndjson`): one JSON object per line, one line per entry. Entries are sent in batches of up to 50, and the `x-kova-event-count` header says how many lines a request holds.
- Deliveries are queued in memory and sent in the background, with a 10-second timeout per request. Redirects aren't followed. A failed delivery (a network error or a non-`2xx` response) is tried up to 5 times, waiting 2, 4, 8, and 16 seconds between attempts. After that the batch is dropped, so an outage at the receiver longer than about 30 seconds loses events. The queue holds 1,000 entries; when it's full, the oldest are dropped. Queued events are also lost if Kova restarts. The [activity log](#export) itself keeps everything, so export from it to fill gaps.
- **Send test event** posts a sample entry with `"type": "kova.test"` so you can check the receiver. The **Activity webhook** card shows how many events were sent, retried, dropped, and are waiting since the last restart, plus the last delivery and last error.
- The webhook URL goes through the same checks as storage endpoints, when you save it and again before every request: private and local addresses are refused unless `KOVA_ALLOW_PRIVATE_ENDPOINTS=true`. See [SSRF & Private Endpoints](/docs/security/ssrf-private-endpoints/).

A line looks like this (formatted here for reading):

```json
{
  "type": "kova.activity",
  "id": "01JDQ7X8Z4N5T2M3K9R6V1B0CE",
  "createdAt": "2026-11-28T09:33:20.000Z",
  "category": "object",
  "action": "object.upload",
  "status": "ok",
  "actor": { "type": "user", "id": "usr_123", "name": "Avery", "email": "avery@example.com" },
  "connection": { "id": "conn_456", "name": "staging" },
  "bucket": "media",
  "key": "releases/manifest.json",
  "ipAddress": "203.0.113.7",
  "metadata": { "size": 4312 }
}
```

This differs from the JSON export: `createdAt` is an ISO 8601 string, and the actor and connection are nested objects. `connection` is `null` for events without one, such as sign-ins.
