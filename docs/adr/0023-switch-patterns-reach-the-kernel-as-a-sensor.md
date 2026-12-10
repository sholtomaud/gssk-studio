# ADR 0023 — A switch's on/off pattern is its forcing, sent to the kernel as a sensor

**Status**: accepted (issue #71)

## Context

A switch passes flow while its sensor's level is above its threshold (GSSK `compute_switch_node`,
`src/model/switch.ts`). Many real switches follow a pattern in time instead: a light through the
day, a compressor's duty cycle, a smelter's schedule, a household's water use. The studio needs
a way to say that, with examples that run.

The kernel has one vocabulary for time patterns, `forcing` (ADR 0009). Probing the pinned 5.3.0
build: a `forcing` on a `switch` is accepted by `GSSK_Init` and drives the switch's held value,
but the switch does not gate by it; with the forcing at 0 it still passes k·Q of what it draws
from. Nothing in the schema says so.

## Decision

- **The pattern is the switch's `forcing`**, the kernel's own block, read as a sensor is read:
  on while its level is strictly above **0.5**. One vocabulary, no studio format; a file stays
  loadable by `GSSK_Init`, and a kernel that gates by a switch's forcing (K-12) needs no change
  to the model.
- **It reaches the kernel as a sensor.** `toKernelModel` sends a switch with a pattern and a
  flow in as: the switch without its forcing and with threshold 0.5; a hidden constant
  `{id}__pattern` carrying the forcing; and a hidden linear flow `{id}__pattern_in` from it into
  the switch, placed right after the switch's first flow in so the kernel reads it as the
  sensor. Hidden ids follow the composite-member convention (`{id[:29]}__…`). Results list only
  the studio's own symbols and flows, so neither shows. This is a kernel-gap rewrite under
  AGENTS.md non-negotiable 1: tested (`tests/unit/pattern.test.ts`,
  `tests/kernel/switch-pattern.test.ts`, which also pins K-12 as open) and filed in SPEC §17.
- **The app reads the pattern at the playback time** (`switchState(…, t)`, with `t` now on the
  playback event), by the kernel's formulas (`evaluateForcing`, held to the kernel by
  `tests/kernel/forcing.test.ts`). A kernel test checks the downstream flow is non-zero exactly
  when the app shows the switch on, away from switching times where a step's stages straddle
  the change.
- **A pattern replaces the sensor.** A patterned switch with a second flow in is an error in
  Checks rather than a silent choice between the two.
- **On/off only.** A "partly on" 0–1 level is not a switch feature: the kernel's switch is
  all-or-nothing, and faking level·k·Q would rewrite what was drawn. A partly-on supply is a
  forced source feeding the flow; a level mode is part of the K-12 request.
- **Examples are synthetic and cited.** Four example patterns (light over a day, fridge duty
  cycle, smelter with demand response, household water over a week) use round illustrative
  numbers, each naming the published profile whose shape it follows (NFR-HON-001,
  NFR-PRIV-002). Two example models use them.

## Consequences

- A switch can be driven by time with no kernel change, and the studio opens with examples that
  move.
- "See what the kernel runs" shows the hidden constant and flow, so the rewrite is visible.
- An exported file run by `GSSK_Init` directly ignores the pattern until K-12 lands (SPEC
  FR-IO-001 notes it).
- Calibrating a pattern's period, duty and phase waits on #32; binding a pattern to a data
  series waits on #52.
