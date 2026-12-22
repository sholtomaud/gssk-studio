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
