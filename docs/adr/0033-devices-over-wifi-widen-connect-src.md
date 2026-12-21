# ADR 0033 — Devices over Wi-Fi: `ws://*.local:*` joins connect-src, behind a click and Local Network Access

**Status**: accepted. Widens NFR-PRIV-003's allow-list.

## Context

Issue #105: stream from one or several ESP32s on the home or school Wi-Fi for long logging
runs. The studio is served over HTTPS (GitHub Pages); the devices are on the local network.
Chrome lets an HTTPS page open `ws://` to an IP literal, `localhost` or a `.local` name, as an
exception to mixed-content blocking, once the person allows the site's **local network
access** permission (Chrome's Local Network Access, which also asks before any public site
reaches a private address). The build's CSP `connect-src` is `'self'` plus the assistant's
providers (ADR 0016); a meta CSP cannot be widened at runtime.

## Decision

1. **connect-src gains exactly `ws://*.local:*`** (`DEVICE_ORIGINS`, `src/devices/websocket.ts`),
   kept apart from the assistant's `ALLOWED_ORIGINS` so the assistant gains nothing. A device
   announces `<name>.local` by mDNS and serves the line protocol (ADR 0031) on a WebSocket, on
   port 81 by default.
2. **IP literals are not listed.** A CSP cannot express "any private address", and listing a
   range would let the page reach a router's admin page. People type the `.local` name.
3. **localhost is already allowed** (`http://localhost:*` matches `ws://localhost` under CSP
   Level 3), so a localhost bridge (Mosquitto with WebSockets, a small serial-to-WebSocket
   script) is the fallback for browsers without Local Network Access support or without mDNS.
4. **The address is checked before any connection** (`deviceSocketUrl`): `ws:` only, a host
   ending in `.local`, or localhost; no credentials, query or fragment. Anything else is
   refused in words and no socket is made.
5. **Only from a click**, per device. Before opening, the studio asks the Permissions API for
   the local-network permission; when it is denied, it connects to nothing and says how to
   allow it again (site settings, Local network access, Allow). A failed connection explains
   what to check (same Wi-Fi, the permission). The device's address is remembered in
   `localStorage` as a preference; readings follow ADR 0031.
6. **Messages**: a text message holds whole lines (a missing final newline is added); a binary
   message is part of the byte stream and goes through the framer.

## Consequences

- E2e tests assert the new connect-src list (`privacy.spec.ts`, a sealed test changed with the
  maintainer's `allow-test-change` label) and that only `.local` and localhost are reached.
- Firefox and Safari block `ws://` from an HTTPS page as mixed content; they can use the
  localhost bridge, the SD card or a self-hosted HTTP copy of the studio.
- Several devices stream at once, one card each.
