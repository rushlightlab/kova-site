---
title: Troubleshooting
description: Fixes for the most common Kova problems, from CORS and checksum errors to client IPs, TLS, and a lost encryption key.
---

Start with the logs: `docker logs kova` (or your panel's log view) shows startup errors, and the Activity log shows failed actions with the provider's error code.

## Uploads fail with a network or CORS error

**Symptom:** Uploads, downloads, or previews fail with "Network error" or "Failed to fetch", and the browser console mentions CORS.

The bucket has no CORS rule for your Kova address, or the rule lists a different origin. The origin must match `KOVA_BASE_URL` exactly, including `https://` and any port.

- Check the bucket with the CORS checker in **Settings → Administration → Connections** and apply the rule, or set it in your provider's console. See [CORS & Transfers Through Kova](/docs/providers/cors-and-proxy/).
- Can't change CORS? Turn on **Transfer files through Kova** for the connection.
- Self-hosted storage on plain `http://` while Kova runs on `https://`? Browsers block that. Put the storage behind TLS or turn on **Transfer files through Kova**.

## Checksum errors

**Symptom:** Uploads to Cloudflare R2, Backblaze B2, MinIO, or another S3-compatible server fail with errors mentioning `x-amz-checksum-crc32`, `XAmzContentSHA256Mismatch`, `InvalidArgument`, or `NotImplemented`.

Recent AWS SDKs add CRC checksums to every request by default, and many S3-compatible providers reject them. Kova turns this off and only sends checksums when an operation requires them. If you still see these errors:

- Make sure you're on a current Kova image (`GET /api/health` shows the version).
- Check that nothing between Kova or the browser and the storage server changes request bodies or headers, such as a reverse proxy that compresses or buffers uploads in front of MinIO.
- `SignatureDoesNotMatch` usually means a wrong secret key, a wrong **Region**, the wrong **Use path-style URLs** setting, or a proxy in front of the storage server rewriting the `Host` header.

## `INVALID_ORIGIN` on sign-in or save

**Symptom:** `403 INVALID_ORIGIN` with "Request blocked by origin security check."

`KOVA_BASE_URL` doesn't match the address in your browser. Compare scheme (`http` vs `https`), host, and port, including a leftover `kova.example.com`. Fix the env file and **recreate** the container (`docker restart` keeps old values).

## "Private/local endpoints are blocked"

**Symptom:** Testing or saving a connection to MinIO, Garage, or RustFS fails with "Private/local endpoints are blocked by default" or "resolves to a private/reserved IP".

Kova blocks local and private addresses by default. Set `KOVA_ALLOW_PRIVATE_ENDPOINTS=true` and recreate the container. Also remember that `localhost` inside Kova's container means the container itself. See [SSRF & Private Endpoints](/docs/security/ssrf-private-endpoints/) and [MinIO, Garage & RustFS](/docs/providers/minio-garage-rustfs/#choosing-the-endpoint).

## Client IP shows `172.17.0.1` or another internal address

**Symptom:** Sessions and the Activity log show the same internal IP for everyone, and rate limits hit everyone at once.

Kova doesn't trust your reverse proxy yet. Behind a host proxy, Docker hands connections over from the bridge gateway, not `127.0.0.1`. Add the address Kova actually sees to `KOVA_TRUSTED_PROXIES`, as a single `/32`:

```dotenv
KOVA_TRUSTED_PROXIES=172.17.0.1/32
```

- IPv6 CIDR ranges aren't supported. List exact IPv6 addresses instead.
- `KOVA_CLIENT_IP_HEADER=cf-connecting-ip` only takes effect when the connection comes from a trusted proxy.

See [Reverse Proxies & Trusted IPs](/docs/self-hosting/reverse-proxy-trusted-ips/).

## TLS and certificate errors

- **Connection test fails with "self signed certificate" or "unable to verify the first certificate":** The storage endpoint uses a certificate Kova doesn't trust. Use a certificate from a public CA (for example via Caddy or Let's Encrypt), or mount your CA and point Bun at it: `-v ./my-ca.pem:/certs/my-ca.pem:ro -e NODE_EXTRA_CA_CERTS=/certs/my-ca.pem`. Browsers must trust it too for direct transfers.
- **Passkeys aren't offered:** Passkeys need HTTPS (or `localhost`) and a `KOVA_BASE_URL` that matches the browser address.
- **Signed out on every page load over plain HTTP:** With an `https://` `KOVA_BASE_URL`, cookies are marked `Secure` and browsers drop them over `http://`. Open Kova through its HTTPS address.

## AWS: "must be addressed using the specified endpoint"

The bucket is in a different region than the connection. Create a connection per region. See [AWS S3](/docs/providers/aws-s3/#one-connection-per-region).

## No buckets found

**Symptom:** **Test & detect buckets** succeeds but finds nothing, or fails with `AccessDenied` on `ListBuckets`.

The key is limited to specific buckets and can't list the account, which is common with Cloudflare R2 and Backblaze B2. Add the bucket names under **Specific buckets**.

## Container exits on startup

- **"Invalid Kova environment configuration":** The log lists each bad variable. Common causes: `KOVA_ENCRYPTION_KEY` missing, `KOVA_BASE_URL` not a full URL, or a typo in a boolean or number.
- **Can't open the database / permission denied on `/data`:** A bind-mounted host folder isn't owned by Kova's user. Run `chown -R 65532:65532 ./kova-data`.

## Lost encryption key

**Symptom:** Saved connections fail with "Failed to decrypt secret with KOVA_ENCRYPTION_KEY", usually after a redeploy that generated a new key.

If you still have the old key, put it back in the env file and recreate the container. If it's gone, nothing can decrypt the saved credentials: set a new key and enter each connection's access key and secret again. Your files, users, scope rules, shares, and Activity log are unaffected. See [Encryption Key Rotation](/docs/security/encryption-key-rotation/#if-the-key-is-lost).

## Everyone was signed out after a redeploy

Unless `KOVA_AUTH_SECRET` is set, sessions are signed with a secret derived from `KOVA_ENCRYPTION_KEY`, so a changed key ends every session. Check that the env file didn't change, and set `KOVA_AUTH_SECRET` if you plan to rotate keys.

## Still stuck?

Open an issue on [GitHub](https://github.com/rushlightlab/kova/issues) with the Kova version from `/api/health`, your provider, and the error code from the Activity log or `docker logs`. Remove keys and hostnames you don't want to share.
