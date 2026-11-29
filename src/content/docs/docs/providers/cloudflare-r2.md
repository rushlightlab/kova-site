---
title: Cloudflare R2
description: Connect Kova to Cloudflare R2 with the right API token, endpoint, and CORS rule.
---

| Field                 | Value                                                                                                                 |
| :-------------------- | :-------------------------------------------------------------------------------------------------------------------- |
| Preset                | **Cloudflare R2**                                                                                                     |
| Endpoint URL          | `https://<account_id>.r2.cloudflarestorage.com` (EU jurisdiction: `https://<account_id>.eu.r2.cloudflarestorage.com`) |
| Region                | `auto`                                                                                                                |
| Use path-style URLs   | Off                                                                                                                   |
| Access key and secret | From an R2 API token (below)                                                                                          |

Your account ID is on the R2 overview page in the Cloudflare dashboard, and in the S3 API URL shown in each bucket's settings.

## API token

In the Cloudflare dashboard, open **R2 → Manage API tokens → Create API token** and pick a permission:

- **Object Read & Write**, limited to specific buckets: the safest choice for day-to-day browsing, uploads, and deletes. These tokens often can't list every bucket in the account, so add the bucket names under **Specific buckets** in Kova.
- **Admin Read & Write**: also lets Kova create buckets, list all buckets, and apply CORS rules. Use it if you want to manage buckets from Kova.

After creating the token, copy the **Access Key ID** and **Secret Access Key** into Kova. Cloudflare shows the secret only once.

## CORS

Direct uploads and previews need a CORS rule on each bucket that allows your Kova address. Either:

- apply it from Kova with the CORS checker (needs an **Admin Read & Write** token), or
- in the dashboard, open the bucket's **Settings → CORS Policy → Add CORS policy** and paste:

```json
[
  {
    "AllowedOrigins": ["https://kova.example.com"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length", "Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

Use your exact `KOVA_BASE_URL` as the origin. If you can't change CORS, turn on **Transfer files through Kova** for the connection. See [CORS & Transfers Through Kova](/docs/providers/cors-and-proxy/).

## Notes

- **Checksums:** R2 doesn't accept every checksum header that new AWS SDKs send by default. Kova only sends checksums when an operation requires them, so no extra setup is needed.
- **Storage classes:** Kova doesn't change R2 storage classes. Objects keep the bucket's default.
- **Public buckets:** Share links and previews work on private buckets. You don't need to make a bucket public or attach an `r2.dev` domain. If you do have a public custom domain, add it as the connection's public base URL so **Copy link** can offer CDN links.
