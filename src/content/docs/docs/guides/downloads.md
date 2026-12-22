---
title: Downloads & Links
description: Download single files, selected files and folders, the current folder, or a whole bucket as a ZIP, and copy temporary, public CDN, or S3 links to a file.
---

## Single files

Click **Download** in the Inspector, or the download icon at the end of a row. On a direct connection the browser downloads straight from the bucket with a short-lived link, so the bytes don't pass through Kova. With [Transfer files through Kova](/docs/providers/cors-and-proxy/) turned on, Kova streams the file instead.

To download an earlier version of a file, use the [Versions tab](/docs/guides/version-history/).

## Files, folders, and buckets as a ZIP

Kova streams the archive while it builds it, and your browser saves it with its usual download progress. Everything starts from the toolbar **Download** menu (and each folder row also has a quick **Download** icon for that folder):

- **Selected items:** select any mix of files and folders, open the **Download** menu, and choose **Download selected as ZIP**. Selected folders are included recursively, with everything inside them. The archive is saved as `<bucket>-selection.zip`.
- **Current folder:** open the **Download** menu and choose **Download this folder as ZIP**. It is saved as `<folder>.zip`.
- **Whole bucket:** from inside a folder, choose **Download whole bucket as ZIP**; at the bucket root, choose **Download bucket as ZIP**. It is saved as `<bucket>.zip`.
- **Sync to local folder (Chromium):** choose **Sync selected to folder…**, **Sync this folder to folder…**, or **Sync bucket to folder…** to download directly into a local directory with progress, pause/resume, cancel, retry, and skip-existing resume (falling back to Kova's proxy automatically if CORS blocks direct bucket fetches).
- **CLI commands:** copy a credential-free `rclone copy` or `aws s3 sync` command for the current bucket or folder (using `env_auth=true` so no secrets are embedded).

ZIP64 archives are streamed on the fly, so you don't have to open folders or select their files first. A few details:

- **Relative paths inside the archive:** downloading a single nested folder `a/b/photos/` strips the parent prefix (`a/b/`) so entries look like `photos/beach.jpg` instead of deep wrapper directories. Multi-folder and whole-bucket archives keep their bucket-relative paths.
- **No duplicates and resilient streaming:** overlapping selections never add the same file twice, empty folders and S3 folder-marker objects are skipped, and objects deleted mid-stream (`NoSuchKey`) are skipped without aborting the rest of the archive.
- **Stored as-is with timestamps:** files are streamed into the **ZIP64** archive without being recompressed (supporting >65,535 files and >4 GiB archives), keeping each object's S3 `LastModified` timestamp and Unicode filename.
- **Parallel prefetch and proxy streaming:** after the first file starts, Kova prefetches upcoming objects in parallel with a bounded memory buffer and sends `X-Accel-Buffering: no` so reverse proxies like Nginx stream bytes straight to the browser.
- **Single-use link:** clicking a ZIP option creates a download link that works once, for 60 seconds, and only in your signed-in session. Your browser opens it right away, and any server error is surfaced as a notification.
- **One pass:** ZIP archives aren't saved on the server. If a browser ZIP download is interrupted, start it again — or use **Sync to local folder…** / **Copy rclone command** for resumable large transfers.
- **Rate and concurrency limits:** each user can start 20 ZIP requests per minute and run up to 3 active ZIP streams at once (12 across the server).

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
