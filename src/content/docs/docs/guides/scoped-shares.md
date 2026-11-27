---
title: Scoped Share Links
description: Share read-only or upload+read links locked to a bucket prefix.
---

Kova's `/s/:token` share links let you hand external collaborators access to a specific `bucket/prefix` without exposing S3 credentials:

- **Modes:** `download` (read-only), `upload` (dropzone), or `both`.
- **Passcode Gate:** Optional Argon2id-hashed passcode reveals zero filenames or bucket names until unlocked via a signed `HttpOnly` cookie.
- **Strict Prefix Jail:** Every public request is sanitized server-side (blocking `..`, leading `/`, backslashes, and null bytes) and locked inside `share.prefix`.
- **Expiration & Caps:** Optional expiration time and atomic `max_downloads` enforcement.
