---
title: Version History
description: Browse, preview, download, restore, and permanently delete earlier versions of a file on buckets with versioning turned on.
---

When a bucket keeps versions, Kova shows every version of a file in the Inspector. You can look at an old version, download it, make it the current one again, or delete it for good.

## Requirements

Versioning is a bucket setting at your storage provider, not a Kova setting. Turn it on in your provider's console or CLI first. Kova checks the bucket when you open the tab:

- **Versioning is off for this bucket:** turn it on with your provider to start keeping earlier versions. Only changes made after that are kept.
- **Version history isn't available:** the provider doesn't support object versioning.
- **Versioning is suspended:** earlier versions are kept, but new changes replace the current version instead of adding a new one.

## Opening the history

Select a file, then open the **Versions** tab at the top of the Inspector, next to **Preview** and **Metadata**. The list is newest first and loads 100 versions at a time. Use **Load older versions** to see more.

Each row shows a short version ID, the size, and the date it was written. Two badges mark special rows:

- **Latest:** the version you get when you open or download the file normally.
- **Delete marker:** a placeholder left when the file was deleted on a versioned bucket. While a delete marker is the latest entry, the file looks deleted in the browser.

## Actions

| Action                 | What it does                                                                                                                                          | Permission                        |
| :--------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------- |
| **Preview**            | Shows that version read-only in the Inspector.                                                                                                        | `objects:read`                    |
| **Download**           | Downloads that exact version.                                                                                                                         | `objects:read`                    |
| **Restore**            | Copies that version over the file, so it becomes the new **Latest**. The current version stays in the history. Metadata from the old version is kept. | `objects:read` and `objects:edit` |
| **Delete permanently** | Erases that version or delete marker from the bucket. This can't be undone.                                                                           | `objects:delete`                  |

Restore and delete always ask first. Restoring a delete marker isn't possible, and **Restore** is disabled on the version that's already the latest.

To bring back a deleted file, remove its delete marker with **Delete permanently**. If the marker was the latest entry, the previous version becomes current again.

Permissions follow your [scope rules](/docs/security/rbac-scopes/) for the file's folder. Restores and permanent deletes are recorded in the [activity log](/docs/security/activity-log-webhooks/) as `object.version_restore` and `object.version_delete`.

## Limits

- **Large files:** a restore is a single server-side copy. Most providers cap that kind of copy at 5 GB, so restoring a larger version fails with the provider's error. Download that version and upload it again instead.
- **Storage costs:** every kept version is billed by your provider. Use your provider's lifecycle rules to expire old versions; Kova doesn't delete them on its own.
