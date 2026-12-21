# ADR 0032 — A billed transaction compiles to an amount owed, a bill and a payment

**Status**: accepted (issue #79)

## Context

A household buys water continuously but pays its retailer each quarter, for what the meter read,
at the retailer's tariff. A transaction's money counter-flow (FR-TRX-001) moves money at the same
moment the goods move, `constant` k per unit time, and K-9's planned price logic does the same.
Neither describes a bill: what is owed builds up while water flows, and the bank account is drawn
down only on billing dates, by the amount due.

Settling "exactly the balance, at an instant" is a discrete event. The pinned kernel (GSSK 5.3.0)
has none. It does have forced rates (a `table` forcing with step interpolation drives an edge's k)
and `ratio` logic with a `numerator_node`, F = k·Q_numerator / Q_control, drawn from the origin: a
flow out of the bank whose size is read from another storage.

## Decision

- **Billing is a property of the transaction**, `visual.transaction.billing`: a period, the first
  bill's time and payment terms, in model time, and an optional tariff that overrides the seller's.
  Unset: pay as you go, exactly as before (a pay-as-you-go model's kernel JSON and hash are
  unchanged).
- **A tariff is a model-level object**, `_tariffs`, like carriers: usage price blocks (cumulative
  per billing period), a fixed charge per `fixed_per` (a UCUM time code, per day by default), a
  currency, dated price changes, a source, and an `example` flag for synthetic prices. It names its
  **seller**, a symbol or a group. Boundaries stay drawing-only (§5.3): the tariff lives in the
  model. A billed transaction **inherits** the tariff of the symbol it pays, else of the symbol it
  buys from, else of a group around either, innermost first; the inspector says from where, and
  an override says so.
- **What a billed transaction compiles to**, in `toKernelModel` only (the canvas shows a small bill
  on the diamond; the code view shows the rest), for money flow `M`:
  - `M__owed`, a storage (the buyer's accounts payable), filled by `M__accrue` at usage × price.
    The usage price is a hidden source `M__price` (stepped by dated changes); the accrual repeats
    the goods flow's own formula times that level: `linear` from the price at the goods flow's k
    for a constant flow, `interaction` against the goods flow's origin for a linear one, and a
    hidden forced constant `M__usage` when the goods flow is forced. The fixed charge is a
    `constant` flow `M__fixed` at the charge converted to model time.
  - On each billing date, `M__bill` moves the amount owed into `M__due`, the bill.
  - On each payment date (bill + terms), `M` itself runs from payer to seller as `ratio` logic,
    k·Q_due / 1, while `M__settle` clears `M__due` into the sink `M__settled` at the same rate. The
    bank falls by exactly what the bill clears, so money is conserved.
- **Ship the approximation now, and ask the kernel for the event.** Each transfer is a forced rate
  of K = 1/dt over a window of 10 steps: ending on the billing date for a bill (so a bill holds
  the period's usage, give or take one step's), starting on the payment date for a payment (which
  leaves e^−10 of the bill unpaid). The kernel test holds each payment to within 0.5 % of the
  period's usage × tariff + fixed charge. A step too coarse for the period (10·dt ≥ period) is an
  error. Kernel request **K-18**: a scheduled transfer of a storage's balance, and block pricing.
- **Block prices are the app's**, not the run's: the kernel cannot price a flow by how much has
  flowed this period, so a tiered tariff accrues at its first block's price in the run, with a
  warning, while bill reports (issue #80) price each period's usage block by block.
- **Usage the kernel can price**: constant or linear goods flows. Other logics need the rate of a
  flow as a control (K-5) and are an error when billed.
- **Cash, not accrual, for the seller**: the seller's money storage receives the payment when it is
  paid. Revenue accrued but not yet paid is the buyer's `M__owed` and `M__due`, charted in the
  results as "owed" and "bill due". Late payment, concessions and payment plans are out of scope.

## Consequences

- A household model can pay quarterly bills: its bank account steps down once per period and the
  amount owed fills between bills, in the results and in playback.
- The money flow's own k is not used while billed; it comes back when the transaction is set to pay
  as you go.
- Energese can state it: `new ener.Tariff(m, …)` and `billing` on `ener.Transaction`, and a model's
  `timeUnit`, so a billed model round-trips through code.
- When the kernel has K-18, `compileBilling` sends the event and the hidden windows go.
