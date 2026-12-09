# ADR 0019 — A flow not yet connected is diagram data

**Status**: accepted

## Context

Issue #29 asks for flow types in the palette: drop a water or money flow on the canvas, then drag
its ends onto symbols, instead of wiring a flow and then finding its carrier in two inspectors.
A flow dropped on empty canvas has no origin and no target, but a kernel edge must have both
(GSSK Schema v4), and the diagram is the model (ADR 0003): nothing may be sent to the kernel that
is not exactly what is drawn and connected.

Odum and Odum's EXTEND blocks have the same rule: an unconnected input connector carries
`code = −1, force = flow = transformity = 0` (_Modeling for All Scales_, 2000, Table A.1).

## Decision

1. A flow with an end off a symbol is a **loose flow**, kept in `_diagram.flows`, which the kernel
   ignores. It has the fields of an edge (id, logic, params, carrier, forcing, visual), an
   optional `origin` and `target`, and a point (`from`, `to`) for each end.
2. When both ends are on symbols, the loose flow is removed and an ordinary edge with the same id
   is added. Dragging an end of an edge off its symbol does the reverse, keeping every field, so a
   round trip gives back the same edge.
3. A loose flow is an error in the checks (FR-VAL-001), with the red light and badge of
   FR-VAL-002, so a model with one cannot run until it is connected or deleted.
4. Ids of loose flows share the model's id space, so a flow keeps its id when it is connected and
   observations or marks keyed to it still apply.
5. Two edges cannot come loose: a pathway of an interaction process (its chevron owns its ends,
   ADR 0018) and half of a transaction pair (its partner would name an edge the kernel does not
   have, K-10). The editor says why and leaves them as they are.

## Consequences

- The kernel model and its hash are unchanged by loose flows: placing, moving and deleting one is
  a diagram edit.
- Code that walks `edges` (runs, Energese, the assistant's tools, packing) needs no change.
  Renaming or deleting a symbol updates or frees a loose end on it.
- Carrier supertypes (issue #29's open question) are not decided here (SPEC §20).
