---
title: Storage Providers & Presets
description: Supported S3-compatible providers, their preset defaults, and how Kova tests a connection without changing anything.
---

Kova works with any S3-compatible storage. Each preset fills in the defaults the provider needs, and you can change any of them before saving.

| Preset                 | Default region | Endpoint format                                 | Path-style URLs |
| :--------------------- | :------------- | :---------------------------------------------- | :-------------- |
| AWS S3                 | `us-east-1`    | Optional (leave empty)                          | Off             |
| Cloudflare R2          | `auto`         | `https://<account_id>.r2.cloudflarestorage.com` | Off             |
| Backblaze B2           | `us-west-004`  | `https://s3.<region>.backblazeb2.com`           | Off             |
| MinIO                  | `us-east-1`    | `http://localhost:9000`                         | On              |
| Garage                 | `garage`       | `http://localhost:3900`                         | On              |
| RustFS                 | `us-east-1`    | `http://localhost:9000`                         | On              |
| DigitalOcean Spaces    | `nyc3`         | `https://<region>.digitaloceanspaces.com`       | Off             |
| Wasabi                 | `us-east-1`    | `https://s3.<region>.wasabisys.com`             | Off             |
| Hetzner Object Storage | `fsn1`         | `https://<region>.your-objectstorage.com`       | Off             |
| Custom S3 Endpoint     | `us-east-1`    | Your endpoint                                   | On              |

Provider guides: [Cloudflare R2](/docs/providers/cloudflare-r2/) · [AWS S3](/docs/providers/aws-s3/) · [Backblaze B2](/docs/providers/backblaze-b2/) · [MinIO, Garage & RustFS](/docs/providers/minio-garage-rustfs/).

Other S3-compatible services work with **Custom S3 Endpoint**. For example, Supabase Storage's S3 endpoint requires **Use path-style URLs** to stay on; turning it off makes bucket requests fail because Supabase does not serve buckets at virtual-hosted subdomains.

## Adding a connection

Admins add connections in **Settings → Administration → Connections → Add connection**. The form asks for:

- **Connection name** and **Region**.
- **Endpoint URL**, optional for AWS S3.
- **Access Key ID** and **Secret Access Key**. Kova encrypts both with `KOVA_ENCRYPTION_KEY` before saving.
- **Specific buckets** (optional): list bucket names when the key is limited to certain buckets and can't list all of them, which is common with Cloudflare R2 and Backblaze B2 keys.
- **Public URL (optional)**: the address of an R2 custom domain, CloudFront, or another CDN in front of this storage, for example `https://cdn.example.com`. Kova uses it for the public CDN options in **Copy link** (see [Downloads & Links](/docs/guides/downloads/#copying-links)).
- **Use path-style URLs**: needed for most self-hosted servers such as MinIO and Garage, and for services like Supabase Storage that only support path-style bucket URLs.
- **Transfer files through Kova**: send file bytes through the server instead of straight from the browser. See [CORS & Transfers Through Kova](/docs/providers/cors-and-proxy/).

## Test & detect buckets

**Test & detect buckets** runs three read-only checks. It never creates or changes anything:

1. `ListBuckets`: finds the buckets the key can see, or tells you the key is limited to specific buckets.
2. `ListObjectsV2` with `MaxKeys: 1`: confirms the key can read objects.
3. `GetBucketCors`: checks whether the bucket has a CORS rule and whether the key may manage it.

The results list four checks: **List buckets**, **List objects**, **Create bucket** (allowed, or checked on first use), and **Browser CORS** (configured on the first bucket, or **not needed (server proxy)** when transfers go through Kova). When CORS is missing in direct mode, the [CORS checker](/docs/providers/cors-and-proxy/#ways-to-set-it) shows the rule to add.

Discovered buckets appear as chips. Click one to add it to **Specific buckets**. If the test fails, the message includes a hint for the most common causes, such as a bucket-limited key or a missing permission.

## Checksums

Recent AWS SDK versions add CRC checksums to every upload by default, which Cloudflare R2, Backblaze B2, MinIO, and several other providers reject or handle differently. Kova only sends and validates checksums when an operation requires them, on every preset, so uploads work the same everywhere. If you still see checksum errors, see [Troubleshooting](/docs/reference/troubleshooting/#checksum-errors).
