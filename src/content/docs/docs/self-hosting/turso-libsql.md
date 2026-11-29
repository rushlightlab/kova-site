---
title: Turso / libSQL
description: Store Kova's database in a remote libSQL server such as Turso instead of the local SQLite file.
---

Kova stores its data in a local SQLite file by default (`/data/kova.db`). That's the simplest and fastest setup, and the one most people should use. If you'd rather keep the database off the server, for example to run Kova on a host without persistent disks, Kova can use a remote **libSQL** database such as [Turso](https://turso.tech) instead.

## Setup

Create a database and an auth token, then set:

```dotenv title="kova.env"
KOVA_TURSO_URL=libsql://kova-yourname.turso.io
KOVA_TURSO_AUTH_TOKEN=<database-token>
```

With Turso's CLI:

```bash
turso db create kova
turso db show kova --url
turso db tokens create kova
```

When `KOVA_TURSO_URL` is set, Kova ignores `KOVA_DB_PATH` and creates its tables in the remote database on first start. Kova connects over HTTP(S), so use a `libsql://`, `https://`, or `wss://` URL. Local `file:` URLs aren't supported; use `KOVA_DB_PATH` for a local file.

## Things to know

- **Speed:** Every page in Kova makes several database queries. Each one now crosses the network, so pick a database region close to the Kova server.
- **Search:** Global search uses an SQLite FTS5 table with the trigram tokenizer, so the libSQL server must support FTS5.
- **Backups:** Kova's built-in backups only cover the local SQLite file. Use your libSQL host's backups or point-in-time restore instead. See [Backups & Restore](/docs/self-hosting/backups-restore/#turso--libsql).
- **Encryption key:** Saved credentials are still encrypted with `KOVA_ENCRYPTION_KEY` before they reach the database, so the database host never sees them in plain text.

## Moving an existing install

Make a backup with `VACUUM INTO` (see [Backups & Restore](/docs/self-hosting/backups-restore/#manual-backup-with-a-helper-container)), then load it into a new database with `turso db create kova --from-file kova-backup.db`. Point Kova at the new database with the same `KOVA_ENCRYPTION_KEY` and recreate the container.
