---
title: RBAC & Per-Scope Rules
description: Admin vs Member account types and granular per-bucket/prefix permissions.
---

Kova uses two account types:

- **Admin:** Full instance control (connections, users, audit policy, all buckets). Protected by a server-side **Last-Admin lock** (`409 Conflict`) so the sole Admin can never be demoted or deleted.
- **Member:** Starts with zero access and is granted explicit per-scope rules (`connection` → optional `bucket` → optional `prefix/`).

## Presets & Custom Overrides

Each rule starts from a 1-click preset—**Viewer**, **Editor**, or **Manager**—and lets you toggle any of the 8 granular permissions (`objects:read`, `objects:upload`, `objects:edit`, `objects:delete`, `shares:manage`, `buckets:create`, `buckets:manage`, `activity:read`). Custom combinations automatically label as **Custom**.
