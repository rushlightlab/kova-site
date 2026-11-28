---
title: Uploads & Transfers
description: How Kova uploads and downloads files, direct or through the server, with multipart, pause and resume, retries, and overwrite prompts.
---

## Starting an upload

- **Drag and drop** files or whole folders onto the file list. Folder structure is kept.
- **Upload ▾ → Upload files** or **Upload folder** in the toolbar.
- **Paste** an image or file from the clipboard (for example a screenshot) while browsing a folder. Each paste gets a unique name, so pasted screenshots never replace each other.
- **Command palette:** <kbd>⌘</kbd> <kbd>K</kbd> → **Upload files to current folder**.

Uploads go into the folder you're looking at. You need the `objects:upload` permission there (see [RBAC & Per-Scope Rules](/docs/security/rbac-scopes/)).

## Direct or through Kova

Each connection sends file bytes one of two ways:

- **Direct (default):** The browser uploads straight to the bucket with short-lived presigned URLs. Kova only signs requests, so your server's bandwidth isn't used. The bucket needs a CORS rule for your Kova address.
- **Transfer files through Kova:** The browser sends files to Kova, which streams them to the bucket. Use it when you can't set CORS or the storage endpoint isn't reachable from the browser. Large files are still sent in parts.

See [CORS & Transfers Through Kova](/docs/providers/cors-and-proxy/) to set up either one.

## Multipart uploads

Files larger than **10 MB** are uploaded in **8 MB** parts. Several parts go up at the same time: `KOVA_MAX_UPLOAD_CONCURRENCY` (default `4`, range `1`–`16`) sets how many per file. Smaller files go up in a single request.

If a tab closes mid-upload, Kova asks the bucket to abort the unfinished multipart upload so its parts don't linger. Parts left behind by crashes or network loss can be cleaned up from **Settings → Administration → System**.

## The transfer tray

Uploads appear in the tray at the bottom of the browser, with progress for each file and for the whole batch:

- **Pause** and **Resume** a multipart upload. Parts that already finished aren't sent again.
- **Cancel** any upload, including single-request and through-Kova uploads.
- **Remove** files that are still waiting in the queue.
- **Retry** a failed upload.

Keep the tab open until uploads finish. Uploads run in the browser, so closing the tab stops them.

## When a file already exists

If a file with the same name is already in the folder, Kova asks what to do:

- **Keep both:** upload the new file under a numbered name next to the old one.
- **Replace:** overwrite the existing file. This needs the `objects:edit` permission.
- **Skip:** leave the existing file alone.

## Downloads

- **Download** a single file from the Inspector. Direct connections download straight from the bucket.
- **ZIP:** select several files and choose **ZIP** to download them as one archive, streamed as it's built.
- **Previews** load the same way as downloads, directly or through Kova. See [File Previews & Formats](/docs/guides/supported-formats/).

## Troubleshooting

- **Upload fails right away with a network error:** usually a missing CORS rule. See [Troubleshooting](/docs/reference/troubleshooting/#uploads-fail-with-a-network-or-cors-error).
- **Checksum or `InvalidArgument` errors:** see [checksum errors](/docs/reference/troubleshooting/#checksum-errors).
- **Large uploads through Kova fail at the reverse proxy:** raise the proxy's body size limit and timeouts, for example `client_max_body_size 0;` in Nginx.
