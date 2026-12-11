# ADR 0024 — Forcing on a flow is deprecated: draw what drives it

**Status**: accepted (issue #74)

## Context

A flow could carry a `forcing` that drives its rate k over time (FR-FRC-001, ADR 0009). Two
examples used it: the Seasonal river's evaporation (a square wave, high half the year) and the
Household budget's renewals (a repeating table on a bill).

In energy systems language that hides the cause. Evaporation is seasonal because sunlight is;
a yearly bill is a seller billing once a year. A rate that changes over time is, in Odum's
terms, nearly always an input nobody drew: it should be a source, a switch with an on/off
pattern (ADR 0023), or a control into an interaction (ADR 0018). Drawn, the diagram explains
itself, gets energy accounting right (#35, #76), and can be calibrated to the data behind the
cause (#32, #50).

The pinned kernel still supports edge forcing, and saved models use it.

## Decision

- **The inspector no longer offers forcing on a flow.** A flow without one shows "To make this
  flow change over time, drive it from a source, a switch or an interaction." Sources, constants
  and switches keep their forcing.
- **A flow's forcing still loads and runs.** Checks (FR-VAL-001) warn on each forced flow
  (`flow-forcing`), and its inspector shows a deprecation note above the editor, which still
  edits or removes it.
- **Convert draws the cause** (`src/model/flow-forcing.ts`): a new forced source, "What drives
  {flow}", carries the waveform as its own forcing, and the flow reads it:
  - linear, J = k(t)·Q₀, becomes interaction, J = 1·Q₀·Q_driver;
  - interaction, J = k(t)·Q₀·ΠQc, gains the driver as one more control (up to the kernel's 8);
  - constant, J = k(t), becomes ratio, J = 1·Q_driver / Q_unit, over a shared constant of 1 per
    time unit (`per_time_unit`), so the origin is still drawn down by J.

  Each is the kernel's own formula with the same numbers, so the run is the same:
  `tests/kernel/flow-forcing.test.ts` holds every node at every sample equal, for each logic
  under each deterministic waveform. Jitter converts, but its draws come from a node's stream
  rather than an edge's, so a jittered run is not reproduced draw for draw. The forcing's
  provenance moves to the driver (NFR-HON-001). Other logics (limit, threshold, ratio,
  reversible, subtract) don't factor k out as a product of levels, and a process pathway takes
  its controls from its process, so those are left for a person to redraw, and Checks say why.

- **The examples draw their causes.** The Seasonal river has a Sun, a forced source half a year
  out of phase with the rain; evaporation is an interaction of the wetland's water with it, and
  the sunlight used in proportion goes to a heat sink. The Household budget's renewals are
  forced sources (the seller's bill, due once every 6, 12 or 36 months) paid over one month; its
  run is unchanged.
- **The SDK and the assistant don't produce it.** `forcing` on a flow in the Gssk builder and
  Energese is marked `@deprecated` (the code view strikes it through) and kept only so saved
  models generate and load. The assistant has no tool that sets it, and its reference now says
  to draw the cause.

## Consequences

- K-7 (auto disagreeing with its own check under forcing) still applies, to forced sources.
- The Seasonal river's evaporation is two interaction flows (water to the air, sunlight to the
  heat sink) rather than one process chevron: Energese has no construct for a process yet, and
  every example round-trips through generated code. Drawing it as one chevron waits on that.
- Flow forcing stays in the file format and the kernel JSON. Whether to drop it entirely is
  revisited if a case turns up with no physical cause worth drawing.
