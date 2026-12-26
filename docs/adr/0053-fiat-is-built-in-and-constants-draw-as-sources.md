# ADR 0053 — Fiat money is built in, flows carry their store's money, constants draw as sources

**Status**: accepted. Amends ADR 0021 (money) and SPEC §5.2 (the Constant row).

## Context

Two things a person met while drawing a cash flow from one store to another:

1. **Money had to be declared.** A store typed as `aud` raised _"… carries "aud", which is not in
   the model's carriers: add it with a unit or currency"_, a flow between two AUD stores showed
   no currency, and a new fiat flow started as EUR, flagged until confirmed. Money in a known
   currency is not something a model should have to declare: ISO 4217 already says what `aud` is.
2. **A box with a k in it.** The kernel's `constant` node was drawn as a rounded box holding an
   italic _k_. It is not one of Odum's symbols, the palette does not offer it, and it reads as
   "the rate constant as a symbol of its own", which Energese does not have: k = 1/τ lives on each
   pathway (an outflow, or a pathway of an interaction). Constants still arrive from imported
   GSSK files, from **Convert** on a forced flow (its 1 per time unit) and from the household
   budget example ("Paid over one month"). The icon picker's first choice, _Its symbol's own
   (Constant)_, made it look like a symbol type too.

## Decision

1. **Every ISO 4217 code is a carrier** (`builtinCarrier`, `findCarrier` in
   `src/model/carriers.ts`). An undeclared `aud` or `AUD` on a symbol or flow is fiat AUD: no
   warning, unit checks and money marks treat it as declared, and the kernel is sent it in its
   `carriers` list (`carriersOf`), so nothing changes for a model that carries no money and older
   models keep their hash. A declared carrier with the same id wins. Other carriers (water, kW.h)
   are still declared.
2. **A flow with no carrier of its own carries its store's** (`flowCarrierId`): the origin's
   carrier, else the target's. A plain flow drawn out of an AUD store is drawn as money in AUD,
   reports in AUD and counts where currencies meet, with nothing to confirm. Unit checks already
   read such a flow this way (ADR 0022); a flow given a different carrier is still an error or
   needs a rate, as before. The kernel model is unchanged: the edge still has no `carrier`.
3. **A model may name its own currency**, `metadata._currency` (editor-only, not sent to the
   kernel, so the hash is unchanged), set under the model's settings. New fiat flows carry it
   with no "default, not yet confirmed" flag (the person chose it at model level), results are
   reported in it, and the exchange-rate form starts from it. With none set, ADR 0021's EUR
   default and its flag stand. A Fiat money type dropped between AUD stores still takes AUD and
   is still flagged until confirmed, as ADR 0021 and its tests say; dropping the flag there too
   would change sealed tests and is left for the maintainer.
4. **A constant is drawn as Odum's source**, a circle with its label, and named _Constant
   source_. It keeps its kernel type, so every file that has one loads, runs and hashes as before,
   and its inspector can still turn it into a Source. The `odum-constant` box is gone. The icon
   picker's first choice reads _Default picture (…)_.

## Consequences

- A cash flow between two stores of one currency is: set the stores' currency (or the model's),
  draw the flow. No carrier list, no warnings.
- The assistant may name a currency code where it was told to declare a carrier first.
- Convert still writes a constant of 1 per time unit, now drawn as a source. Hiding it, and the
  budget example's month, as kernel-only detail (the way storage capacities are) would change
  sealed tests (`tests/unit/flow-forcing.test.ts`), so it needs the `allow-test-change` label.
