# Spike report: learning a missing model term from data (issue #70)

**Date**: 2026-12-21 · **Code**: `src/research/learned-term/` (not imported by the app) ·
**Tests**: `tests/unit/learned-term.test.ts`, `tests/kernel/learned-term.test.ts` ·
**Report script**: `node scripts/spike-learned-term.ts` · **Decision**: ADR 0038

## Set-up

- **Truth.** The reservoir example without the town: catchment inflow 10 × 0.8 = 8 per day into
  the reservoir (starting at 10), a release of 0.05·S, and **evaporation 0.0005·S²**, drawn as an
  interaction of the reservoir with itself. Run on the GSSK kernel.
- **Data.** 51 readings, t = 0, 2, …, 100, with seeded Gaussian noise σ = 0.5. All synthetic
  (NFR-PRIV-002).
- **Drawn model.** The same model without evaporation.
- **Method.**
  1. Calibrate the drawn model's release on the kernel. This is the baseline.
  2. Add a learned outflow g(S), a 1-4-1 MLP with tanh hidden units and a softplus output, so
     g ≥ 0, with 13 weights. Fit its weights and the release rate together with the studio's
     Levenberg–Marquardt, integrating dS/dt = 8 − k·S − g(S) with RK4 in TypeScript. Keep the
     best of 3 seeded starts.
  3. Run SINDy (sequentially thresholded least squares, threshold 0.1) on the whole outflow
     k·S + g(S) over the library {1, S, S², S³}, sampled along the fitted trajectory.
  4. Turn the S² term into an ordinary interaction flow, then recalibrate release and the new
     flow on the kernel. The final model contains no network.
- **Check.** The TypeScript RK4 matches the kernel to within 1e-6 at every reading, with and
  without evaporation.

## Results (Node 22, one thread of this 4-core container)

| noise seed | drawn-model RMSE | learned RMSE | SINDy proposes                  | recalibrated release [95 %] | recalibrated evaporation [95 %] | final RMSE |
| ---------- | ---------------- | ------------ | ------------------------------- | --------------------------- | ------------------------------- | ---------- |
| 70         | 2.47             | 0.51         | 0.047·S + 5.4e-4·S²             | 0.0468 [0.0437, 0.0502]     | 5.39e-4 [5.01e-4, 5.79e-4]      | 0.52       |
| 71         | 2.14             | 0.37         | 0.049·S + 6.1e-4·S² − 1.2e-6·S³ | 0.0540 [0.0517, 0.0564]     | 4.53e-4 [4.26e-4, 4.82e-4]      | 0.39       |
| 72         | 2.31             | 0.47         | 0.045·S + 6.7e-4·S² − 1.4e-6·S³ | 0.0508 [0.0479, 0.0539]     | 4.88e-4 [4.53e-4, 5.25e-4]      | 0.49       |
| 73         | 2.29             | 0.48         | 0.041·S + 8.5e-4·S² − 2.9e-6·S³ | 0.0513 [0.0482, 0.0545]     | 4.85e-4 [4.49e-4, 5.25e-4]      | 0.52       |
| 74         | 2.41             | 0.46         | 0.062·S + 8.8e-5·S² + 3.2e-6·S³ | 0.0483 [0.0451, 0.0518]     | 5.19e-4 [4.80e-4, 5.60e-4]      | 0.53       |

The truth is release 0.05 and evaporation 5e-4. The noise floor is σ = 0.5.

**Control** (the drawn model is already complete, with no evaporation):

- Seeds 71 and 72: SINDy proposes only 0.050·S, so no new flow.
- Seed 70: SINDy proposes a small S² term (7e-5). Kernel recalibration sends it to 3.7e-7, with
  a 95 % interval from 3e-12 to 0.05. That is uninformed, and the identifiability screen
  (ADR 0034) flags exactly this.

**Timing**:

- Calibrating the drawn model on the kernel: 25–60 ms.
- Training the learned term: 3.0–6.3 s for 3 starts, about 2 s each. Most of that time goes to
  forward-difference Jacobians: 14 parameters × 200 iterations × one RK4 pass of 1000 steps.
- SINDy: 1–3 ms.
- Kernel recalibration: 60–120 ms.

**Bundle cost**:

- Nothing today: the research code is not imported by the app.
- Shipping it would add about 250 lines of TypeScript, roughly 2–3 kB gzip in a lazy chunk,
  with no dependency.
- TensorFlow.js was not needed. At 13 weights, the studio's own LM is enough.

## What we learned

1. **The method finds the missing pathway.** In 5 of 5 noise draws, the learned term brings the
   fit from RMSE ≈ 2.3 down to the noise floor. After kernel recalibration, the named S² flow
   recovers evaporation within ±10 % and release within ±8 %.
2. **One start is not enough.** At 4 hidden units, 1 seed in 3 stalls at the best straight-line
   outflow: saturated units give LM no gradient. Starting the output bias in softplus's linear
   range and keeping the best of 3 starts fixed it in every case tried.
3. **The learned term is only trustworthy where the data are.** The reservoir rises quickly
   through low levels, so g(S) is poorly constrained there. SINDy on a uniform grid over the
   observed range picked up a spurious constant, about 1 per day. Sampling along the fitted
   trajectory fixed it. The release rate and the network also trade off (the drawn k drifts
   from 0.04 to 0.05 between starts), which is why SINDy works on their sum.
4. **SINDy over-proposes, and the kernel filters.** It found a small S³ term in 4 of 5 draws, and
   an S² term in 1 of 3 draws of the complete model. Recalibrating only kernel-expressible terms
   on the kernel, then screening identifiability, removes them. This step is essential.
5. **Linearised intervals under-cover here.** The truth fell inside the evaporation rate's
   95 % interval in 3 of 5 draws (in 70 and 71 it falls just outside). Release and evaporation
   are strongly anti-correlated. The Bayesian workflow (#66) or the profile likelihood (#63)
   would give honest intervals for a proposed term.
6. **The training integrator matched the kernel exactly** for linear and interaction flows. A
   limit flow, composites and forcing would each need the same check, and that check is the
   price of training outside the kernel (ADR 0038 §3).

## Recommendation

**Build it narrowly, later. Do not build a general learned-flow symbol.**

- The value is a **"Look for a missing flow"** step, offered when a calibrated fit's residuals are
  structured. It would run in the sim worker pool (#59) on one storage at a time, with a library
  of kernel flow kinds (linear, interaction, limit). Each proposal would be an ordinary flow
  marked as from structure search, recalibrated on the kernel, and judged by identifiability
  and the acceptance criteria. It would never save a network (ADR 0038).
- Prerequisites:
  - the surrogate integrator extended to limit flows, with its per-use kernel check;
  - a residual-structure test that decides when to offer the step;
  - multi-storage search: one learned term per candidate storage, with the best proposal by
    AIC.
- Not recommended:
  - a TensorFlow.js dependency;
  - PINNs;
  - training a network over the whole model, since the TS surrogate would become a second
    kernel.
- A gradient or adjoint API in GSSK would remove the surrogate altogether (K-6, `GSSK_CalibrateGradient`, is still unreliable, ADR 0008) and
  is the better long-term route.
