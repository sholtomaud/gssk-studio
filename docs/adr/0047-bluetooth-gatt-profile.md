# ADR 0047 — Devices over Bluetooth LE: our own GATT service carrying the line protocol

**Status**: accepted

## Context

Issue #104: pair an ESP32 from the browser's device chooser and stream its readings, with no
Wi-Fi setup: the kitchen and classroom route, Android phones included. Web Bluetooth exists in
Chrome and Edge (desktop and Android), not in Safari or Firefox. Every transport already speaks
one line protocol (ADR 0045).

## Decision

1. **A GSSK service of our own**, so the chooser lists only our devices
   (`requestDevice({ filters: [{ services: [GSSK_SERVICE] }] })`), not every serial-over-BLE
   gadget in range:
   - service `a7f3e2c0-5b1d-4c8e-9f2a-6d0b3e1c4a50`;
   - readings characteristic `a7f3e2c1-5b1d-4c8e-9f2a-6d0b3e1c4a50`, **notify**: the line
     protocol as UTF-8 bytes;
   - info characteristic `a7f3e2c2-5b1d-4c8e-9f2a-6d0b3e1c4a50`, **read**, optional: JSON
     `{"firmware":"1.0.0","hash":"…","rate":1}`. Reserved for checking a device against its
     record; the studio does not read it yet.
2. **MTU-safe chunking.** Firmware sends each line in notifications of at most MTU − 3 bytes
   (20 at the default 23-byte MTU). There is no framing beyond the newline: the studio's line
   framer reassembles chunks, even one split inside a UTF-8 character.
3. **Reconnect after a drop**: on `gattserverdisconnected` the studio retries after 1, 2 and 4
   seconds, saying so on the device's card, then gives up with a reason. Disconnecting by hand
   never reconnects.
4. **Signal state and sample rate.** Web Bluetooth gives no signal strength for a connected
   device, so the card shows the connection state (live, reconnecting, lost) and the rate
   readings actually arrive at, by the device's own clock, for every transport.
5. **No CSP change**: Bluetooth is not a network request. The app sends no
   `Permissions-Policy` header and sets none in the page, so `bluetooth` keeps its default,
   allowed for the app's own origin. A browser without Web Bluetooth gets a sentence pointing
   to the SD-card import, not an error.

## Consequences

- One firmware, three radios: the reference sketch prints the same lines over USB and
  notifies them over BLE.
- A device that is not ours cannot be paired without adding its service, which is deliberate.
- Readings are never lost between notifications; readings sent while disconnected are, unless
  the firmware buffers or logs them to its SD card.
