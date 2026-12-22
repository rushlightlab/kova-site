---
title: Downloads & Links
description: Download single files, selected files and folders, the current folder, or a whole bucket as a ZIP, and copy temporary, public CDN, or S3 links to a file.
---

## Single files

Click **Download** in the Inspector, or the download icon at the end of a row. On a direct connection the browser downloads straight from the bucket with a short-lived link, so the bytes don't pass through Kova. With [Transfer files through Kova](/docs/providers/cors-and-proxy/) turned on, Kova streams the file instead.

To download an earlier version of a file, use the [Versions tab](/docs/guides/version-history/).

## Files, folders, and buckets as a ZIP

Kova streams the archive while it builds it, and your browser saves it with its usual download progress. Everything starts from the toolbar **Download** control:

- **Selected items:** select any mix of files and folders, open the **Download** menu, and choose **Download selected as ZIP**. Selected folders are included recursively, with everything inside them. The archive is saved as `<bucket>-selection.zip`.
- **Current folder:** open the **Download** menu and choose **Download this folder as ZIP**. It is saved as `<folder>.zip`.
- **Whole bucket:** from inside a folder, choose **Download whole bucket as ZIP** from the **Download** menu; at the bucket root with a selection, choose **Download bucket as ZIP**. It is saved as `<bucket>.zip`.

At the bucket root with nothing selected there is only one scope, so **Download** is a plain button that downloads the whole bucket directly.

Folders are expanded on the server, so you don't have to open them or select their files first. A few details:

- **Full paths inside the archive:** every entry keeps its bucket-relative path. Downloading the folder `photos/2026/` produces entries such as `photos/2026/beach.jpg`, so files from different folders never collide when you extract the archive.
- **No duplicates:** if a selection includes overlapping folders or a file inside a selected folder, each file appears once. Empty folders add nothing and are skipped; S3 folder-marker objects are skipped too.
- **Stored as-is:** files are streamed into the ZIP without being recompressed, so photos, videos, and archives download at full speed and don't lose anything to re-compression.
- **Single-use link:** clicking **Download** (or an item in its menu) creates a download link that works once, for 60 seconds, and only in your signed-in session. Your browser opens it right away, so you don't normally notice it. If you see "This download link has expired or was already used.", start the download again.
- **One pass:** the archive isn't saved on the server. If the download is interrupted, start it again; very large buckets can take a while to prepare and transfer.
- **Rate limit:** each user can start 20 ZIP downloads per minute.

### Limits and permissions

- **Files:** up to **100,000 files** per ZIP by default. Set `KOVA_ZIP_MAX_FILES` to change the limit.
- **Size:** there is **no total size limit** by default. Set `KOVA_ZIP_MAX_BYTES` (in bytes, for example `1073741824` for 1 GiB) to enforce one; `0` keeps it unlimited. See [Environment Variables](/docs/getting-started/environment-variables/#transfers--operations).
- **Permissions:** you need `objects:read` on every selected file or folder. The folder is expanded and every file is checked when the link is created, and checked again when the download starts. A Member whose scope covers only some folders can download those folders, but can't download the whole bucket or folders outside their scope.
- **Public share links** keep their own, smaller ZIP limit (1,000 files or 512 MiB); see [Scoped Share Links](/docs/guides/scoped-shares/).

## Copying links

**Copy link** in the Inspector copies a link to the file without downloading it:

- **Temporary link:** a presigned URL that works without signing in to Kova, for **15 minutes**, **1 hour**, **24 hours**, or **7 days**. Members can create links of up to 24 hours; the 7-day option is for Admins.
- **Public CDN:** when the connection has a **Public URL** set (for example an R2 custom domain or a CloudFront distribution), copy the file's public address as a **Plain URL**, **Markdown**, or **HTML**. This only works if the bucket or CDN is actually public.
- **S3 path:** the `s3://bucket/key` address, for scripts and CLIs.

Anyone with a temporary link can download the file until it expires, and Kova can't revoke it early. For links you can revoke, track, or protect with a passcode, use a [share link](/docs/guides/scoped-shares/).
