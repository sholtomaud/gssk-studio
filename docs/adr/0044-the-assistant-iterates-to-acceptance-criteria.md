# ADR 0044 — The assistant iterates a model to acceptance criteria, approved once

**Status**: accepted (phase 1 of issue #60)

## Context

The assistant (ADR 0016) makes a turn's edits as a proposal, and asks before every call to its
provider. Issue #60 asks for more: the person states a goal and its acceptance criteria, and the
assistant works on its own, in view, until they pass. It builds, checks, calibrates, simulates,
tests against the criteria, diagnoses, revises the structure, and repeats. It stops when the
criteria pass, a budget runs out, or it stops making progress. Asking before each of the dozens
of calls such a loop makes would make it unusable, but NFR-PRIV-003 still holds: nothing leaves
without the person's agreement. An LLM must still never produce a result (NFR-HON-002), and it
must not be able to set its own pass mark.

Acceptance criteria as part of the model (#58) and a pool of sim workers (#59) are not in yet.

## Decision

1. **One orchestrator** (`src/assistant/iterate.ts`). Each iteration is one turn of the
   assistant's single conversation, on a draft that carries over. There is no agent per
   symbol: symbols are coupled through their flows, and calibration is a joint problem, so
   per-symbol agents would mostly negotiate over shared state. Phase 1 runs serially. The
   parallelism that pays is in the numerics (#59), not the LLM.
2. **App code checks the criteria** after every iteration, on the kernel's own run
   (`nseFromRun`, in the model's units, as calibration compares them). The LLM reads a report
   that lists each criterion as pass or FAIL, with the figure it was judged on. Each structural
   edit must say which failing criterion it addresses. Fit figures come only from calibrate and
   the run (NFR-HON-001, NFR-HON-002).
3. **The criteria are out of the LLM's reach.** They live in the loop's goal, frozen when the
   person approves it, not in the model and not in any tool. No tool reads them back as
   editable or changes them (unit test on the tool set), and a call to an invented tool to
   change them is refused.
4. **Until #58, the criteria are a small fixed set** shared with the benchmark (#61,
   `src/assistant/bench.ts`):
   - the app's checks report no errors;
   - every storage loses to a heat sink;
   - every transaction is paid;
   - NSE ≥ x against an observation series.

   #58 replaces them, and adds hold-out validation, bounds, balance, behaviour, parsimony and
   identifiability.

5. **Loop-level consent.** The setup card shows the goal, the criteria, the budget, the
   provider's origin and the tools. One "Approve and start" covers the loop's calls to that
   origin, until the loop ends (`Gate.scope`). Each call is still logged in the session log. A
   call to any other origin is refused. Stop is always there and takes effect after the current
   iteration. The loop's edits stay a proposal, and Apply is still one undo step.
6. **Budgets and stopping rules**, set at approval:
   - at most N iterations;
   - no improvement in P iterations, where the score is criteria passed, with the fits' NSE
     breaking ties, against the model the loop started from;
   - an optional token limit;
   - an optional wall-time limit.

   The meter shows the iteration and the tokens so far. The end says how it stopped and which
   criteria still fail.

7. **Checkpoints.** Each iteration keeps its draft, its steps, its criteria results and its
   tokens. The person can show any checkpoint on the canvas, compare it with the one before
   (criterion by criterion, and its steps), and roll the proposal back to it. The edits stream
   onto the canvas as they happen (#57).

## Consequences

- Not in phase 1, and left to #58, #59, #47 and #32:
  - calibration that uses only a calibration period, with validation criteria on the hold-out;
  - added parameters required to improve AIC/BIC;
  - 2–4 candidate structures compared in parallel;
  - branching from a checkpoint, and subsystem agents.
- A loop that reaches its budget leaves its best effort as a proposal, which the person can
  apply, roll back or discard.
- The approval covers one origin and one run. A new loop asks again.
