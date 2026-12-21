# ADR 0034 — An experiment keeps each repeat's readings and calibration apart

**Status**: accepted

## Context

Issue #101 (roadmap #108) asks for repeatable home and school experiments: a protocol (the
worksheet, issue #99) done more than once, each time with its own readings and its own
calibration, so that the spread of a fitted parameter across repeats is visible and can be cited
in a paper. M9's repeatability ladder (docs/architecture.md §6) names the steps: the same
household again is _repeatable_; another class with its own cistern is _replicable_.

The capsule (issue #95), where the issue places the experiment, has not landed yet.

## Decision

1. **The experiment lives in the model document for now**, as the editor-only key
   `_experiment` (the kernel ignores `_`-prefixed keys), with a `schema` number for migrations.
   `experimentFiles` already writes it in the capsule's layout: `experiment.json` (protocol,
   what to fit, each repeat's details and its series' metadata), `data/repeat-<n>.csv` (every
   reading in long form: series, target, unit, time, value, sigma) and
   `calibrations/repeat-<n>.json`; `experimentFromFiles` reads it back. When #95 lands, the
   capsule writes these files and the key moves out of the model.
2. **A repeat** records when (a date), an optional who, a pseudonymous **site** label ("Household
   A", "Class 7B"), an optional coarse **region**, equipment and notes, its observations (each
   with its measurement method, ADR 0033) and its calibration.
3. **Never an address** (NFR-PRIV-002). A region with a house number before a street name is
   refused when a repeat is added, and a repeat carrying one is left out on import, with a note.
4. **Every repeat fits the same parameters** (`fit.params`, by default the rates the Calibrate
   dialog pre-selects) with the same hold-out, each on its own readings only. A repeat's
   calibration is stored with the repeat, never applied to the model's values: the model stays
   the shared hypothesis, and the repeats are evidence about it.
5. **The spread table** gives each fitted parameter per repeat, its mean and its sample SD
   (n − 1), and each repeat's NSE. `spreadTableLatex` writes it as a `booktabs` table float
   labelled `tab:repeats`, inside latex-emulator's subset, so the paper template can `\ref` it.
6. **Ladder step** from the sites: one repeat is _single_, several at one site _repeatable_,
   several sites _replicable_. Reproduced (R5) needs another party's re-run of the capsule and
   is M9's.
7. **Migration.** Schema 1 is the first. A model with observations and no experiment starts one
   with its observations as repeat 1. An experiment written by a newer studio is left out with
   a note rather than guessed at (FR-IO-003).

## Consequences

- Calibrating repeats runs one calibration per repeat in the worker, one after another, and
  records them as one undoable edit.
- "Compare" puts a repeat's readings into Observations, so the Fit view and the Calibrate dialog
  work on one repeat exactly as they do today.
- Until #95, an experiment travels inside the `.gssk.json`, so repeats' readings make the file
  larger.
