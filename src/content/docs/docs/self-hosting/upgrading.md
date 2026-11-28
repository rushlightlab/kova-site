---
title: Upgrading & Health Checks
description: Image tags, safe upgrades and rollbacks, the /api/health probe, graceful shutdown, metrics, and access logs.
---

## Image tags

Every release publishes three tags to `ghcr.io/rushlightlab/kova`:

| Tag      | Example   | Moves when                                     |
| :------- | :-------- | :--------------------------------------------- |
| `X.Y.Z`  | `:0.1.0`  | Never. One exact release.                      |
| `X.Y`    | `:0.1`    | A patch release comes out (`0.1.1`, `0.1.2`…). |
| `latest` | `:latest` | Any release, including new minor versions.     |

Use `:0.1` for bug fixes on pull, or an exact tag if you want to choose every update. Avoid `:latest` on servers you rely on. Check the [Changelog](/docs/reference/changelog/) before moving to a new minor version.

## Upgrade checklist

1. **Read the changelog** for the versions between yours and the new one. `GET /api/health` shows the version you're running.
2. **Back up.** Click **Back up now** in **Settings → Administration → System**, or use a [helper container](/docs/self-hosting/backups-restore/#manual-backup-with-a-helper-container).
3. **Pull the new image and recreate the container** with the **same** env file and `/data` volume:

   ```bash
   # docker run
   docker pull ghcr.io/rushlightlab/kova:0.1
   docker rm -f kova
   docker run -d --name kova --env-file kova.env -v kova_data:/data ... ghcr.io/rushlightlab/kova:0.1

   # Docker Compose
   docker compose pull && docker compose up -d
   ```

   For a new minor version, change the tag (for example to `:0.2`) first. Platform steps: [Docker](/docs/deploy/docker/#upgrade), [Docker Compose](/docs/deploy/docker-compose/#upgrade), [Dokploy](/docs/deploy/dokploy/#upgrade), [Coolify](/docs/deploy/coolify/#upgrade).

4. **Check health** and sign in.

Kova applies database migrations on startup and records each one in the `schema_migrations` table, so each runs exactly once. Each migration runs in its own transaction: if one fails, it leaves no partial changes and Kova doesn't start. Migrations only go forward.

## Rolling back

Because migrations don't run backward, an older image may not understand a database that a newer one already migrated. To roll back:

1. Stop and remove the container.
2. [Restore](/docs/self-hosting/backups-restore/#restore) the backup you took before upgrading.
3. Start the previous tag, for example `:0.1.0`, with the same env file.

## Health check

`GET /api/health` needs no sign-in and is safe to expose to load balancers and uptime monitors:

```bash
curl -fsS http://127.0.0.1:3000/api/health
```

```json
{ "status": "ok", "version": "0.1.0", "db": "ok", "uptimeSec": 3712 }
```

| Field       | Meaning                                                                          |
| :---------- | :------------------------------------------------------------------------------- |
| `status`    | `ok`; `degraded` when the database check fails; `draining` while Kova shuts down |
| `version`   | The running Kova version                                                         |
| `db`        | `ok` or `error`                                                                  |
| `uptimeSec` | Seconds since the server started                                                 |

It returns `200` when healthy and `503` when the database check fails (`degraded`) or Kova is shutting down (`draining`). Liveness and readiness probes can both use this one endpoint.

The image includes a Docker `HEALTHCHECK` that calls this endpoint every 30 seconds (5 second timeout, 3 retries, 10 second start period), so you don't need to add one. Check it with:

```bash
docker inspect --format '{{.State.Health.Status}}' kova
```

## Graceful shutdown

On `SIGTERM` (what `docker stop` sends), Kova stops taking new requests, reports `503` with `"status": "draining"` on `/api/health`, stops [background jobs](/docs/guides/folders-background-jobs/) (they show as failed and can be run again), lets requests in flight finish, gives queued webhook events up to 3 seconds to send, flushes the SQLite write-ahead log, and exits. If that takes longer than 10 seconds, it exits anyway. Give it time to finish: the examples use `--stop-timeout 15` or `stop_grace_period: 15s`.

## Metrics

Kova serves Prometheus metrics at `GET /api/metrics`. A signed-in Admin can always open it in the browser. For Prometheus, set `KOVA_METRICS_TOKEN` to a random string of at least 16 characters (for example `openssl rand -hex 32`) and send it as a bearer token:

```bash
curl -H "Authorization: Bearer $KOVA_METRICS_TOKEN" http://127.0.0.1:3000/api/metrics
```

```yaml title="prometheus.yml"
scrape_configs:
  - job_name: kova
    metrics_path: /api/metrics
    authorization:
      credentials: <KOVA_METRICS_TOKEN>
    static_configs:
      - targets: ["kova:3000"]
```

## Access logs

Kova writes one JSON line per HTTP request to stdout, so `docker logs kova` or your log collector picks them up:

```json
{
  "level": "info",
  "msg": "request",
  "time": "2026-11-28T10:15:02.114Z",
  "method": "GET",
  "path": "/api/objects",
  "status": 200,
  "ms": 42,
  "userId": "k2Jx9QvT4mR8",
  "requestId": "6f1d2c4e-8b7a-4e2f-9c31-5a0b7d9e4f12"
}
```

`path` is the route pattern, not the full URL, so object keys and query strings aren't logged. Successful `/api/health` checks are skipped. Set `KOVA_ACCESS_LOG=false` to turn the log off. Errors and startup messages are always logged.
