# ADR 0032 — Emergy follows Odum's emergy algebra, with an oracle in the studio

**Status**: accepted (issue #76)

## Context

Emergy is not conserved, so it can't be checked by continuity the way energy and mass can. It is
defined by Odum's **emergy algebra** (H.T. Odum 1996, _Environmental Accounting_, ch. 6;
M.T. Brown and R.A. Herendeen 1996, _Ecological Economics_ 19, 219–235):

1. All the emergy into a process is assigned to its products; used energy to a heat sink carries
   none.
2. Co-products of one process each carry its full emergy.
3. A split of one flow into branches of the same kind divides its emergy in proportion to energy.
4. Emergy is never counted twice: not around a feedback loop, and where paths from one source
   meet again, split branches add and co-product branches count only the largest.

A plain matrix inversion, input–output style, double counts loops and mishandles co-products
(J.L. Hau and B.R. Bakshi 2004, _Ecological Modelling_ 178, 215–225). Track summing
(S.E. Tennenbaum 1988) follows every path from each source and applies the rules along it; it is
exact for the rules and exponential in loops. O. Le Corre and L. Truffet (2012, _Journal of
Environmental Informatics_, doi:10.3808/jei.201200222) gave the rules a graph formulation.

The pinned kernel (GSSK 5.3.0) has a quality accounting pass, enabled by `quality_input` on a
source or constant, with `output_mode` (`partition` or `replicate`) on nodes and edges. Run on a
corpus of worked examples, it agrees with the algebra only on flows out of sources (K-18).

## Decision

1. **The studio's reference is the algebra**, implemented as track summing in
   `src/model/emergy/algebra.ts`: per source, every path that visits no unit twice; paths combined
   where they part, summed across a split, the largest across co-products; sources added. It is
   an oracle and a check, not a replacement for the kernel's pass (NFR-KER-001), and it stops
   with a clear error past a step budget rather than hang on a loop-heavy network.
2. **The branch label is the modeller's statement.** Whether a branching is a split or
   co-products can't be inferred from the diagram. The model says so with the kernel's own
   `output_mode`, on the unit or on each flow. Once emergy is in use (any `quality_input`), an
   unlabelled branching is a warning (`emergy-branch`), and so is a source that feeds the model
   with no transformity (`emergy-source`).
3. **Energy hierarchy.** On a run's flows, a product whose transformity is below its main input's
   (the input with the most energy) is reported (`hierarchyProblems`); the interaction checks
   (#75) use the same function.
4. **Money is left out of the algebra.** A payment runs against the goods it buys; its emergy is
   the goods' emergy over an emergy-to-money ratio (#35, K-9 KX-16).
5. **The kernel's pass is cross-checked, not trusted.** `tests/kernel/emergy-algebra.test.ts`
   runs the corpus through both and pins every difference; they are filed as K-18
   (`docs/kernel/K-18-emergy-algebra.md`). Until the kernel adopts the algebra, emergy numbers the
   studio shows come from the oracle, with the kernel's figures labelled as its quality flow.

## Open questions (documented, not enforced)

- **Dynamic emergy**: storages filling and depreciating, time-varying flows. Rules exist (Odum
  1996 ch. 13) but there is no agreed algorithm. The oracle reads a run's flows at one time as
  steady.
- **Giannantoni's incipient differential calculus** (C. Giannantoni 2002, _The Maximum Em-Power
  Principle as the Basis for Thermodynamics of Quality_, SGE, Padova): a different foundation
  with few independent tests. The kernel's `incipient` method is a Padé `expm`, not this.
- **Maximum empower** as a selection principle is a hypothesis (Le Corre and Truffet,
  arXiv:1712.05798, arXiv:1802.05974). It is never used to accept or reject a model.
- **Baselines and tables**: transformities move with the global baseline edition, so each one
  needs its baseline and citation (#35).

## Consequences

- Emergy numbers are reproducible from the diagram, the run's flows and the branch labels, and
  each rule has a worked example in `tests/fixtures/emergy/corpus.ts`.
- The corpus values are worked by hand from the rules in the textbooks' shapes; they are not
  transcribed from published tables. Adding the published worked examples (Odum 1996; Brown and
  Herendeen 1996; Hau and Bakshi 2004) with their printed values is follow-up work.
- `quality_input` and `output_mode` are saved, loaded and sent to the kernel. The model hash
  changes only when they are set.
