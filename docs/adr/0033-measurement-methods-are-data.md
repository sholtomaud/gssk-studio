# ADR 0033 — A measurement method is data: readings, units, a transform and an uncertainty

**Status**: accepted

## Context

The owner wants the studio to take every kind of measurement, from an ultrasonic level sensor
to a ruler and a clock (issue #100, roadmap #108). Observations so far arrive as a CSV of model
quantities (FR-OBS-001): someone has already turned "the ruler said 7.5 cm at 12 s" into
"4.5 L at 12 s", by hand, and nothing records how. A worksheet (issue #99) needs to print the
raw table a person fills in, and an import needs to turn that table back into the quantity the
model holds, the same way every time, with an honest error on each reading.

## Decision

1. **A method is an entry in a catalogue** (`src/measure/methods.ts`), not a feature: an id
   and a version, the clock column and the raw reading columns with their default UCUM units,
   the constants it needs, and which of five transforms applies. The catalogue ships the five
   in the issue: ruler and clock, stopwatch, jug or bucket, ultrasonic level and flow meter.
2. **Transforms run in coherent SI units** and convert at the edges, so a ruler read in cm, a
   jug in mL or a rate wanted in L/min is a unit on a column, not another method. A unit of the
   wrong kind is refused by name (FR-TYP-002).
3. **Depth becomes volume through the tank's geometry**: a cross-section for a straight-sided
   tank, or a depth-to-volume table for an odd shape (linear between rising depths).
4. **Constants are grouped** as site (cross-section, mount height, full volume), sensor
   calibration (an ultrasonic sensor's offset and gain, a flow meter's constant) and reading
   uncertainty. Sensor calibration turns a raw reading into a quantity and is stored with the
   observations; model calibration (ADR 0026) fits the model to those quantities and is stored
   with the model's provenance. The two are never mixed.
5. **Every value carries a standard uncertainty** (GUM): a reading to the nearest mark of
   width w is uniform, u = w/√12; a ruler also takes its reading lag times the level's rate of
   change; a jug and a meter combine relative errors in quadrature. A stopwatch's error is in
   time, so it is kept as `timeSigma`. They are stored as `sigma` and `timeSigma` beside the
   values, so fits can weight by them; the calibration does not yet (it still divides by each
   series' spread, §12.1).
6. **An import records its method** on the series: id, version, every constant with its unit
   (defaults written out), the geometry and the units the readings were entered in. That is
   enough to redo the transform from the raw readings, and a later version of a method does not
   change what an old import meant. Values are written in the target's unit where it is the
   same kind, and times in the run's time unit.
7. One repeat may mix methods: each method's readings are a series of their own on the same
   target (a sensor checked against a ruler).

## Consequences

- Adding a method is a catalogue entry, unless it needs a new transform kind.
- The kernel never sees any of it: observations stay editor-only (`_observations`).
- Weighting fits by `sigma`, and propagating `timeSigma` through the run's slope, are follow-ups.
- Readings outside a depth table are refused rather than extrapolated.
