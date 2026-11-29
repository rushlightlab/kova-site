---
title: Scoped Share Links
description: Share a file or folder, or collect uploads, with a link locked to one bucket path, with optional passcode, expiry, download cap, and upload limits.
---

A share link gives someone outside Kova access to one file or one folder, without an account and without your storage keys. Links look like `https://kova.example.com/s/<token>`.

## Creating a link

Click **Share** in the Inspector for a file, or **Share** in the toolbar for the current folder, to open **Create share link**:

- **Passcode (optional):** leave it blank for a public link, type one (at least 4 characters), or click **Generate**. The passcode is stored hashed and can't be shown again, so copy it when the link is created.
- **Access mode:** **Download only**, **Upload only** (a drop box: visitors can upload but not see what's there), or **Download & upload**. Single files can only be downloaded.
- **Max downloads:** leave it at **Unlimited** or set a cap. Links with a cap always stream through Kova, so one counted download is exactly one fetch. Only successful downloads count.
- **Expires:** **24h**, **7d**, **30d**, **Never**, or **Custom** (1 to 8,760 hours).
- **Upload limits** (folders with upload): **Max file size (MB)**, up to 5 GB, and **Allowed types** as a list of extensions such as `.pdf, .jpg`.

Click **Create share link**. Kova copies the URL to your clipboard and shows it with a QR code. With a passcode, **Copy link & passcode** copies both, so you can send them together.

You need `shares:manage` in that folder, plus the access the link hands out: `objects:read` for downloads and `objects:upload` for uploads (see [RBAC & Per-Scope Rules](/docs/security/rbac-scopes/)).

## What visitors see

- **Folder links** list the folder's files and subfolders, page by page, with a download for each file. **Download all (ZIP)** downloads the folder as one ZIP, up to 1,000 files and 512 MiB.
- **Upload links** show a drop zone with progress for each file and clear errors when a file is too big or the wrong type. Uploads can never replace a file that's already in the folder, and each upload is signed for its exact size and type.
- **Passcode links** show nothing, not even file or bucket names, until the passcode is entered. Repeated wrong passcodes lock the link for a while.

## Managing links

Open **Share** again on a shared file or folder to see the current link, copy it or its QR code, change the passcode, edit the settings, or **Revoke** it. Changing the passcode signs out anyone who already unlocked the link. All your links are listed in **Settings → Workspace → Shared links**.

Expired links stop working right away. Kova deletes them every hour, and Admins can also click **Purge now** under **Storage cleanup** in **Settings → Administration → System**. Links whose creator was deleted are revoked automatically.

## How links are protected

- **Locked to one path:** every request is checked on the server and kept inside the shared file or folder. Paths with `..`, leading slashes, backslashes, drive letters, or control characters are refused, and a folder share for `reports/` can't reach a sibling such as `reports-old/`.
- **Creator's access:** each request is checked against the creator's current permissions, so if their access is removed, their links stop working.
- **Stored safely:** share tokens are stored hashed, and passcodes are hashed with Argon2id. After unlocking, visitors get a short-lived signed `HttpOnly` cookie for that one link.
- **Logged:** downloads, uploads, and failed unlocks are recorded in the [activity log](/docs/security/activity-log-webhooks/).
