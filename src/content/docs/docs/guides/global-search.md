---
title: Global Search
description: Index buckets so the command palette can find files by name across nested folders, connections, and buckets.
---

S3 APIs can only list by prefix, so finding `invoice-2026-03.pdf` somewhere deep in a bucket normally means walking every folder. Kova solves this with an optional **search index** of object keys, stored in its own SQLite database. Search is **opt-in per bucket**: nothing is indexed until you ask for it.

## Index a bucket

1. Open **Settings → Workspace → Search & previews**.
2. Click **Index bucket**, pick the connection and bucket, and click **Start index**.

Kova lists every object in the bucket and stores its key, size, ETag, and last-modified date. File contents are never read or stored. Indexing runs as a background job, so you can keep working while it runs. Admins can follow its progress in **Settings → Administration → System**. Large buckets with millions of objects take a while: every 1,000 keys is one `ListObjectsV2` request.

Starting or rerunning an index needs `objects:edit` on the whole bucket (a rule limited to one folder isn't enough); Admins always can. Each user can start up to 5 indexing runs per 10 minutes, and a bucket that is already being indexed isn't indexed twice at once. Clearing an index needs `buckets:manage` on that bucket, or an Admin.

## Keeping it up to date

Changes made **in Kova** update the index right away: uploads, edits, deletes, renames, and moves. Changes made **outside Kova**, such as another app, a sync job, or a lifecycle rule, don't. Click **Reindex** on the bucket to catch up. The table shows each bucket's indexed file count, total size, and when it was last indexed.

**Clear bucket index** removes the bucket's entries from Kova. It never touches the files in the bucket.

## Searching

Open the palette with <kbd>⌘</kbd> <kbd>K</kbd> (<kbd>Ctrl</kbd> <kbd>K</kbd> on Windows and Linux) and type part of a file name or path:

- Matches anywhere in the key, not just the start, so `2026-03` finds `finance/invoices/invoice-2026-03.pdf`.
- Type at least two characters. Queries of three or more characters use a trigram full-text index and stay fast on large buckets; two-character queries fall back to a simpler scan.
- Switch between **This bucket** and **All indexed** in the palette.
- Pick a result to open its folder with the file selected in the Inspector, or press <kbd>Shift</kbd> <kbd>Enter</kbd> to just open its folder. <kbd>⌘</kbd> <kbd>C</kbd> copies the result's key.

## Who sees what

Results are filtered by [scope rules](/docs/security/rbac-scopes/). Members only see files in connections, buckets, and folders where they have `objects:read`, even when the whole bucket is indexed.

## The folder filter

The filter box above the file list (<kbd>/</kbd>) is different: it filters the folder you're looking at, works without an index, and doesn't look into subfolders.
