# ADR 0027 — An input's shape is chosen by fitting each waveform and ranking by AIC

**Status**: accepted (issue #32, second part)

## Context

Issue #32 asks the data to suggest whether a bill is a step, a sawtooth or seasonal: for a forced
source, fit several candidate waveforms and compare them by fit and parsimony. ADR 0026 made
forcing parameters fittable by Levenberg–Marquardt, but LM alone cannot choose a shape, and it
cannot fit timing either: a step's onset, or a square wave's edges, only change the run when they
cross a time step, so a forward difference sees no gradient, and a periodic misfit has a local
minimum for every period and phase that lines some cycles up.

## Decision

- **Candidates**: step, sine, square, sawtooth and a table (linear between points, held at the
  ends). Impulse, ramp, exponential and jitter are left out: an impulse is one event, ramp and
  exponential are trends a step or table already approximates over a bill's span, and jitter is
  noise, not a shape. The table has about one point per four fitted observations (3 to 12), evenly
  over the observed span, so it is the flexible fallback that AIC charges for its freedom.
- **Levels by LM, timing by search.** For each shape, the levels (v0 and v1; mean and amplitude;
  table values) are fitted by `CalibrationSession`, so every trial is real kernel runs, scaled
  residuals and the hold-out exactly as in a calibration. Timing is searched: onsets on a grid of
  12 inside the observed span; periods from four observation gaps to the span, each the last plus
  P²/(2·span) so neighbours drift by at most half a cycle; 4 phases a period for the sine, 8 for
  square and sawtooth; duty starts at ½. A pattern search then refines the best grid point, a step
  either way per timing field, halving when nothing helps, and changing the period about the
  middle of the data so the cycles there stay put.
- **Ranking.** Gaussian AIC and BIC on the scaled SSE (ADR 0020), with p = levels fitted plus
  timing fields searched. All shapes are fitted on the same observations, so n is common. The
  dialog shows ΔAIC, ΔBIC and Akaike weights and says when AIC and BIC disagree. No likelihood
  ratio test: the shapes are not nested.
- **Use** puts the chosen forcing on the input, marked `by: "calibration"` (§5.7), as one undoable
  edit, the same path as applying a calibration.

## Consequences

- It is search, so it is slow next to one calibration: a few thousand kernel runs for a small
  model (about 5 s per input in the kernel tests, 25 s in the browser for the Reservoir example).
  It runs in the sim worker with progress and Cancel.
- Counting searched timing as parameters is the usual convention, but a searched parameter is not
  a smooth one, so ΔAIC between shapes is indicative; ΔAIC under 2 is reported as no real
  difference.
- The choice is only as good as the observations: with a few quarterly bills, BIC will often
  prefer the step or a flat-ish table, which is the honest answer.
- Next in #32: importing a downloaded ABS file, and a household-bills example calibrated end to
  end.
