---
title: CORS & Transfers Through Kova
description: Let browsers upload straight to your bucket with a CORS rule, or send file bytes through Kova instead.
---

By default, file bytes never pass through Kova. Your browser uploads, downloads, and previews files **directly** against the bucket using short-lived presigned URLs. Kova only signs the requests.

For that to work, the bucket must allow requests from your Kova address with a CORS rule. If you can't add one, turn on **Transfer files through Kova** for the connection.

## The CORS rule

This is the rule Kova applies itself. Replace the origin with your exact `KOVA_BASE_URL` (scheme, host, and port, no trailing slash):

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedOrigins": ["https://kova.example.com"],
    "ExposeHeaders": ["ETag", "Content-Length", "Content-Type", "x-amz-request-id"],
    "MaxAgeSeconds": 3600
  }
]
```

`ETag` must be exposed: multipart uploads read each part's ETag from the response, and editing a file uses it to detect conflicts.

## Ways to set it

- **CORS checker:** When **Test & detect buckets** finds no CORS rule (**Browser CORS: not configured**) and the connection is in direct mode, the test results show the rule for your Kova address. **Copy JSON** copies it, and **Apply to** _bucket_ sets it on the buckets you choose. Save the connection first; applying needs a key that's allowed to change bucket CORS. **Use server proxy instead** turns on **Transfer files through Kova** for the connection instead. With **Transfer files through Kova** already on, **Browser CORS** is shown as **not needed (server proxy)** and no rule is required.
- **When creating a bucket in Kova:** Keep **Configure CORS automatically for direct browser uploads** ticked.
- **In your provider's console or CLI:** See the page for [Cloudflare R2](/docs/providers/cloudflare-r2/#cors), [AWS S3](/docs/providers/aws-s3/#cors), [Backblaze B2](/docs/providers/backblaze-b2/#cors), or [MinIO, Garage & RustFS](/docs/providers/minio-garage-rustfs/#cors).

## Transfer files through Kova

Turn on **Transfer files through Kova** when editing a connection in **Settings → Administration → Connections**. Uploads, downloads, and previews for that connection then stream through the Kova server instead of going straight to the bucket. Kova streams the bytes without holding whole files in memory. Large uploads are still sent in parts (8 MB each, up to 100 MiB per part), so there's no overall size limit beyond your provider's, as long as your reverse proxy accepts requests of that size.

Use it when:

- You can't change the bucket's CORS settings, or the provider doesn't support per-bucket CORS.
- The storage endpoint is only reachable from the Kova server, for example MinIO on an internal Docker network or a LAN address your browser can't reach.

The trade-off is bandwidth: every byte travels through your server, and through your reverse proxy, so raise its upload limit and timeouts (see the [proxy examples](/docs/self-hosting/reverse-proxy-trusted-ips/#proxy-examples)).

Share links with a download limit always stream through Kova, so each counted download is exactly one fetch.

## Open-source MinIO

Open-source MinIO returns `501 NotImplemented` for per-bucket `PutBucketCors` and `GetBucketCors`. Configure CORS for the whole server with `MINIO_API_CORS_ALLOW_ORIGIN` (it defaults to `*`), or turn on **Transfer files through Kova**. See [MinIO, Garage & RustFS](/docs/providers/minio-garage-rustfs/).
