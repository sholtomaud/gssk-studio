# ADR 0026 — Calibration fits any input by its provenance key, on a log or linear scale, with bounds and a hold-out

**Status**: accepted (issue #32, first part)

## Context

Calibration fitted flow rates only (FR-CAL-001, ADR 0008): least squares over θ = ln k, by
Levenberg–Marquardt on real kernel runs. A structurally right model with made-up numbers also has
wrong starting levels, wrong supplies, and forcing functions whose amplitude, phase or table
points are guesses. Issue #32 asks to fit those too, with bounds, and to report a hold-out
validation apart from the fit.

## Decision

- **A fitted value is named by its provenance key** (§5.7), extended with a field path for
  forcings and tables: `edge:{id}:params.k`, `node:{id}:value`, `node:{id}:capacity`,
  `…:params.threshold`, `…:forcing.{field}`, `…:forcing.values.{i}`. `src/fit/parameters.ts`
  lists what a model offers (`candidateParams`), reads and writes each, and gives it a scale and
  default bounds. A plain edge id still means that flow's rate, so existing callers (the
  assistant's tool, tests) are unchanged.
- **Scale.** A value that must stay positive (a rate, a period, a capacity, a positive supply)
  is fitted as θ = ln x, as rates always were. Anything else is fitted as θ = x / s, s its
  starting size (or 1), so LM's steps are relative. Bounds **clamp** the value before each run
  rather than reparameterising it: simple, and a value that ends on a bound is flagged, which says
  more than a logit that never quite gets there.
- **Uncertainty** is reported on the value's own scale by the delta method (|dx/dθ|·se_θ); the
  intervals map θ's interval back. The correlation stays on θ. The comparison with the starting
  model keeps its declared nesting.
- **Hold-out.** `holdoutFrom`: observations at or after it are not in the residuals; the result
  reports fit statistics on them separately, before and after.
- **Provenance.** The calibrated model marks each value the fit changed `by: "calibration"`; a
  forcing is marked as a whole, since provenance names the forcing, not its fields.

## Consequences

- Identifiability matters more: fitting a starting level and a rate that trade off can leave one
  uninformed or the pair highly correlated. The dialog shows "not informed" and the correlation
  (#45); spotting such parameters properly is #63.
- Choosing a forcing's waveform by comparing fits (AIC/BIC), importing public data files, and a
  worked household example are the next parts of #32.
