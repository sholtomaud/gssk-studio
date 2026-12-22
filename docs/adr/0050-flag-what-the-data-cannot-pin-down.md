# ADR 0050 — Flag what the data cannot pin down, before and after a fit

**Status**: accepted (#63)

## Context

Calibration (FR-CAL-001, ADR 0008) reports linearised standard errors and a correlation matrix
(ADR 0020), and marks a value "not informed" when the observations barely move with it. That
misses the common failure: two values that act only together, such as a rate and the supply it
multiplies, of which the data see only the product. Least squares then returns one of
infinitely many equally good pairs, and its standard errors are either missing (JᵀJ singular) or
meaningless. The person, or the iterate loop (#60), needs to know before trusting the numbers.

## Decision

- **A screen from the scaled Jacobian** (`src/fit/identifiability.ts`, pure). Columns on the
  fitting scale (ln x or x/s), rows scaled by each series' spread, as the fit itself uses.
  Influence is the column norm relative to the largest. Collinearity comes from the eigenvectors
  of the column-normalised JᵀJ (Jacobi rotations, no dependency): a singular value under 10⁻³ of
  the largest is a direction the data do not see, and the parameters loading on it (|v| > 0.2)
  form a group. Two log-scale parameters with opposite loadings are reported as "only their
  product", with equal signs as "only their ratio".
- **Before a fit** at the starting values (one kernel run per value), from the dialog's **Check
  identifiability**; **after a fit** at the optimum, in every `CalibrationResult`, adding
  relative standard error > 50 %, a 95 % interval spanning more than ×10, and |r| > 0.95. These
  thresholds are conventions, stated in SPEC §12.1, not tests.
- **Profile likelihood** (`src/fit/profile.ts`), deferred in ADR 0020: the value fixed at 9
  points, the others refitted by the same LM on the kernel, deviance n ln(SSE/SSE_min) against
  χ²₁ 95 % (Venzon & Moolgavkar 1988; Raue et al. 2009). It says bounded, one-sided or flat.
  It runs in the sim worker on demand, one flagged value at a time.
- Advice is written by the app, never the assistant (NFR-HON-002); the `calibrate` tool returns
  the flags and advice so the assistant can relay them.

## Consequences

- Every calibration result now carries `identifiability`. It costs nothing extra: it reuses the
  Jacobian at the optimum computed for the uncertainty.
- Profiles cost a full refit per point. They should move to the worker pool (#59, ADR 0048) once
  that lands; until then a profile runs in the one sim worker.
- Not yet done: pre-selecting only identifiable values in the calibration wizard (#32), and an
  acceptance criterion on identifiability (#58).
- Tests: `tests/unit/identifiability.test.ts` (product, ratio and mixed pairs, an unseen value,
  after-fit flags); `tests/kernel/identifiability.test.ts` (the reservoir's runoff rate and
  catchment supply flagged before and after fitting; the release rate's profile bounded, the
  runoff rate's flat with the supply refitted); `tests/e2e/identifiability.spec.ts`.
