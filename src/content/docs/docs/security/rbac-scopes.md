---
title: RBAC & Per-Scope Rules
description: Admin vs Member account types and granular per-bucket/prefix permissions.
---

Kova uses two account types:

- **Admin:** Full instance control (connections, users, audit policy, all buckets). Protected by a server-side **Last-Admin lock** (`409 Conflict`) so the sole Admin can never be demoted or deleted.
- **Member:** Starts with zero access and is granted explicit per-scope rules (`connection` → optional `bucket` → optional `prefix/`).

## Presets & Custom Overrides

Each rule starts from a 1-click preset—**Viewer**, **Editor**, or **Manager**—and lets you toggle any of the 8 granular permissions (`objects:read`, `objects:upload`, `objects:edit`, `objects:delete`, `shares:manage`, `buckets:create`, `buckets:manage`, `activity:read`). Custom combinations automatically label as **Custom**.

## What needs which permission

Some actions need more than one permission in the folder they touch:

| Action                                                               | Needs                                                                                                   |
| :------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| Upload a new file                                                    | `objects:upload`                                                                                        |
| Replace an existing file (upload **Replace**, editing, copying over) | `objects:edit`                                                                                          |
| Rename, move, drag to move, [bulk rename](/docs/guides/bulk-rename/) | `objects:read`, `objects:edit`, `objects:delete`, plus `objects:upload` at the new location             |
| [Copy to](/docs/guides/copy-between-buckets/) another bucket         | `objects:read` on the source, `objects:upload` at the destination, plus `objects:edit` to replace files |
| [Restore a version](/docs/guides/version-history/)                   | `objects:read`, `objects:edit`                                                                          |
| Delete a file, folder, or version                                    | `objects:delete`                                                                                        |
| Start or rerun a [search index](/docs/guides/global-search/)         | `objects:edit` on the whole bucket                                                                      |

Members can create [temporary links](/docs/guides/downloads/#copying-links) of up to 24 hours. **Connections**, **Users & access**, and **System** under **Settings → Administration** are for Admins only. The Last-Admin lock counts only active Admins: the last active Admin can't be disabled, demoted, or deleted.
