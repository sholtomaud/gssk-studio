# ADR 0052 — Forecast bands from the fit's uncertainty, each draw a kernel run

**Status**: accepted (#64)

## Context

A calibrated model run past its data gives one line, which reads as more certain than it is.
FR-ENS-001's ensembles perturb every rate by a uniform ±p the person picks, which says nothing
about what the data support. #45 (ADR 0020) gives the fitted values' linearised covariance, and
a fit's residuals give the observation noise. Bayesian posteriors (#66) will be a better source
of parameter draws when they land.

## Decision

- `src/fit/forecast.ts`: draw S parameter sets from N(φ̂, Σ) with φ = ln x on log-scale values
  (so rates stay positive) and φ = x otherwise; Σ from the delta-method standard errors and the
  correlation of θ (φ and θ differ by a constant factor per parameter). Cholesky with a tiny ridge
  for a covariance singular to rounding; each draw clamped to its bounds. Normals by Box–Muller
  from the seeded SplitMix64 stream (`src/sim/seeds.ts`, as in ADR 0048).
- Every set is a full kernel run to the horizon (the model's t_end moved). The bands are
  pointwise type-7 quantiles on a 301-point grid: a **parameter** band, and a **prediction**
  band adding N(0, σ̂²) per point with σ̂ = RMSE·√(N/(N − p)) per series.
- The result and its manifest name the method, samples, sets that ran, seed, kernel, model hash,
  what is included (parameters, observation noise) and what is not (future inputs beyond the
  model's own forcings; structural error).
- Back-test coverage on held-out observations, reported in the caption and to the assistant.
- Input scenarios (resampled rainfall, a price path) are not sampled yet: the band says so.

## Consequences

- A forecast costs S kernel runs (200 by default; a few seconds for the reservoir). It runs in
  the one sim worker for now; on the pool (#59) it is embarrassingly parallel.
- Linearised draws are only as good as the linearisation: far from linear or poorly identified
  fits (#63) give misleading bands. Posterior draws (#66) replace them where that matters.
- Prediction noise is drawn independently per grid point, so the prediction band is ragged at
  small S; the median and the parameter band are smooth.
- Tests: `tests/unit/forecast.test.ts` (Cholesky, normals, quantiles, the φ distribution and its
  sample covariance, coverage), `tests/unit/forecast-chart.test.ts`,
  `tests/unit/assistant-forecast.test.ts`, `tests/kernel/forecast.test.ts` (coverage of the 90 %
  band on held-out synthetic data, ordering, determinism, a later horizon) and
  `tests/e2e/forecast.spec.ts` (bands, cut-off, held-out points, sources).
