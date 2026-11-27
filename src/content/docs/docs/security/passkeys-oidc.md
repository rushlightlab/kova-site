---
title: Passkeys & OIDC / SSO
description: Enable WebAuthn Passkeys and external OIDC identity providers.
---

## Passkeys (WebAuthn)

Passkeys work automatically on any HTTPS origin (or `localhost`). Ensure `KOVA_BASE_URL` matches your public origin so the WebAuthn RP ID aligns.

## OIDC / SSO

Configure `KOVA_OIDC_ISSUER`, `KOVA_OIDC_CLIENT_ID`, and `KOVA_OIDC_CLIENT_SECRET` (plus optional `KOVA_OIDC_NAME`, e.g. `Authentik` or `Pocket ID`).

By default, `KOVA_OIDC_AUTO_PROVISION=false` restricts OIDC sign-in to pre-created users. Setting `KOVA_OIDC_AUTO_PROVISION=true` creates new users strictly as **Member** with zero bucket scopes until an Admin assigns access.
