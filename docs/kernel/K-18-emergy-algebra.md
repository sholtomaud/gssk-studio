# K-18 — Quality accounting by Odum's emergy algebra

Request to GSSK-Giannantoni from GSSK Studio (issue #76, ADR 0046). Non-blocking: the studio
computes emergy with its own oracle until this lands.

## What the pinned kernel does (5.3.0, `dist` 3043a57)

Measured by `tests/kernel/emergy-algebra.test.ts`, which runs each example of
`tests/fixtures/emergy/corpus.ts` with its flows held at fixed rates (`constant` logic, k = J):

- `GSSK_GetTransformationRatio` behaves as **a share of the origin's outflow**:
  Tr[to] = Σ Tr[from] · J / ΣJ_out(from), with Tr = `quality_input` at a source. It is
  dimensionless downstream, not sej/J.
- `GSSK_GetEdgeQualityFlow` is Tr[from] · J.
- With two sources into one unit, their transformities are **added** without weighting by flow:
  sun (1 sej/J, 1000 J) and rain (1000 sej/J, 10 J) give the unit Tr = 1001, and its 100 J
  product a quality flow of 100 100, where the algebra gives 11 000 sej.
- **Used energy carries quality.** A flow to a heat sink gets a share like any other output.
  The algebra gives it none (rule 1), so every product gets less than it should: in a chain
  sun → P → C with 900 of P's 1000 J to its heat sink, P → C carries 100 where the algebra
  gives 1000.
- **Node-level `replicate` is ignored** on a storage: co-products get partitioned shares.
  `output_mode: replicate` on each edge does work.
- **Feedback counts twice.** A loop is solved as a linear system (M · Tr = b), so emergy fed back
  to where it came from is added again: in the `feedback` example the unit's Tr is 1.05 and
  its outflows are inflated by 5 %.
- Flows **out of a source** agree with the algebra: `quality_input` · J.

| Example (corpus)   | Algebra, product flow | Kernel quality flow |
| ------------------ | --------------------- | ------------------- |
| chain, P → C       | 1000                  | 100                 |
| chain, C → T       | 1000                  | 1                   |
| split, A → B       | 600                   | 300                 |
| co-product, A → B  | 1000                  | 300                 |
| co-products rejoin | D gets 1000           | B → D 60, C → D 20  |
| feedback, B → A    | 1000                  | 10                  |
| two sources, A → B | 11 000                | 100 100             |

## Request

- **KQ-1** Compute emergy by the algebra: rule 1 (no emergy to a heat sink), rule 2 (each
  co-product carries the whole), rule 3 (splits by energy), rule 4 (no double counting in loops;
  rejoined co-products take the largest). Track summing or the graph formulation of Le Corre and
  Truffet (2012) are both exact; a linear solve is not.
- **KQ-2** Weight sources by flow: a unit's emergy is Σ transformity · J over its inputs, and its
  transformity is its emergy over its product's energy, in the source's units (sej/J).
- **KQ-3** Honour `output_mode` on every node type, not only on edges, or reject it where it does
  not apply.
- **KQ-4** Say in `gssk.h` which algebra the pass implements, and expose per-edge emergy and
  per-node transformity under those names.
- **KQ-5** Dynamic emergy (storages, depreciation) as a separate, documented option, once a
  method is chosen; never silently mixed with the steady rules.

## Acceptance

The corpus in `tests/fixtures/emergy/corpus.ts`, run as above, matches the studio's oracle on
every flow to 1e-6 relative. When it does, `KERNEL_TODAY` in the kernel test goes, the test
asserts agreement everywhere, and the studio can show the kernel's emergy directly.
