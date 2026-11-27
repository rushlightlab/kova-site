---
title: Storage Providers & Presets
description: Supported S3-compatible providers and non-destructive capability probing.
---

Kova ships with 10 built-in presets: **AWS S3**, **Cloudflare R2**, **Backblaze B2**, **MinIO**, **Garage**, **RustFS**, **DigitalOcean Spaces**, **Wasabi**, **Hetzner Object Storage**, and **Custom S3 Endpoint**.

## Non-Destructive Capability Probing

Clicking **Test & detect permissions** runs three safe read-only checks without creating dummy buckets:

1. `ListBuckets` — detects account-level vs. bucket-scoped keys.
2. `ListObjectsV2(MaxKeys: 1)` — confirms object read access.
3. `GetBucketCors` — detects whether CORS is configured and manageable.

For bucket-scoped keys (common on Cloudflare R2 and Backblaze B2), enter the bucket name(s) in **Allowed buckets**.
