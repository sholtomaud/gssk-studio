# ADR 0037 — Acceptance criteria are part of the model, and only the person can make one count

**Status**: accepted

## Context

Issue #58: a model is calibrated, its fit is reported, and then nothing says whether it is good
enough. Modellers decide that against criteria they set before looking at the answer: a fit
statistic on the calibration period, a second on held-out data, physical bounds, mass balance,
a behaviour (it settles, it peaks in the wet season, it oscillates with a known period), how
many values were fitted, and whether those values are pinned down by the data. Written down
afterwards, the criteria drift towards whatever the model achieved.

The assistant can suggest criteria too. If its suggestions counted straight away, a model could
be "accepted" on thresholds nobody chose, which breaks the rule that the assistant's numbers
are its assumptions, not the person's (NFR-HON-002, ADR 0016).

## Decision

1. **Criteria live in the model** as `_acceptance` (`src/model/types.ts`), saved with it, undone
   like any edit, and never sent to the kernel. Each has an id, a name, an `active` flag, a
   provenance mark (`by`: user or assistant, with time, model and reason) and one of nine kinds:
   `fit`, `validation` (a fit statistic on observations from a hold-out time on), `bounds`,
   `balance`, `steady`, `peak`, `period`, `parsimony` and `identifiability`.
2. **Evaluation is pure** (`src/fit/acceptance.ts`). `evaluateAcceptance(model, run, calibration)`
   gives each criterion pass, fail or n/a, the figure tested, the margin, and where the figure
   comes from in words ("NSE of the run against Reservoir gauge, observations from t = 60,
   n = 5"). The statistics are those of the results panel (NSE, KGE, r², RMSE, MAE) plus PBIAS
   = 100 · Σ(obs − sim) / Σ obs and its absolute value (Moriasi et al. 2007). Balance checks
   storages only (`type === 'storage'`): a consumer also uses what it takes, so its level is not
   conserved. Parsimony counts the inputs marked as calibrated. Identifiability reads the last
   applied calibration's correlations and standard errors, and is n/a without one.
3. **Only the person makes a criterion count.** A criterion the assistant proposes (the
   `propose_acceptance` tool) is added inactive and marked as the assistant's; the file reader
   makes any assistant criterion inactive whatever the file says; the dialog's Use checkbox is
   disabled for it; only Approve (which re-marks it as the person's) turns it on. Suggested
   defaults from the data (NSE ≥ 0.5 and |PBIAS| ≤ 25 % per observed series, after Moriasi et al. 2007) are also added inactive, with the source named.
   These tools are the chat's only: the iterate loop (ADR 0044) is offered none of them, and a call
   to one there is refused, so a loop cannot see or change what judges it.
4. **The model is accepted** when at least one criterion is active and every active one passes.
   An n/a counts as not passing.
5. **Judged on a current run only.** The Acceptance dialog (from the fit view of Results)
   evaluates against the last run only while the model the kernel sees is unchanged, and
   re-evaluates after every edit and run while open. The assistant's `evaluate_acceptance` runs
   the draft itself, and its result lists inactive criteria apart so that it cannot report
   them as met.

## Consequences

- Criteria are stated before calibrating and stay visible beside the result, with the figure
  behind each verdict.
- Behavioural criteria are simple tests on the run (a range, a window, a period estimated from upward crossings of the mean over the run's second half); a criterion that needs more than that waits for a new kind.
- The assistant can help choose thresholds but cannot accept a model on its own thresholds.
