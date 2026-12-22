# Physiological blocks (issue #44)

Built by `node blocks/physio/build.ts`, which writes each folder's block file. Each block draws a
published model's equations in Odum's symbols, and each test reproduces that model's closed form
on the pinned kernel (`tests/kernel/physio-blocks.test.ts`). All four reach **fitted**.

| Block                                                   | Model                                                   | Time | Calibrated by (columns)          |
| ------------------------------------------------------- | ------------------------------------------------------- | ---- | -------------------------------- |
| [W′ balance](w-prime-balance/)                          | Skiba's W′ balance, differential form (2012, 2015)      | s    | `power_W`, `w_prime_expended_J`  |
| [Heart-rate kinetics](heart-rate-kinetics/)             | First-order on- and off-kinetics to a work rate         | s    | `power_W`, `heart_rate_bpm`      |
| [Glucose–insulin minimal model](glucose-minimal-model/) | Bergman's minimal model (1979, 1981)                    | min  | `glucose_mg_dL`, `insulin_uU_mL` |
| [Core and shell heat balance](two-compartment/)         | Passive two-compartment heat balance (Stolwijk & Hardy) | min  | `core_heat_kJ`, `shell_heat_kJ`  |

## What to know before using one

- **No block claims clinical validity.** Each names the population its sources studied
  (`population`), and none was fitted to a person.
- **Parameter values are assumptions.** They are typical magnitudes of the kind the cited papers
  report, but they were not checked against the papers' tables when the blocks were written, so
  each is marked `by: "user"` with its reference in `cite`, never as cited data. Calibrate them to
  a person's own measurements (issue #46) before reading anything into a run.
- **Where the kernel differs from the paper, the block says so:**
  - W′ balance: the recovery term needs max(0, CP − P) as a level, which no kernel logic gives
    directly, so a storage tracks it with a 1 s time constant. Against the closed form this costs
    about 15 J RMS over a 9 kJ draw-down (0.2 %).
  - Minimal model: flows do not run backwards, so insulin action builds from max(0, I − Ib);
    insulin below basal does not make X negative, as it can in the paper.
  - Heat balance: states are heat contents (kJ from 0 °C), since the kernel's flows conserve what
    they move. A temperature is a content divided by its heat capacity (200 kJ/°C core,
    50 kJ/°C shell). No sweating, shivering or skin blood flow.
  - Heart rate: one time constant for on- and off-kinetics, and no slow component above the
    lactate threshold.
