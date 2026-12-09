# ADR 0019 — Parameter uncertainty and model comparison for calibrated models

**Status**: accepted (#45)

## Context

Calibration (FR-CAL-001, ADR 0008) reported each fitted rate with a linearised standard error and,
on purpose, no hypothesis test: FR-FIT-001's statistics (RMSE, NSE, KGE, r²) describe a fit and
are not tests, so no p-value was shown. To test hypotheses on models (sholtomaud/physio#74), not
only describe them, a calibration has to say how sure its rates are and which of two models the
data favour. Reporting a p-value changes that position, so it is recorded here.

## Decision

Add, in a pure module (`src/fit/inference.ts`, no third-party code, ADR 0001):

- **Parameter uncertainty** at the optimum: the covariance σ̂²(JᵀJ)⁻¹ with σ̂² = SSE/(n − p) and J
  the Jacobian recomputed at the optimum; standard errors, the correlation matrix, and t intervals
  with n − p degrees of freedom (the usual linearisation; Bates and Watts, _Nonlinear Regression
  Analysis and Its Applications_, 1988, ch. 2). Calibration fits ln k, so the interval for k is
  exp(ln k ± t·se): positive, and not symmetric.
- **Model comparison** on the same observations: AIC (Akaike 1974) and BIC (Schwarz 1978) from
  the maximised Gaussian log-likelihood, counting the error variance as a parameter.
- **A likelihood-ratio test** (Wilks 1938), Λ = n ln(SSE_reduced / SSE_full) against χ² with the
  difference in parameters, **only for a nesting the caller declares**. Whether one model is a
  special case of another is a fact about the models, not something to guess from parameter
  counts. In the calibration dialog the nesting is real and declared: the starting model is the
  calibrated one with the chosen rates fixed at their starting values.

What stays out:

- No p-value anywhere else, and none without a stated model and error structure.
- No profile likelihood yet (the issue's optional item): each profile point is a full calibration
  of the other rates, which needs its own progress and cancel. A follow-up.

Every number is shown with its assumptions (`ASSUMPTIONS` in `src/fit/calibrate.ts`): residuals
independent and Gaussian with one variance after per-series scaling; the model near-linear in the
log-rates at the optimum; observations not autocorrelated, which densely sampled series usually
are, making intervals too narrow. The assistant receives the same numbers and assumptions from
the `calibrate` tool and may explain them but never produce them (NFR-HON-002).

## Consequences

- `CalibrationResult` gains `interval` per rate, `uncertainty` (df, correlation, assumptions) and
  `comparison`. They are optional in the type so results built elsewhere stay valid; the session
  always fills them.
- FR-FIT-001's "no p-value" still holds for the fit statistics; §12.1 now names the one test.
- Tests: `tests/unit/inference.test.ts` checks t and χ² against printed tables and the linearised
  covariance against the closed-form OLS answer for a straight line;
  `tests/kernel/calibrate-uncertainty.test.ts` and `tests/e2e/calibrate-uncertainty.spec.ts`
  check the calibration and the dialog.
