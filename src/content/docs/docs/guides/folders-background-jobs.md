---
title: Folder Operations & Background Jobs
description: Delete, rename, and move whole folders, drag files and folders to move them, and follow long-running work in the Background jobs tray.
---

Object storage has no real folders: a "folder" is every object whose key starts with the same prefix. Deleting or moving one means touching every object inside it, which can take a while. Kova runs that work on the server as a **background job**, so you can keep browsing, reload the page, or close the tab while it runs.

## Deleting a folder

Select one or more folders (and files, if you like) and click **Delete** in the selection bar. Before anything is deleted, Kova counts what's inside and shows it in the confirmation, for example "This deletes **1,284 objects (2.3 GB)**, including everything inside the selected folders." The button then reads **Delete 1,284 objects**.

- Counting stops at 10,000 objects; above that the dialog says "at least" that many.
- Objects are deleted in batches of 1,000.
- If some objects can't be deleted, the rest still are. The job reports how many failed and why (for example "Permission denied").

You need `objects:delete` on the folder. On a bucket with [versioning](/docs/guides/version-history/) turned on, deleting adds delete markers and earlier versions stay in the bucket.

## Renaming or moving a folder

Select a single folder and click **Rename** to open **Rename or move folder**:

- **Bucket:** keep the current bucket or pick another bucket on the same connection. To copy to a different connection, use [Copy to](/docs/guides/copy-between-buckets/).
- **Folder path:** the new path, for example `parent/folder-name`.
- **If a file already exists:** **Skip it and keep the original**, or **Replace it** (needs `objects:edit` at the destination).

The dialog shows how many objects will move, and the button reads **Rename folder** or **Move folder**. Each file is copied, checked, and only then removed from the old path, so a failed copy never loses the original. A folder can't be moved into itself.

The **Rename** button needs `objects:read`, `objects:edit`, and `objects:delete` in the current folder. The move itself also needs `objects:upload` at the destination.

## Drag to move

Drag files or folders onto a folder to move them there:

- **Drop targets:** folder rows in list view, folder cards in grid view, and the parent folders in the breadcrumb.
- **Selections:** dragging a selected item moves the whole selection.
- Kova asks before moving, for example "Move 3 files and 1 folder?". Files move right away; folders move as a background job.
- Drag-to-move works within the current bucket. Dragging files in from your computer still uploads them.

Dragging needs rename access in that folder: `objects:read`, `objects:edit`, and `objects:delete`.

## The Background jobs tray

While you have jobs running, the **Background jobs** tray appears in the browser. It shows each job with its progress, for example "Delete folder in progress", and a status: **Queued**, **Running**, **Done**, **Failed**, or **Cancelled**.

- **Cancel** stops a job. A running job stops after its current step, and work that's already done stays done.
- **Show failed items** lists the files that failed and why. Long lists are cut to the first 100.
- **Dismiss** removes a finished job from the tray, and **Clear finished jobs** removes them all.

Jobs run on the server, so they keep going if you close the tab. When you come back, jobs you started that are still running reappear in the tray.

The tray only shows your own jobs. Kova runs two jobs at a time and queues the rest, and it won't start the same operation twice at once. If Kova stops or restarts while a job runs, the job is marked **Failed**; run it again to finish the remaining objects.

Jobs check your permissions again when they start, so a job you queued before your access changed follows your current access.

## Jobs in Settings

Admins see every job, from every user, in **Settings → Administration → System** under **Background jobs**. The list shows the 15 most recent jobs, who started them (or "scheduled" for automatic ones), and their status. Besides folder operations it includes [bulk renames](/docs/guides/bulk-rename/), [copies](/docs/guides/copy-between-buckets/), search reindexing, and [database backups](/docs/self-hosting/backups-restore/).

Folder deletes, moves, renames, and copies are recorded in the [activity log](/docs/security/activity-log-webhooks/).
