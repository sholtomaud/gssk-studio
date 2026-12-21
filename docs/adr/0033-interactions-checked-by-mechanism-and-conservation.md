# ADR 0033 — Interactions are checked by mechanism and conservation, not by units alone

**Status**: accepted (issue #75)

## Context

The owner asked which flows can be plugged into the same interaction, and how that is decided.
An Odum interaction is J = k·A·B, and k absorbs whatever units A and B have, so _bricks × water_ is
always dimensionally consistent. The unit checks (issue #62) catch unit errors, but they can't
say whether a physical mechanism couples two inputs. That has to come from what the flows **are**,
plus the conservation laws (Odum 1996, _Environmental Accounting_; Odum and Odum 2000,
_Modeling for All Scales_, ch. 2; Sciubba and Ulgiati 2005, _Energy_ 30, 1953–1988).

## Decision

1. **Carriers describe their physics** with `_`-prefixed keys the kernel ignores (as ADR 0015
   does): `_energy_form` (radiant, thermal, chemical, mechanical, electrical, none), `_phase`
   (solid, liquid, gas), `_species` (a chemical formula) and `_role` (donor, ingredient, control).
2. **A process names its mechanism** (`_diagram.processes[].mechanism`, diagram data, so the
   model hash is unchanged): one class from a closed list (radiative absorption; heat transfer and
   phase change; chemical reaction; mechanical work; biological production; labour and assets on
   materials; control by information or money), a citation, and optionally its balance: a
   reaction by formula, mass by species, energy in, product and used energy, and an engine's
   temperatures.
3. **`checkInteraction`** (`src/model/interactions/check.ts`, DOM-free) runs six checks, each
   pass, warn or fail with a reason:
   - **donor**: some input brings available energy (fail when every input is described and none
     does);
   - **mechanism**: the class's donor form is present, and a change of phase is made only by heat
     or radiation;
   - **mass**: a declared balance closes by species, a reaction by element;
   - **energy**: in = product + used energy (first law);
   - **second law**: a heat sink with flow; product energy below energy in; efficiency below the
     class's limit (photosynthesis about 6 % of sunlight, Zhu, Long and Ort 2008) and below Carnot
     when temperatures are given;
   - **hierarchy**: on a run, the product's transformity above its main input's (the algebra of
     ADR 0032, with the process as a unit of its own so every input's emergy reaches the
     product).

   Emergy is never balanced: it follows the algebra (ADR 0032).

4. **Nothing to go on, nothing said.** A check with no description to test is left out, so models
   that say nothing about their physics get only the heat-sink check. In the model checks
   (FR-VAL-001) a **fail is a warning** and a **warn is info**: the kernel still runs the model,
   and these are statements about physics the modeller may be refining, not errors that stop a
   run.
5. **The checker decides, not the proposer** (NFR-HON-002). The assistant's `add_interaction`
   runs the checks on its draft and is refused on a fail, with the reasons. `describe_carrier`,
   `set_mechanism` and `check_interaction` let it follow the method for an unknown pairing:
   classify the inputs, name a mechanism with a citation, write the balance, then check again.
6. **A library of known interactions** (`src/model/interactions/library.ts`): Odum's standard
   forms with input forms, mechanism, product, efficiency range and citation. When no mechanism is
   named, the mechanism check suggests the entries that fit.

## Consequences

- _Bricks + water → vapour_ fails with “no energy donor”; _sun + water → vapour_ by radiative
  absorption passes; evaporation by mechanical work fails.
- The maximum empower principle is not used to accept or reject an interaction: it is a
  hypothesis (ADR 0032).
- Later work: editing carrier physics and a process's balance in the inspector (the inspector
  edits the mechanism class and citation; the rest is set in the file or by the assistant), and a
  model's own library of accepted pairings.
