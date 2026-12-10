# ADR 0021 — Unit and dimension errors block fitting, not running

**Status**: accepted (#62)

## Context

Carriers have UCUM units (ADR 0015, FR-TYP-001), but nothing checked that they add up: a flow of
water could run into a store of electricity, an observation in litres could be compared with a
store in megalitres, and a flow in kilowatts could fill a store in kilowatt-hours with the model
in days. Calibration then "fixes" the mismatch by pushing a rate to an absurd value, and the fit
looks good. A unit error has to be caught before any fit.

The kernel has no time unit and moves each flow's number unchanged from origin to target, so it
cannot convert units across a flow (SPEC §17, K-11).

## Decision

- **Dimensions in the studio** (`src/model/units.ts`, no third-party code, ADR 0001): a UCUM
  subset parser (prefixed atoms, integer exponents, `.` and `/`, whole-number factors, `10*n`,
  annotations). Each annotation and each currency is a base dimension of its own, so
  `{subscription}` never matches `{person}` and AUD never matches USD without a price.
  Parentheses and special units (°C, pH) are refused by name and left unchecked, with a warning.
- **A model time unit**, `metadata._time_unit` (a UCUM time code). It is not sent to the kernel,
  so the model hash is unchanged.
- **Checks** (`src/model/unit-checks.ts`, FR-TYP-002): a flow's carrier against each end's unless
  that end transforms or prices it; flows summed into a storage with no carrier; rate carriers
  against the time unit; an observation's unit against its target's.
- **A new kind of error**: `Issue.blocks = 'fit'`. Such errors glow and are listed like any
  other, and `hasErrors` (which gates a run) ignores them, so exploring stays possible.
  `fitErrors` includes them, and calibration (dialog, assistant tool, and `CalibrationSession`
  itself, before any kernel run) refuses a model that has any. The iterate loop (#60) and
  acceptance (#58) are to use the same gate.
- **Conversion only where the studio does the arithmetic.** Observations in a compatible unit are
  scaled into their target's unit for the fit and for calibration, with an info item saying so.
  Across a flow, units that differ only by scale are an **error**, not a silent conversion,
  because the kernel would not convert them. This narrows #62's "compatible units convert
  automatically" to observations until K-11.

## Consequences

- A model that runs may still refuse to calibrate; the dialog says why under **Fix the units
  first**, and the assistant is told to fix unit errors before calibrating, with `set_time_unit`
  to set the time unit.
- Interaction checks by mechanism and conservation (#75) build on these dimensions; units alone
  cannot say whether two flows can interact.
- When the kernel adopts units (K-11), the scale error across a flow can become a conversion.
