# ADR 0021 — Money is fiat or crypto, its currency chosen on the flow

**Status**: accepted; amended by [ADR 0053](0053-fiat-is-built-in-and-constants-draw-as-sources.md) (built-in currencies, a model currency)

## Context

Issue #72. The palette offered money as three fixed carriers (Australian dollar, US dollar,
crypto tokens). That list cannot cover every currency or coin, and it put a choice that belongs
on a flow into the palette. Models also need to compare and combine money in different
currencies, which needs exchange rates with provenance (NFR-HON-001).

## Decision

1. **Two money types in the palette**: Fiat money and Crypto. They are not carriers of the model:
   placing one, or dropping it on a flow, declares a carrier for a currency or coin, its code
   lower-cased as its id (`eur`, `btc`), reused by every flow in that currency or coin. Money
   carriers of the model are not listed as flow types of its own.
2. **Defaults: EUR and BTC**, chosen as neutral, widely used codes rather than the examples' AUD.
   A flow given a default carries `visual.money_default: true` until the person confirms it or
   chooses a currency or coin (even the same one). The mark is diagram data, so the kernel model
   and its hash are the same either way. The model always runs; the guess is never hidden. A
   default takes the currency or coin of a symbol it connects that holds money of its kind, so
   it does not make a unit error (ADR 0022) where the model's money is already in AUD.
3. **Shown, not only coloured**: the canvas draws the code (or €, ₿ …) on every money flow; a
   default or missing currency adds a “?”, the warning colour and the reason in the tooltip and in
   Checks (FR-VAL-001, NFR-A11Y-001).
4. **Crypto by ticker, DTI where given**: a coin carrier stores its ticker in `_coin` and its
   ISO 24165 DTI in `_dti` when the person adds it under Carriers. The registry is not shipped
   (ADR 0015), so the studio offers common tickers without DTIs and flags a ticker that is neither
   known nor has a DTI as unverified, instead of shipping identifiers it cannot check.
5. **Exchange rates are a model-level table**, `_rates`: pair, rate, as-of date, source, and how
   it came in (typed, CSV, or a data source later, #50 and #55). A rate may be a series over model
   time, linear between points and held at the ends, so a run can follow a historical or scenario
   path. Rates are editor data: they never reach the kernel and do not change a run or its hash.
6. **Rates are used for reporting and checks**: results can be shown in one currency, converted
   along the shortest chain of rates, saying which rates were used; a symbol where two currencies
   meet with no rate connecting them is a warning, never a silent sum.
7. **Old models migrate on load**: `aud` and `usd` are already fiat; a crypto-tokens carrier
   (`{token}`, monetary) becomes crypto with no coin chosen (`_money: 'crypto'`), so its flows show
   the warning and the import notes list the change.

## Consequences

- Energese and the SDK carry `coin` and `money` on a carrier; the unconfirmed mark is not part of
  generated code (code is the person's own choice).
- Converted series hide their baseline, ensemble band and observations, which are in the
  series' own currency. The CSV download stays in each series' own units.
- When the kernel has priced counter-flows (K-9), conversion inside a run is a kernel question,
  decided then. Open: a locale-based default, and spot versus averaged rates (SPEC §20).
