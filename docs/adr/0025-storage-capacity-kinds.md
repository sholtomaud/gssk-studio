# ADR 0025 — A storage's capacity kind: hard cap, spill or unbounded

**Status**: accepted (issue #84)

## Context

A storage's `visual.capacity` was only the level its gauge and fill read against (FR-RES-003):
layout, not physics. The kernel let the stock rise past it, and a storage with no capacity
showed no level at all. That gave the wrong picture for the three kinds of store the studio
models: a rainwater tank refuses inflow once full, a dam spills its excess downstream, and a
bank account has no ceiling to draw against.

The pinned kernel (GSSK 5.3.0) has no ceiling on a storage (K-14). It does have `subtract`
logic, J = k·max(0, Q_origin − Q_control): a barbed pathway that carries nothing below the
control and k times the difference above it, integrated exactly where the difference is
positive.

## Decision

- **A kind per storage**, `_capacity_kind`: `hard`, `spill` or `unbounded`, set in the
  inspector's **When full**. Unset, the capacity stays a reference level, so existing files run
  as before. The underscore keeps an exported file loadable by `GSSK_Init` (K-14 noted in
  FR-IO-001).
- **A spill's overflow is a flow the person draws** and marks (`visual.overflow`), to a
  downstream store or a sink. `toKernelModel` sends it as `subtract` logic against a hidden
  constant `{id}__capacity` holding the capacity, with the flow's own k as the spill rate.
  Marking a flow sets k to 1/dt, which holds the level near the capacity on any method.
  Overflow is an ordinary outflow, so continuity and mass conservation are untouched (a kernel
  test checks the water balance).
- **A hard cap refuses what arrives once full.** `toKernelModel` adds a hidden flow
  `{id}__refuse`, `subtract` at k = 1/dt, to a hidden sink `{id}__refused`; the sink's level is
  the refused amount, carried in the run result as `refused` and shown in the storage's reading,
  so nothing is lost silently. The level passes the cap by at most about one step's inflow.
- **This is a kernel-gap rewrite** under AGENTS.md non-negotiable 1: done in `kernel-json.ts`,
  tested (`tests/kernel/capacity.test.ts`), and filed as K-14. Hidden ids follow the
  composite-member convention.
- **What the fill reads against** (`fillScale`): the capacity for a hard cap, a spill or a
  reference level; for an unbounded storage, the run's running maximum so far, labelled on the
  tank. A **goal** (`visual.goal`, display only, any storage) draws as a dashed line; an
  unbounded storage's fill then reads against the goal, or its peak once past it.
- Checks: a hard cap or a spill needs a positive capacity, and a spill an overflow (errors); an
  overflow from a storage that doesn't spill runs as drawn, and one with k·dt above 2.5
  overshoots (warnings).

## Consequences

- A hard cap's refused inflow has already left its origin: a storage upstream is not credited
  back, as a true throttle would do. Most upstream inputs are sources, where it makes no
  difference; a true throttle is part of the K-14 request.
- The hidden constant and flows show in "See what the kernel runs" but not in results.
- Emergy on overflow edges (#76) and billing (#79) are out of scope.
