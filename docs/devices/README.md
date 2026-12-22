# Devices

The studio reads sensors you build. Every route speaks the same line protocol (ADR 0045), so
one firmware serves USB, Bluetooth LE, Wi-Fi and the SD card.

## Line protocol

One reading per line, ending in `\n` (`\r\n` is fine):

```
t,value,unit        # t: the device's own time in seconds; value: the raw reading
12.0,231.5,mm
{"t":13.0,"value":230.9,"unit":"mm"}
```

Blank lines and lines starting with `#` are ignored, as is a heading row starting `t,`.
The value is the **raw** reading: the device record's measurement method turns it into the
measured quantity (`value = gain × reading + offset`) in the studio, so a recalibration never
needs new firmware.

## USB (Web Serial)

Chrome or Edge on a computer. On the Devices page pick the baud rate (the reference sketch uses 115200) and click "Connect over USB…"; the browser lists the serial ports to choose from. Close
the Arduino IDE's serial monitor first: a port opens in one place at a time. Other browsers say
so and offer the SD card import instead.

## Bluetooth LE (Web Bluetooth)

Chrome or Edge, on a computer or Android. Click "Pair over Bluetooth…" and choose the device;
only devices advertising the GSSK service are listed. GATT profile (ADR 0047):

| What                     | UUID                                   | Properties |
| ------------------------ | -------------------------------------- | ---------- |
| GSSK service             | `a7f3e2c0-5b1d-4c8e-9f2a-6d0b3e1c4a50` |            |
| Readings (line protocol) | `a7f3e2c1-5b1d-4c8e-9f2a-6d0b3e1c4a50` | notify     |
| Device info (JSON)       | `a7f3e2c2-5b1d-4c8e-9f2a-6d0b3e1c4a50` | read       |

Send each line, newline included, in notifications of at most MTU − 3 bytes (20 at the default
MTU); the studio joins them. If the link drops, the studio reconnects (after 1, 2 and 4
seconds) before giving up. Reference sketch:
[`esp32-gauge-ble/esp32-gauge-ble.ino`](esp32-gauge-ble/esp32-gauge-ble.ino).

## Wi-Fi (WebSocket on the local network)

The device joins your Wi-Fi, announces `<name>.local` by mDNS and serves the line protocol on
a WebSocket (port 81 by default). On the Devices page type its name (`gauge.local`, or
`gauge.local:8080`) and click "Connect over Wi-Fi". Chrome asks once to allow the site to reach
devices on your local network; choose Allow. If you blocked it, open the site settings (the
icon left of the address) and set Local network access to Allow (ADR 0033).

Only `.local` names and localhost are reached. Each text message holds whole lines; binary
messages are joined like any other stream. Reference sketch:
[`esp32-gauge-wifi/esp32-gauge-wifi.ino`](esp32-gauge-wifi/esp32-gauge-wifi.ino).

For Firefox and Safari, which block `ws://` from an HTTPS page, run a bridge on the same
computer (Mosquitto with a WebSockets listener, or a small serial-to-WebSocket script) and
connect to `localhost:<port>`.

## SD card

Write the same lines to a CSV with a heading row (`t,value,unit`). Import it on the Devices
page with "Import SD card CSV…". A `time` column of ISO 8601 UTC times is used when present;
otherwise rows are stamped from the file's date.

## Files in the backup folder

`data/<device>-<id>/<yyyy-mm-dd>.csv`, with columns `time,t,reading,value,unit`, one file per
device per UTC day, appended as readings arrive.

## Reference sketch

[`esp32-gauge/esp32-gauge.ino`](esp32-gauge/esp32-gauge.ino): an ESP32 with an HC-SR04
ultrasonic sensor printing the distance to a water surface in millimetres over USB serial,
once a second. Not built in CI. The Bluetooth and Wi-Fi issues extend it.
