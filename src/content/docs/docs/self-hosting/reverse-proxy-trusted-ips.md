---
title: Reverse Proxies & Trusted IPs
description: Deploy Kova behind Caddy, Nginx, Traefik, or Cloudflare with accurate client IPs.
---

By default, Kova ignores `X-Forwarded-For` and `CF-Connecting-IP` so untrusted callers cannot spoof rate limits or Activity Log IPs.

When deploying behind a reverse proxy, set `KOVA_TRUSTED_PROXIES`:

```env
KOVA_TRUSTED_PROXIES=127.0.0.1,10.0.0.0/8,172.16.0.0/12
```

### Caddy Example

```caddyfile
kova.example.com {
    reverse_proxy kova:3000
}
```
