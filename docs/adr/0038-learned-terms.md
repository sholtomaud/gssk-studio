# ADR 0038 — A learned term is scaffolding: it is named and replaced by ordinary flows before it can join the model

**Status**: accepted (research; nothing ships yet)

## Context

Issue #70 asks whether the studio can learn, from data, a part of a model nobody knows how to
write down, without breaking ADR 0003: the saved file is a GSSK model and every symbol is a
native kernel type. The candidate method is a hybrid model, or universal differential equation
(Rackauckas et al. 2020). The drawn structure is kept, a small neural network stands in for one
unknown term, and sparse regression (SINDy, Brunton et al. 2016) turns the network back into a
few readable terms.

Two facts constrain it:

- The GSSK kernel is not differentiable and cannot hold a network. Training needs another
  integrator for the same equations.
- A second implementation of the kernel's semantics is exactly what ADR 0003 and the kernel pin
  exist to avoid. Two implementations drift apart, and then what was trained is not what runs.

The spike (`docs/research/0070-learned-terms.md`, `src/research/learned-term/`,
`tests/kernel/learned-term.test.ts`) recovered a missing evaporation term (∝ S²) from 51 noisy
readings of a reservoir, with no dependency and no change to the app bundle.

## Decision

1. **A network is never part of a saved model.** There is no "learned flow" symbol in a
   `.gssk.json`. A learned term exists only during a structure search, in a worker, and is shown
   as a proposal, never as a model the person runs or saves.
2. **What reaches the model is ordinary flows.** SINDy's library holds only terms the kernel can
   draw: a linear flow k·S, an interaction k·S·X (S·S for a quadratic loss), and later a limit.
   Each proposed term becomes an ordinary edge, recalibrated on the kernel with the existing
   calibration. It is marked `by: "calibration"` with the reason "proposed by structure search".
   The identifiability screen (ADR 0034) and acceptance criteria (ADR 0037) then judge it like
   any other fitted value. A term the recalibration cannot inform is dropped, not kept.
3. **The training integrator is a surrogate, checked on every use.** The TypeScript RK4 used for
   training covers only the flow kinds in the library. Before a search trusts it, it is compared
   with a kernel run of the same model without the learned term, and the search refuses when they
   differ by more than a tight tolerance. It is never used to report results: every number
   shown comes from the kernel. This is the one sanctioned second integrator, and its scope is
   the library, not the kernel.
4. **Nothing is built into the app yet.** The spike shows the method works on one storage with a
   known library. A product feature waits for an issue that names the flow kinds to support
   and the UI (most likely a "Look for a missing flow" step offered when the fit's residuals
   are structured). It reuses the code in `src/research/learned-term/`, moved out of
   `research/`.
5. **No ML dependency.** A network of a few dozen weights trains with the studio's own
   Levenberg–Marquardt (ADR 0008) in seconds. TensorFlow.js or similar would add megabytes for
   no gain at this size, and would need its own ADR (ADR 0001).

## Consequences

- ADR 0003 stands unchanged: what is drawn is what runs, and what is saved loads in `GSSK_Init`.
- Structure search can only propose terms its library can express. A term outside the library
  shows up as a learned fit that SINDy cannot name, which is reported in words instead of being
  forced into the nearest term.
- SINDy alone over-proposes (a small S³ term in 4 of 5 noise draws; an S² term in 1 of 3 draws
  of a complete model). Kernel recalibration plus the identifiability screen is the filter, and
  it is required, not optional.
- PINNs are out of scope: the kernel already solves the equations, so a network that replaces
  the solver would be slower and less exact.
