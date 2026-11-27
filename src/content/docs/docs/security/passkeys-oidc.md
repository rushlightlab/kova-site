---
title: Passkeys & OIDC / SSO
description: Enable WebAuthn Passkeys and external OIDC identity providers.
---

## Passkeys (WebAuthn)

Passkeys work automatically on any HTTPS origin (or `localhost`). Ensure `KOVA_BASE_URL` matches your public origin so the WebAuthn RP ID aligns.

- Accounts still holding a temporary password (`mustChangePassword`) must complete their password update before enrolling passkeys or linking external providers.
- Admin password resets and forced temporary-password changes automatically revoke all enrolled passkeys on the account, and users can view and revoke passkeys anytime under **Settings → Profile & security**.

## OIDC / SSO

Configure `KOVA_OIDC_ISSUER`, `KOVA_OIDC_CLIENT_ID`, and `KOVA_OIDC_CLIENT_SECRET` (plus optional `KOVA_OIDC_NAME`, e.g. `Authentik` or `Pocket ID`).

By default, `KOVA_OIDC_AUTO_PROVISION=false` restricts OIDC sign-in to pre-created OIDC accounts, and `KOVA_OIDC_ALLOW_IMPLICIT_LINKING=false` prevents an external IdP email match from automatically linking to an existing password account. Setting `KOVA_OIDC_AUTO_PROVISION=true` creates new users strictly as **Member** with zero bucket scopes until an Admin assigns access.
