# Verifying the kernel

GSSK is a general stock-and-flow kernel: the same equations run a physiology model, an economy, a
catchment or a circuit. Trusting a model built on it splits into two questions, and they need
different evidence.

1. **Verification: does the kernel solve the equations it says it solves?** This needs no
   real-world data. Pick problems whose answers are known without the kernel, run them, and
   compare. That is this folder and `tests/kernel/verification.test.ts` (NFR-VER-001).
2. **Validation: do those equations describe the real thing?** This needs measurements, and a
   prediction checked against data the model was not fitted to. That is the **Toilet cistern**
   example and its at-home worksheet, [cistern-worksheet.tex](cistern-worksheet.tex)
   (`pdflatex cistern-worksheet.tex`; plain LaTeX, so it moves into the studio's article editor
   when M11 lands).

A kernel that passes verification can still run a wrong model perfectly. A model that matches
data on a kernel that fails verification matches it by accident.

## What the suite checks

Every case runs on the pinned kernel (`vendor/gssk/`), so a kernel upgrade re-runs all of it.

| Case                  | Equation                     | The answer it is checked against                                       |
| --------------------- | ---------------------------- | ---------------------------------------------------------------------- |
| Linear drain          | V′ = −kV                     | V₀·e^(−kt)                                                             |
| Steady fill and drain | V′ = J − kV                  | J/k + (V₀ − J/k)·e^(−kt)                                               |
| RC circuit charging   | q′ = (E − q)/R − q/R₂        | its closed form (a `reversible` flow from the battery)                 |
| Logistic growth       | N′ = rN − (r/K)N²            | K / (1 + ((K − N₀)/N₀)·e^(−rt))                                        |
| Threshold pour        | V′ = −k while V > sill       | 10 − 2t to the sill, then stop (within one step)                       |
| Lotka–Volterra        | x′ = αx − βxy, y′ = δxy − γy | H = δx − γ ln x + βy − α ln y stays constant                           |
| Mass balance          | seven logics in one network  | stored = start + what came in, at every step, for all four methods     |
| Independent solver    | the same network             | SciPy DOP853 at 1e-13 ([reference-solution.py](reference-solution.py)) |

For each case it also checks the **order of accuracy**: halve the step and the error should fall
by 2× for Euler (first order), 16× for RK4 (fourth order) and 64× for `expm` on a linear system
(a Padé (3,3) exponential is sixth order). Getting the right answer at one step size can be luck;
the error falling at the right rate as the step shrinks cannot.

## The report

Every CI run also writes the results down (issue #102). Each check in the suite records a row as
it runs: what it verifies (NFR-VER-001, or the open kernel request K-15 or K-16 it pins), the
case, method and step, the quantity, the expected value and where that answer comes from, what
the kernel gave, the tolerance, and pass or fail. The `kernel report` job turns them into
`report.tex` and `report.pdf`, with a figure of the kernel's RK4 run against each closed form,
and `report.csv` for a capsule's `tables/`, and uploads them with the JSON as the
`kernel-verification-report` artifact. To make it locally:

```bash
VERIFY_REPORT=verification-report/report.json npx vitest run tests/kernel/verification.test.ts
node scripts/report.ts verification-report/report.json verification-report --pdf
```

## What it found

Today's kernel (5.3.0, pinned) passes for Euler and RK4 on every case, conserves mass to rounding
under every method, and matches the independent solver to 1e-8 with RK4 at dt = 0.01. Three gaps,
filed in SPEC §17 and pinned by tests that will fail when the kernel changes:

- **K-15** `expm` treats a `constant` inflow at first order. A tank filled at a steady rate is
  further off under `expm` than under Euler.
- **K-16** `auto` gets _less_ accurate as the step shrinks on nonlinear models, because it accepts
  the first-order `expm` result per step. New models default to `auto`; the examples use `rk4`.
- **K-17** No logic can raise a level to a power, so Torricelli's law for a tank draining
  through a hole (Q ∝ √h) can't be stated. The cistern drains linearly until it can.

Until K-15 and K-16 land, use **RK4** for results you will quote.

## How much does a model rely on calibration?

Even the simplest model has numbers nobody can read off a ruler: how freely water leaves through
a flush valve, how fast a fill valve closes as its float rises. So the cistern measures what it
can directly (the tank's size, the full level, how long the flush valve stays open) and fits only
the two rates it cannot. What earns trust is the next step: with those two values fixed, predict
a run the fit never saw (the half flush) and compare. A model that needs a fresh fit for every
run, or many fitted values for little data, is describing the data rather than the cistern.
