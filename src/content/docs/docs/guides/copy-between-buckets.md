---
title: Copy to Another Bucket or Provider
description: Copy files and folders to any bucket on any connection, for example from Cloudflare R2 to AWS S3, with a dry run first and a choice of what to do with existing files.
---

**Copy to** copies files and folders to another folder, another bucket, or a bucket on a different connection, for example from Cloudflare R2 to AWS S3 or from MinIO to Backblaze B2. The copy runs on the Kova server as a [background job](/docs/guides/folders-background-jobs/), so nothing passes through your browser and you can close the tab while it runs.

## Starting a copy

1. Select the files and folders to copy, then click **Copy to** in the selection bar. Folders are copied with everything inside them.
2. Choose the destination:
   - **Connection:** any connection you can use. It starts on the current one.
   - **Bucket:** a bucket on that connection.
   - **Destination folder:** a folder path in that bucket. Leave it empty to copy to the bucket root.
3. Choose what happens under **If a file already exists**.
4. Click **Dry run** to see what will happen. Change the options and click **Run dry run again** if needed.
5. Click **Start copy**. It's only enabled after a dry run that found something to copy.

## If a file already exists

| Option                                      | What happens                                                                                                               |
| :------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------- |
| **Skip files that already exist**           | Only files missing at the destination are copied. Existing files aren't touched.                                           |
| **Copy only newer or different-size files** | A file is skipped when the destination has one with the same size that isn't older than the source. ETags aren't compared. |
| **Overwrite existing files**                | Every file is copied, replacing what's there.                                                                              |

The last two options can replace files, so they need edit access at the destination.

## The dry run

The dry run lists the files without copying anything and sums them up as **To copy**, **Replacing existing**, and **To skip**. It looks at up to 10,000 objects. For bigger selections it shows "At least" counts, and the copy itself still handles everything.

## What's copied

- **The file's bytes,** streamed from the source to the destination. Large files are sent in parts and never held in memory whole.
- **Content type, caching headers, and custom metadata:** `Content-Type`, `Cache-Control`, `Content-Disposition`, `Content-Encoding`, `Content-Language`, and your `x-amz-meta-*` values.
- **Only the current version** of each file is copied, not earlier [versions](/docs/guides/version-history/). Between connections, other object settings such as storage class, tags, and ACLs aren't carried over, so the destination bucket's defaults apply.

On the same connection, Kova asks the provider to copy the object itself, which is faster and uses no server bandwidth. Between connections, the bytes go through the Kova server, so a large copy uses its bandwidth in both directions.

After each file is copied, Kova checks its size at the destination. A file that doesn't match is reported as failed.

## Permissions and limits

- You need `objects:read` on what you copy and `objects:upload` at the destination, plus `objects:edit` at the destination unless you chose **Skip files that already exist**. Permissions are checked again for each file while the job runs. See [RBAC & Per-Scope Rules](/docs/security/rbac-scopes/).
- One copy can include up to 10,000 selected files and 100 selected folders. Folders can hold any number of files.
- A folder can't be copied into itself.
- Copies are recorded in the [activity log](/docs/security/activity-log-webhooks/) as `object.copy`.

If the destination is on a [private network address](/docs/security/ssrf-private-endpoints/), the same endpoint rules apply as for any connection.
