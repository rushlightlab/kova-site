---
title: MinIO, Garage & RustFS
description: Connect Kova to self-hosted S3 servers on your LAN or Docker network, with path-style URLs, private endpoints, and CORS.
---

Self-hosted S3 servers usually run on a private address. Kova blocks private and local endpoints by default (see [SSRF & Private Endpoints](/docs/security/ssrf-private-endpoints/)), so set this first:

```dotenv
KOVA_ALLOW_PRIVATE_ENDPOINTS=true
```

| Server | Region (default)                                   | Default port | Use path-style URLs | Per-bucket CORS API |
| :----- | :------------------------------------------------- | :----------- | :------------------ | :------------------ |
| MinIO  | `us-east-1`                                        | `9000`       | On                  | No (server-wide)    |
| Garage | `garage` (must match `s3_region` in `garage.toml`) | `3900`       | On                  | Yes                 |
| RustFS | `us-east-1`                                        | `9000`       | On                  | Yes                 |

## Choosing the endpoint

The endpoint has to work for **two** clients: the Kova server, which lists and signs, and your browser, which uploads and downloads with the signed URLs.

- **`localhost` doesn't work from inside Kova's container.** It points at the Kova container itself. Use the server's LAN address (`http://192.168.1.20:9000`) or its name on a shared Docker network (`http://minio:9000`).
- **A Docker-internal name like `http://minio:9000` only works for Kova.** Your browser can't resolve it, so turn on **Transfer files through Kova** for that connection, or publish the storage server under a name both can reach.
- **HTTPS pages can't call plain-HTTP endpoints.** If Kova is served over `https://` and the endpoint is `http://`, the browser blocks direct transfers. Put the storage server behind TLS (for example `https://s3.home.example.com`) or turn on **Transfer files through Kova**.

## MinIO

Create an access key in the MinIO console (**Access Keys → Create access key**) or with `mc admin user svcacct add`. Restrict it with a policy if you like; Kova needs the same actions as the [AWS IAM example](/docs/providers/aws-s3/#iam-policy).

Open-source MinIO doesn't implement per-bucket CORS (`PutBucketCors` returns `501 NotImplemented`). CORS is set for the whole server with `MINIO_API_CORS_ALLOW_ORIGIN`, which defaults to `*`. To restrict it to Kova:

```bash
mc admin config set myminio api cors_allow_origin="https://kova.example.com"
mc admin service restart myminio
```

## Garage

Create a key and give it access to a bucket:

```bash
garage key create kova
garage bucket create my-bucket
garage bucket allow --read --write --owner my-bucket --key kova
```

- Garage keys can't create buckets over S3 unless you allow it: `garage key allow --create-bucket kova`.
- `--owner` lets the key set the bucket's CORS rule, so Kova's CORS checker can apply it.
- Set **Region** to the `s3_region` value from `garage.toml` (`garage` by default), or requests fail to sign.
- Garage doesn't enforce `If-Match` on uploads. Kova checks the ETag with a `HeadObject` before saving an edited file, so conflict detection still works.

## RustFS

Create an access key in the RustFS console and use the S3 port (`9000` by default, not the console port). RustFS supports per-bucket CORS, so Kova's CORS checker can apply the rule.

## CORS

Use the same rule as every other provider, with your exact `KOVA_BASE_URL` as the origin. See [CORS & Transfers Through Kova](/docs/providers/cors-and-proxy/#the-cors-rule).
