---
title: FAQ
description: Short answers to common questions about Kova, your files, keys, providers, and privacy.
---

## Does Kova copy or store my files?

No. Files stay in your buckets. By default your browser uploads and downloads straight to the bucket with short-lived signed URLs, and Kova only signs the requests. Kova stores its own settings in one SQLite file: users, encrypted connection keys, scope rules, share links, pinned folders, the Activity log, and, if you turn search on, an index of file names and sizes. It never stores file contents. When you use [Copy to](/docs/guides/copy-between-buckets/) between two connections, the bytes stream through the Kova server on their way to the other bucket and aren't kept.

## What happens if I lose `KOVA_ENCRYPTION_KEY`?

Saved connections stop working, because their keys can't be decrypted. Set a new key and enter each connection's access key and secret again. Your files, users, scope rules, and shares are unaffected. Keep your env file in a password manager to avoid this. See [Encryption Key Rotation](/docs/security/encryption-key-rotation/#if-the-key-is-lost).

## My bucket doesn't allow CORS. Can I still use it?

Yes. Turn on **Transfer files through Kova** for that connection, and files will stream through your Kova server instead. Or use the CORS checker in **Settings → Administration → Connections** to apply the rule. See [CORS & Transfers Through Kova](/docs/providers/cors-and-proxy/).

## Does it work with MinIO on my LAN?

Yes. Set `KOVA_ALLOW_PRIVATE_ENDPOINTS=true`, use an endpoint address the Kova container can reach (not `localhost`), and turn on **Use path-style URLs**. See [MinIO, Garage & RustFS](/docs/providers/minio-garage-rustfs/).

## Which providers are supported?

Anything that speaks the S3 API. Kova has presets for AWS S3, Cloudflare R2, Backblaze B2, MinIO, Garage, RustFS, DigitalOcean Spaces, Wasabi, and Hetzner Object Storage, plus a custom endpoint option. See [Storage Providers](/docs/providers/overview/).

## Can I give a teammate access to just one folder?

Yes. Invite them as a **Member** and add a scope rule for that connection, bucket, and folder, starting from the **Viewer**, **Editor**, or **Manager** preset. See [RBAC & Per-Scope Rules](/docs/security/rbac-scopes/).

## Can people without an account download or upload files?

Yes, with a [share link](/docs/guides/scoped-shares/). Each link is limited to one file or folder, and can have a passcode, an expiry date, and a download limit. Upload links let people drop files into a folder without seeing what's already there.

## Does Kova need a database server?

No. It uses an embedded SQLite file in `/data`. You can optionally use a remote [Turso / libSQL](/docs/self-hosting/turso-libsql/) database instead.

## How do I back it up?

Use the built-in scheduled backups in **Settings → Administration → System**, or copy the database with a helper container. Keep your env file with the backups' key separately. See [Backups & Restore](/docs/self-hosting/backups-restore/).

## Is there telemetry?

No. Kova doesn't phone home, track usage, or load third-party scripts. The only outbound connections it makes are to the storage endpoints, OIDC provider, and webhook you configure.

## Does it work on a phone?

Yes. The browser, Inspector, and share pages adapt to small screens, and uploads work from a phone's file picker.

## What does it cost?

Nothing. Kova is open source under the MIT license. You pay only for your own server and storage.
