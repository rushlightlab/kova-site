---
title: Scoped Share Links
description: Share read-only or upload+read links locked to a bucket prefix.
---

Kova's `/s/:token` share links let you hand external collaborators access to a specific `bucket/prefix` without exposing S3 credentials:

- **Modes & Target Isolation:** `download` (single-file `object` or `folder`), `upload` (blind dropzone), or `both` (`folder`). Single-file shares serve strictly that exact object key; folder shares canonicalize a trailing `/` so sibling prefixes or backup filenames are never exposed.
- **Passcode Gate:** Optional Argon2id-hashed passcode reveals zero filenames or bucket names until unlocked via a time-bounded signed `HttpOnly` cookie, with per-link brute-force lockout.
- **Strict Prefix Jail:** Every public request is sanitized server-side (blocking `.`, `..`, leading `/`, backslashes, drive letters, and null/control bytes), locked inside the shared target, and revalidated against the creator's active scope permissions.
- **Expiration & Single-Use Caps:** Optional expiration time and atomic `max_downloads` enforcement (download-capped links stream through Kova so one counted download equals strictly one fetch).
