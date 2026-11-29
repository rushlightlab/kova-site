---
title: SSRF & Private Endpoints
description: Why Kova blocks storage endpoints on private networks by default, what counts as private, and how to allow LAN storage.
---

When an Admin saves a connection, Kova's server connects to that endpoint. Without limits, someone with Admin access could point a "storage endpoint" at internal services, such as a cloud metadata API (`169.254.169.254`), a database on your LAN, or the Docker host, and use Kova to reach them. This is called server-side request forgery (SSRF).

So by default, Kova refuses endpoints on private and local addresses.

## What's blocked

Kova checks the endpoint when a connection is tested, created, or changed:

- **Protocols:** only `http:` and `https:` are allowed.
- **Local names:** `localhost`, `*.localhost`, `*.local`, and `metadata.google.internal`.
- **IPv4:** `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10` (CGNAT), `127.0.0.0/8`, `169.254.0.0/16` (link-local and cloud metadata), `172.16.0.0/12`, `192.168.0.0/16`, `192.0.0.0/24`, `192.0.2.0/24`, `198.18.0.0/15`, and everything from `224.0.0.0` up (multicast and reserved).
- **IPv6:** `::` and `::1`, IPv4-mapped and IPv4-compatible addresses, NAT64 prefixes, 6to4 addresses that embed a private IPv4, `fc00::/7`, `fe80::/10`, `fec0::/10`, multicast `ff00::/8`, and `100::/64`.
- **Host names that resolve to any of the above.** Kova looks up every address for the name, and one private result is enough to block it.

The error tells you which rule matched, for example:

```txt
Private/local endpoints are blocked by default. Set KOVA_ALLOW_PRIVATE_ENDPOINTS=true to allow LAN or local S3 servers.
Endpoint hostname resolves to a private/reserved IP (192.168.1.20). Set KOVA_ALLOW_PRIVATE_ENDPOINTS=true to allow.
```

The same rules apply to the Activity log [webhook URL](/docs/security/activity-log-webhooks/#webhooks). Kova also resolves the storage host again before outgoing requests (caching the answer for 30 seconds), so a DNS record that changes to a private IP after the connection was saved is still caught. The webhook URL is checked again before every delivery.

## Allowing private endpoints

For MinIO, Garage, RustFS, or any S3 server on your LAN or Docker network, set:

```dotenv
KOVA_ALLOW_PRIVATE_ENDPOINTS=true
```

Then recreate the container. This turns off the address checks for every connection, so only do it when the people with Admin access in Kova are people you'd also trust on that network. Protocol checks stay on.

## Related

- [MinIO, Garage & RustFS](/docs/providers/minio-garage-rustfs/) covers which endpoint address to use from inside Docker.
- Kova itself should sit behind a reverse proxy and not be published directly on a LAN you don't control. See [Reverse Proxies & Trusted IPs](/docs/self-hosting/reverse-proxy-trusted-ips/).
