# ADR 0031 — A device is a data source with a record; one line protocol; streams filed by day

**Status**: accepted

## Context

Issue #103: readings from an ESP32 (or any device) should arrive with their provenance, be kept
safely through long logging runs, and be compared with a model. USB (#106), Bluetooth LE (#104),
Wi-Fi (#105) and an SD card are all routes for the same readings. NFR-HON-001 asks that every
number have a provenance; NFR-PRIV-003 that nothing connects without the person's say.

## Decision

1. **A device record** (`src/devices/record.ts`): an id, a name, the firmware's version and
   hash, the sensor (model, the quantity it measures, its unit), the measurement method (name,
   raw unit, a linear transform `value = gain × reading + offset`, and how it was calibrated),
   and the sample rate. Records live in IndexedDB (`devices` store, database version 2).
2. **One line protocol** (`src/devices/protocol.ts`) for every transport: one reading per line,
   `t,value[,unit]` or a JSON object `{"t":…,"value":…}` (`v` for short). `t` is the device's
   own time in seconds; `value` is the raw reading. `#` lines and a `t,…` heading are skipped.
   Transports deliver chunks that may end anywhere, even inside a UTF-8 character; one framer
   turns them into lines and drops a runaway line rather than grow without bound.
3. **Readings are buffered in IndexedDB** (`readings` store) as they arrive, then **appended in
   chunks** every few seconds, and on disconnect or page hide, to the backup folder
   (FR-LIB-003) as `data/<slug>-<device id>/<yyyy-mm-dd>.csv` (UTC day), columns
   `time,t,reading,value,unit`. A file is extended at its end, never rewritten. Without a backup
   folder, readings stay in the browser and the page says so.
4. **The SD card uses the same layout**, or just the line protocol with a heading row, and is
   imported as a file in any browser. Its raw `reading` (or `value`) goes through the method's
   transform; a `value` beside `reading` is re-derived, never trusted. Rows without a wall-clock
   time are stamped from the file's date plus `t`.
5. **Provenance.** A stream added to a model becomes an observation series carrying a
   `device` reference (the record as it was), and a provenance mark may be `by: "device"` with
   the same reference. Both survive import and export. Every run manifest lists the device
   streams its model holds (`streams`), with firmware and method; absent when there are none,
   and the model hash is unchanged.
6. **Nothing connects without a click** and the browser's own permission prompt. A simulated
   device, seeded per device id (NFR-DET-001), lets people try the flow with no hardware and
   gives the e2e tests a stream. It is labelled synthetic (NFR-PRIV-002).

## Consequences

- One firmware serves every transport; each transport issue only adds how chunks arrive.
- The transform is linear. A sensor needing a curve (a thermistor, say) gets a richer method
  later, under its own ADR.
- Readings arriving while no folder is chosen are not written to it later; they are in the
  browser and can be added to a model. Restoring readings from the folder into a fresh browser
  is a follow-up (`readStream` already reads them back).
- The live chart against the model's prediction is a follow-up: the Devices page shows each
  stream's sparkline and latest value, and a stream added to a model is charted against runs
  like any observation series.
