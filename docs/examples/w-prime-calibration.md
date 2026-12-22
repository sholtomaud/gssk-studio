# Worked example: W′ balance calibrated to a physio session (issue #46)

This example calibrates the [W′ balance block](../../blocks/physio/w-prime-balance/) to one
session from a physio export, gives each parameter a 95 % interval (#45), and predicts the next
session. `tests/kernel/physio-calibration.test.ts` runs every step on the pinned kernel, so the
numbers below are checked on every CI run.

**The data are synthetic.** `scripts/make-physio-example.ts` made them from a rider who does not
exist: critical power CP = 230 W and W′0 = 16 kJ, with 150 J of Gaussian noise from a fixed
seed. There are no real personal data in this repository (NFR-PRIV-002), and the model claims no
clinical validity: its sources studied healthy adults in laboratory cycling tests.

## 1. The export

[`critical-force-session.csv`](../../tests/fixtures/physio/critical-force-session.csv) has the
session every 10 s: four 60 s efforts at 380 W, each followed by 120 s at 120 W, then easy
spinning at 150 W, for 20 minutes.

```csv
t_s,power_W,w_prime_expended_J
0,380,45
10,380,1545
…
```

Its sidecar,
[`critical-force-session.provenance.json`](../../tests/fixtures/physio/critical-force-session.provenance.json),
says who made the export, when, that it is synthetic, and each column's unit.

## 2. Place the block and import the session

1. In a new model, set the run to 0–1200 s, dt 0.1, RK4, with time in seconds.
2. **Block** in the palette: choose `w-prime-balance.gssk-block.json`. It comes in as a packed
   group that remembers its measures: `power_W` drives the Power source, and
   `w_prime_expended_J` observes W′ expended.
3. **Import CSV** in the model's inspector: choose the CSV and its sidecar together.
   - `power_W` becomes the Power source's forcing: a step table of the 121 readings. It is
     marked as data from "physio (synthetic) · critical-force-session.csv", exported
     2026-12-20.
   - `w_prime_expended_J` becomes an observation series of W′ expended, in J. Its row says
     where it came from.

Nothing leaves the browser.

## 3. Calibrate

Calibrate two parameters: **value of Critical power**, and **rate k of recover**, which is
1/W′0. Both start at the block's typical values (250 W and 1/20 kJ).

| Parameter      | Start   | Fitted   | 95 % interval  | True (synthetic) |
| -------------- | ------- | -------- | -------------- | ---------------- |
| Critical power | 250 W   | 229.9 W  | 228.7–231.2 W  | 230 W            |
| W′0 = 1/k      | 20.0 kJ | 15.93 kJ | 15.59–16.27 kJ | 16.0 kJ          |
| RMSE, W′ exp.  | 765 J   | 164 J    |                | noise 150 J      |

Both intervals contain the true values. The residual RMSE is close to the 150 J of noise put in,
which is what a model that is right should leave.

The intervals assume independent errors. A real export sampled every 10 s is likely to have
autocorrelated errors, which would make these intervals too narrow (the calibration dialog lists
its assumptions).

## 4. Predict the next session

Next session's plan is three 90 s efforts at 360 W with 60 s at 100 W between them. Run the
calibrated model with that plan as the Power forcing:

- W′ expended reaches W′0 at **t ≈ 217 s**, part-way through the second effort. On this
  model's account, the rider cannot finish the plan as written.
- Here is a hypothesis a physio session can test: _the rider reaches task failure during the
  second effort, between 150 s and 240 s_. If they finish the third effort, the model, its
  calibration or the session's conditions are wrong, and the next calibration should include
  that session.

## What this does not do yet

- A real physio export, mapped by physio's own export of measures as GSSK observations
  (sholtomaud/physio#75). The sidecar format here (`source`, `exported_at`, `synthetic`,
  `columns`) is the least the studio reads, and should follow whatever physio writes.
- Real exports may not carry W′ expended at all. A critical-force test measures force over an
  all-out effort, and W′ is inferred from it. The block calibrates from whatever observed series
  its measures name.
- Per-level calibration of a body model with sub-systems (#33).
