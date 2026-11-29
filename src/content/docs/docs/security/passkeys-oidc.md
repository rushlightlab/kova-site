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

By default, `KOVA_OIDC_AUTO_PROVISION=false` limits OIDC sign-in to people who already have a Kova user: an Admin creates the user under **Settings → Administration → Users & access** with the same email the identity provider uses.

`KOVA_OIDC_ALLOW_IMPLICIT_LINKING` defaults to `true`. On a user's first OIDC sign-in, Kova links the OIDC identity to the existing user with the same email, but only when the identity provider asserts `email_verified: true` for that address and the Kova user's email is verified (users created by an Admin are). If your provider doesn't send `email_verified`, Kova won't link the accounts and the sign-in fails. Set `KOVA_OIDC_ALLOW_IMPLICIT_LINKING=false` to turn linking off, so an OIDC sign-in can never attach to an existing account.

Setting `KOVA_OIDC_AUTO_PROVISION=true` creates new users strictly as **Member** with zero bucket scopes until an Admin assigns access.
