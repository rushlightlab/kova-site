---
title: Downloads & Links
description: Download single files or several at once as a ZIP, and copy temporary, public CDN, or S3 links to a file.
---

## Single files

Click **Download** in the Inspector, or the download icon at the end of a row. On a direct connection the browser downloads straight from the bucket with a short-lived link, so the bytes don't pass through Kova. With [Transfer files through Kova](/docs/providers/cors-and-proxy/) turned on, Kova streams the file instead.

To download an earlier version of a file, use the [Versions tab](/docs/guides/version-history/).

## Several files as a ZIP

Select the files and click **ZIP** in the selection bar. Kova streams the archive while it builds it, and your browser saves it as `<bucket>-selection.zip` with its usual download progress.

- **Files only:** folders in the selection are skipped. To download a folder, open it and select its files, or [share the folder](/docs/guides/scoped-shares/) and use the share page's ZIP download.
- **Limits:** up to 500 files and 512 MiB in total per ZIP. For bigger downloads, use a desktop S3 client or the provider's CLI.
- **Single-use link:** clicking **ZIP** creates a download link that works once, for 60 seconds, and only in your signed-in session. Your browser opens it right away, so you don't normally notice it. If you see "This download link has expired or was already used.", click **ZIP** again.
- **Rate limit:** each user can start 20 ZIP downloads per minute.

You need `objects:read` on every file in the ZIP. Permissions are checked again when the download starts.

## Copying links

**Copy link** in the Inspector copies a link to the file without downloading it:

- **Temporary link:** a presigned URL that works without signing in to Kova, for **15 minutes**, **1 hour**, **24 hours**, or **7 days**. Members can create links of up to 24 hours; the 7-day option is for Admins.
- **Public CDN:** when the connection has a **Public URL** set (for example an R2 custom domain or a CloudFront distribution), copy the file's public address as a **Plain URL**, **Markdown**, or **HTML**. This only works if the bucket or CDN is actually public.
- **S3 path:** the `s3://bucket/key` address, for scripts and CLIs.

Anyone with a temporary link can download the file until it expires, and Kova can't revoke it early. For links you can revoke, track, or protect with a passcode, use a [share link](/docs/guides/scoped-shares/).
