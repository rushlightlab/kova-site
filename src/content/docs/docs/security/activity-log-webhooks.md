---
title: Activity Log & Webhooks
description: What Kova records, who can see it, retention, CSV and JSON export, and forwarding events to a webhook as NDJSON.
---

Kova keeps an append-only **Activity log** in its database: who did what, to which file, from which IP, and whether it worked. Secrets such as passwords, passcodes, tokens, and keys are replaced with `[redacted]` before anything is written.

Open it in **Settings → Workspace → Activity log**.

## What's recorded

| Category        | Examples                                                                                                                 |
| :-------------- | :----------------------------------------------------------------------------------------------------------------------- |
| **Objects**     | `object.upload`, `object.edit`, `object.metadata`, `object.delete`, `object.folder_create`, `object.download` (optional) |
| **Shares**      | `share.create`, `share.update`, `share.revoke`, `share.download`, `share.upload`, `share.unlock_failed`                  |
| **Connections** | Connections and buckets created, changed, or deleted; reindex runs; audit policy changes (`settings.audit_policy`)       |
| **Users**       | `user.create`, `user.update_role`, `user.reset_password`, `user.delete`                                                  |
| **Auth**        | Sign-ins, failed sign-ins, and sign-outs                                                                                 |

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

Set **Webhook URL** in the Activity log settings to forward every new entry to a log collector or SIEM, such as Kinglet, Vector, Loki, or an HTTPS endpoint of your own.

- Kova sends `POST` requests with an [NDJSON](https://github.com/ndjson/ndjson-spec) body (`Content-Type: application/x-ndjson`): one JSON object per line, one line per entry, with the same fields as the JSON export.
- Deliveries are queued and sent in the background. A failed delivery (a network error or a non-`2xx` response) is retried with increasing delays, so a short outage at the receiver doesn't lose events.
- **Send test event** posts a sample entry so you can check the receiver. Delivery status and recent failures are shown in **Settings → Administration → System**.
- The webhook URL goes through the same checks as storage endpoints: private and local addresses are refused unless `KOVA_ALLOW_PRIVATE_ENDPOINTS=true`. See [SSRF & Private Endpoints](/docs/security/ssrf-private-endpoints/).

A line looks like this (formatted here for reading):

```json
{
  "id": "01JDQ7X8Z4N5T2M3K9R6V1B0CE",
  "createdAt": 1764320000000,
  "category": "object",
  "action": "object.upload",
  "status": "ok",
  "actorType": "user",
  "actorId": "usr_123",
  "actorName": "Ada",
  "actorEmail": "ada@example.com",
  "connectionId": "conn_456",
  "connectionName": "prod-r2",
  "bucket": "assets",
  "key": "releases/manifest.json",
  "ipAddress": "203.0.113.7",
  "metadata": { "size": 4312 }
}
```
