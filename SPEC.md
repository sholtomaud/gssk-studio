# GSSK Studio — Specification

GSSK Studio is a local-first, browser-based editor and simulator for energy-systems models drawn
in Howard T. Odum's Energy Systems Language. A model is drawn as sources, storages, producers,
consumers, work gates and flows; the diagram **is** the model; and the pinned GSSK WebAssembly
kernel integrates it in the browser.

It is the professional successor to [gssk-dia](https://github.com/energese-studio/gssk-dia), and
it is built to the same standard as [budget-app](https://github.com/sholtomaud/budget-app): a
written specification with requirement IDs, architecture decisions as ADRs, no third-party runtime
code, a SHA-256-pinned kernel, and CI that tests the build that ships.

Requirement IDs (`FR-…` functional, `NFR-…` non-functional) are cited in code, tests, commits and
PRs. Deviations from this document are recorded as ADRs in [docs/adr/](docs/adr/).

## 1. Purpose

Systems ecologists, energy analysts, educators and students need to sketch a system in Odum's
symbols, run it, and see how its storages and flows behave over time. They need to trust the
numbers, share the model as a file, and come back to it later. gssk-dia proved the idea; GSSK
Studio makes it dependable.

### 1.1 What changes from gssk-dia

| Concern      | gssk-dia                                                                                       | GSSK Studio                                                                                                                              |
| ------------ | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Symbols      | 12 drawn, folded onto 4 kernel primitives before running, so a producer ran as a plain storage | Each of the 12 symbols is a native kernel type (§5.2); producers and consumers run as the kernel's composites                            |
| Code         | One 2,100-line inline module plus a 1,400-line JS component                                    | TypeScript (strict), one folder per component, DOM-free logic in plain modules with unit tests                                           |
| Kernel       | `github:sholtomaud/GSSK#dist`, unpinned, on the UI thread                                      | Vendored, SHA-256 pinned, verified before instantiation, run in a worker (§15)                                                           |
| Dependencies | `@google/genai`, `ajv`, `zod`, `jspdf`                                                         | None at runtime, except Monaco and tsrs for the code view and latex-emulator for the Write pane, loaded on demand (ADR 0001, 0013, 0035) |
| Network      | API key in `localStorage`, Gemini calls, live data polling                                     | No egress at all in v1; any future service is opt-in, per call, behind a CSP allow-list (§13)                                            |
| Undo         | None                                                                                           | Full undo/redo history (FR-EDIT-007)                                                                                                     |
| Validation   | A boolean "invalid" banner                                                                     | Named, located problems with fixes, and the kernel's own refusal shown verbatim (§10)                                                    |
| Fitness      | R² against nearest samples; the "p-value" was `1 − R²`                                         | Planned with correct statistics and stated assumptions (§11)                                                                             |
| Provenance   | None                                                                                           | Every run carries a manifest: kernel version and hash, canonical model hash, method, step, sample count (FR-SIM-003)                     |
| Tests        | Playwright on the preview server                                                               | Vitest (unit and real-kernel), Playwright against the production build served as GitHub Pages serves it, privacy test, bundle budget     |

### 1.2 Non-goals (v1)

- A server. There is no account, no backend and no telemetry.
- Editing the kernel. Kernel gaps are worked around in the app and filed upstream (§17).
- Collaborative real-time editing.
- An LLM that produces results, or sets an input without marking it (NFR-HON-002, ADR 0016).

## 2. Principles

1. **The diagram is the model.** What is drawn is what runs; nothing is silently simplified.
2. **The kernel is the authority.** The app's checks explain; the kernel decides. A kernel refusal
   is shown as it was given.
3. **Local first.** Models live in the browser and in files the user owns (NFR-PRIV-001).
4. **Honest numbers.** Every result says how it was produced (NFR-HON-001).
5. **Deterministic.** The same model on the same kernel gives the same numbers (NFR-DET-001).
6. **Accessible.** Every action has a keyboard path and an accessible name (NFR-A11Y-001).

## 3. Users and use cases

- **Modeller**: draws a system, sets rates, runs, compares runs, exports the model and its results.
- **Educator**: opens an example, plays it back to a class, changes one rate and runs again.
- **Analyst**: loads observed data and measures fit (M3); calibrates rates, forces inputs and runs ensembles (M4–M5).

## 4. Architecture

```
 UI thread                                         sim worker
 ┌──────────────────────────────────────┐          ┌───────────────────────────┐
 │ library-page   studio-page           │   RPC    │ verify gssk.wasm vs pin   │
 │                 ├ diagram-canvas     │ ───────▶ │ GSSK_Init(kernel JSON)    │
 │                 ├ inspector-panel    │ ◀─────── │ step t_start → t_end      │
 │                 └ results-panel      │  result  │ sample ≤ 2000 points      │
 │ src/model (pure) · src/store (IDB)   │          │ manifest + diagnostics    │
 └──────────────────────────────────────┘          └───────────────────────────┘
```

- Components are Boba-style custom elements (ADR 0001): markup, styles and logic per component,
  light DOM, data rendered with `textContent` and DOM APIs only.
- All model logic is in DOM-free modules under `src/model/`, `src/diagram/`, `src/sim/` and
  `src/viz/`, unit-tested in Node.
- The UI never touches WebAssembly memory. `src/sim/gssk.ts` owns every pointer.

## 5. The model document

### 5.1 Shape (FR-MOD-001)

A model is one JSON document that is a valid GSSK Schema v4 model (ADR 0003):

```json
{
  "metadata": { "schema_version": 4, "name": "Grassland food chain" },
  "config": { "t_start": 0, "t_end": 200, "dt": 0.1, "method": "rk4" },
  "nodes": [
    {
      "id": "sun",
      "type": "source",
      "value": 100,
      "visual": { "x": 100, "y": 260, "label": "Sunlight" }
    },
    {
      "id": "grass",
      "type": "producer",
      "value": 20,
      "visual": { "x": 330, "y": 260, "label": "Grass", "capacity": 200 }
    }
  ],
  "edges": [
    {
      "id": "photosynthesis",
      "origin": "sun",
      "target": "grass",
      "logic": "linear",
      "params": { "k": 0.02 }
    }
  ],
  "_diagram": {
    "boundaries": [{ "id": "pasture", "x": 220, "y": 150, "w": 480, "h": 420, "label": "Pasture" }]
  }
}
```

- `nodes`, `edges`, `config`, `metadata` are read by the kernel.
- `visual` on nodes and edges, and the root `_diagram` block, are editor-only; the kernel schema
  ignores both (`visual` is declared free-form, `_`-prefixed keys are ignored everywhere).
- Files use the extension `.gssk.json` (FR-IO-001).

### 5.2 Symbol catalogue (FR-MOD-002)

One symbol per kernel node type. `src/model/catalogue.ts` is the only table of node semantics.

| Symbol (Odum 1983) | Kernel type    | Holds state     | Notes                                                                                               |
| ------------------ | -------------- | --------------- | --------------------------------------------------------------------------------------------------- |
| Source             | `source`       | no              | Held at its value                                                                                   |
| Storage (tank)     | `storage`      | yes             | dQ/dt = inflows − outflows                                                                          |
| Heat sink          | `sink`         | yes             | Accumulates degraded energy                                                                         |
| Constant source    | `constant`     | no              | Not in the palette; drawn as a source (ADR 0053). Imported constants still draw and run             |
| Producer           | `producer`     | yes (composite) | Expands to body, gate, heat; charted by its body                                                    |
| Consumer           | `consumer`     | yes (composite) | Expands to body, heat                                                                               |
| Interaction        | (a process)    | no              | A production process (FR-EDIT-015, ADR 0018); the kernel's `interaction` node is not in the palette |
| Transaction        | `exchange`     | no              | Goods one way, money the other, at a price or price node                                            |
| Switch             | `switch`       | no              | On/off around a threshold: passes k·Q of its first input while its sensor is above the threshold    |
| Amplifier          | `gain`         | no              | Constant-gain amplifier                                                                             |
| Receiver           | `loop_limited` | no              | k·Q/(1+Q/C)                                                                                         |
| Box                | `misc_box`     | yes (composite) | A subsystem not drawn in detail                                                                     |

Flow logics are the kernel's: `linear`, `constant`, `interaction`, `limit`, `threshold`, `ratio`,
`reversible`, `subtract`, each with the parameters the kernel requires (§10).

### 5.3 Boundaries (FR-MOD-003)

A boundary is a labelled dashed region drawn beneath the nodes. It is never sent to the kernel.

### 5.4 Zoom groups (FR-MOD-004)

A group (`_diagram.groups`) names the symbols packed into it and may sit inside another group. It
is never sent to the kernel (ADR 0010): the run, and its model hash, are the same packed or not.

### 5.5 Energetic types (M13, FR-TYP-001, ADR 0015)

What every store and flow is, named by the standard that governs it, so a diagram can be bound
to real data:

- **Carrier** (Odum's Code; the kernel's `carrier`): a named thing in a model-level carrier
  list, such as electricity, water, a streaming service or AUD.
- **Unit**: a UCUM code (`kW.h`, `kL`, `kg`, `By`, `{subscription}`). **Currency**: an ISO 4217
  code for fiat (AUD, USD), or for a crypto-asset its coin's ticker (BTC) and ISO 24165 DTI.
- **Kind**: energy, material, information or monetary. It is inferred from the unit or
  currency, and asked for only when the unit cannot tell.
  - Kind sets Odum's line style: solid for energy and material, dashed for monetary, dotted for
    information.
  - Kind sets the default `conserved`: information is not conserved, because copying a stream
    does not use it up.
- **Purpose**: a COICOP 2018 code, the household budget account (04 Housing, water,
  electricity…; 03 Clothing and footwear; 07 Transport; 08 Information and communication). No
  field is called "sector"; in national accounts that word means who, not what.
- **Tags**: free strings on a transaction, for filtering.
- **Editing**: the model's inspector (select nothing) lists its carriers. Each has an id, a name,
  and how it is measured: a UCUM unit, an ISO 4217 currency (from the browser's own ISO 4217
  list, with names), or an ISO 24165 DTI (its shape is checked; the registry is not shipped).
  Presets cover AUD, USD, electricity (kW.h), natural gas (MJ), water (kL), food (kg) and data
  (GBy). Renaming a carrier renames it on everything that carries it. A symbol's or flow's
  Carrier field offers the model's carriers and says what the chosen one measures.
- **Stored** in the kernel's top-level `carriers` list. The kernel reads `id`, `unit` (for
  money, its currency code, DTI or coin) and `conserved`; the name, kind, currency, DTI and coin
  are `_` fields (`_label`, `_kind`, `_currency`, `_dti`, `_coin`, and `_money` for money with
  none chosen yet) until the kernel adopts them (K-9 KX-1, KX-2). A model
  without carriers sends the kernel none, so its model hash is unchanged.
- **Checks** (FR-VAL-001):
  - errors: an unusable or duplicate carrier id; a currency that is not ISO 4217; a DTI of the
    wrong shape; both a currency and a DTI;
  - warnings: a carrier whose kind is unknown (no unit, or one that cannot tell); a symbol or
    flow carrying an id not in the carriers.
  - Units and dimensions: FR-TYP-002 below.
- **FR-TYP-002 Unit and dimension checks** (issue #62, ADR 0022). Every UCUM unit is read as a
  scale and a dimension over base quantities (length, mass, time, information, amount,
  temperature), with each annotation (`{subscription}`) and each currency a base of its own, so
  counts of different things and different currencies never match by accident. The model's
  **time unit** (Run settings; `metadata._time_unit`, a UCUM time code; never sent to the kernel)
  is the time in every rate. An observation series has a unit (its inspector row, or a CSV heading
  such as `Dam (ML)`). Errors, which **block fitting but not a run**:
  - a flow's carrier measures something other than an end's, unless that end transforms it (an
    interaction, producer, consumer, box or exchange; an interaction flow; a process pathway) or
    prices it;
  - a flow's carrier and an end's differ only by scale (kL into ML): the kernel moves a flow's
    number unchanged (K-12), so this is an error too;
  - a storage with no carrier sums flows in different units;
  - a rate carrier (kW, L/s) whose time does not match the run's time unit, or with none set;
  - an observation whose unit cannot convert to its target's (a flow's is its carrier per run
    time unit);
  - a run time unit that is not a time.

  Compatible observation units (L against kL, kWh against MJ) are converted when compared, in
  the fit and in calibration, and an info item says so. A unit the studio cannot read is a
  warning and goes unchecked. The assistant's `describe_model` gives each rate's implied unit (a
  linear outflow's k is 1/time; a constant flow's, the carrier per time; an interaction's, what
  makes k·A·B a flow).

- **Flow types** (FR-EDIT-017): the palette's **Flows** lists carriers by kind, each drawn in its
  kind's line style. Built in: energy (natural gas, electricity, wind, tide, sunlight, sound),
  material (water, goods, food, oil, coal, petrol), information (data, code) and money (**Fiat
  money**, **Crypto**). The model's own carriers follow, in italics, except money carriers: money
  is fiat or crypto, its currency or coin set on the flow. **Add flow type…** adds a carrier of
  the model's own (name; a UCUM unit; a kind when the unit cannot tell), edited and removed under
  Carriers. Dropping a flow type declares its carrier in the model if no carrier has its id. Not
  yet: a personal library of flow types shared across models (IndexedDB), and a colour or icon per
  carrier.
- **Money as fiat or crypto** (issue #72, ADR 0021):
  - A money flow is fiat (any ISO 4217 currency) or crypto (a coin ticker, with its ISO 24165 DTI
    where the person adds it under Carriers; the registry is not shipped). The flow's inspector
    sets fiat or crypto and the currency or coin; a carrier is declared per currency or coin, its
    code lower-cased as its id (`eur`, `btc`), and reused by every flow in it.
  - Fiat money is built in (ADR 0053): any ISO 4217 code, in either case (`aud`, `AUD`), is a
    carrier on a symbol or flow without being declared, and is sent to the kernel as a declared
    one. Other carriers are still declared under Carriers.
  - A flow with no carrier of its own carries its store's (ADR 0053): the origin's carrier, else
    the target's. A plain flow out of an AUD store is drawn, reported and checked as AUD money,
    with nothing to confirm; its inspector says whose carrier it carries. The kernel edge is
    unchanged.
  - A model may name its own currency (`metadata._currency`, editor-only; **Currency** in the
    model's settings, ADR 0053). New fiat flows carry it, unflagged; results are reported in it;
    the exchange-rate form starts from it.
  - Otherwise a new fiat flow is **EUR** and a new crypto flow **BTC**, unless a symbol it connects holds
    money of that kind, whose currency it takes instead (a fiat flow between AUD stores is AUD, so
    it is no unit error, FR-TYP-002). It is marked `visual.money_default` until the person
    confirms it (**Confirm EUR**) or chooses a currency or coin (even the same one); while marked,
    it follows the symbols its ends are put on.
  - The canvas draws the code on every money flow (€, $, A$, £, ¥, ₿, Ξ, or the code). A default,
    or money with no currency or coin, draws in the warning colour with a “?” after the code and
    the reason in its tooltip; colour is never the only signal (NFR-A11Y-001).
  - Checks (FR-VAL-001) warn: a flow whose currency or coin is a default or not set; a coin that
    is neither known nor has a DTI; a symbol where money in two currencies meets (its own carrier
    and its flows') with no rate connecting them; an exchange rate with no source, a non-positive
    value, or one currency on both sides.
  - Models from before issue #72 load as they were: `aud` and `usd` are fiat AUD and USD; a
    crypto-tokens carrier (`{token}`, monetary) becomes crypto with no coin chosen (`_money`), so
    its flows show the warning and the import lists the change.
- **Exchange rates** (issue #72, ADR 0021): a model-level table, `_rates`, under **Exchange
  rates** in the model's inspector. Each rate is a pair (1 `base` = `rate` `quote`), an as-of
  date and a source (NFR-HON-001), and how it came in: typed, imported from CSV (`base`, `quote`,
  `rate`, and optionally `date`, `source` and a model `time` column; rows with a time become one
  series over model time, linear between points and held at each end) or, later, from an opt-in
  data source (#50, #55). Conversion uses the shortest chain of rates, inverted where needed. The
  results panel's **In** menu shows money series in one currency, says which rates it used, and
  leaves a series it cannot convert as it is, saying so; a converted series' baseline, band and
  observations are not drawn, as they are in its own currency. The CSV download stays in each
  series' own units. Rates never reach the kernel, and a run is unchanged by them.

#### 5.5.1 Odum and Odum's interblock array

Odum and Odum, _Modeling for All Scales_ (2000), Appendix A, Fig. A.2 and Table A.1 (the TANK
block's script in `GNSYSLIB.lix`), pass a four-slot array along every connector between blocks.
Each slot maps onto the studio and the kernel:

| Index | Slot             | Direction (Fig. A.2)                                        | Meaning                                                               | Here                                                 |
| ----- | ---------------- | ----------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------- |
| 0     | **Code**         | forward                                                     | what flows (the carrier); −1 is unconnected                           | `carrier` on nodes and edges; a palette flow type    |
| 1     | **Force**        | backward, from the receiving block to the sender            | the driving quantity, such as the storage's Q that drives the outflow | implicit: the kernel reads the origin's level        |
| 2     | **Flow**         | forward (backward on the output side for pull-driven flows) | the rate J                                                            | the edge's J                                         |
| 3     | **Transformity** | forward                                                     | the quality of what flows (sej/J)                                     | kernel `quality_input` and quality accounting (§5.8) |

In Table A.1 an unconnected input connector is set to `code = −1, force = flow = transformity = 0`.
The studio's rule is the same: a flow with a loose end is not part of the model (FR-EDIT-017).
Whether carriers have supertypes and subtypes (money over AUD and BTC, by dimensional analogy) is
an open question (§20): Odum and Odum's Code is a flat integer.

### 5.6 Transactions (M13, FR-TRX-001)

A transaction is a marking on a **pair of flows** that run opposite ways: something
non-monetary one way, money the other (Odum's ecological-economic convention).

- **Placing**: drag the palette's Transaction onto a flow, as with the sensor (FR-EDIT-010). It
  attaches to that flow and draws the transaction symbol on it.
- **Invalid until complete**: the flow and its transaction glow red (FR-VAL-002) until a
  counter-flow exists. Exactly one of the pair carries a monetary carrier, fiat (ISO 4217) or a
  digital token (ISO 24165), and the other carries a non-monetary one. The message names what is
  missing, and **Add counter-flow** offers to draw the money flow, between money storages it
  proposes or new ones.
- The pair is stored as the kernel's reciprocal `coupled_edge`; the marking, with its purpose
  (COICOP 2018, a division or a finer code) and tags, is `visual.transaction` on the flow it was
  placed on.
- **Drawing** (Odum's convention): the transaction symbol is a plain diamond. The counter-flow
  runs back alongside the marked flow, the opposite way, and one diamond sits across both,
  wherever the counter-flow's ends lie back the way the marked flow came (their directions more
  than about 107° apart). Otherwise, or once its curve is shaped by hand, the counter-flow is
  drawn on its own with a small diamond; **Straighten curve** brings it back alongside. Layout
  only: the kernel model is the same. Taking the transaction off unpairs the flows; deleting either
  flow unpairs the other, whose marking (if any) is invalid again; a copy keeps its pairing only
  when both flows are copied.
- **Add counter-flow** (in the flow's inspector) draws a `constant` money flow, k per unit
  time, between two ends picked from the diagram or new money storages placed beside the
  marked flow, in a declared monetary carrier or an ISO 4217 currency it declares.
- A pairing with no marking (a `coupled_edge` written by hand) is checked too: to a missing flow,
  to itself, or one-way is an error, which the kernel would accept silently (K-10).
- The kernel's `exchange` node, which moves nothing in GSSK 5.3.0, is no longer in the palette.
  Models that have one still load, with a warning that names K-9. In the Energese SDK it is
  `ener.Exchange`; `ener.Transaction` is the marking and `ener.Carrier` a carrier.
- The **Paying for electricity and streaming** example buys electricity (kW.h, COICOP 04) and a
  video stream (GBy, information, COICOP 08) with AUD.
- **Price**: until the kernel supports priced counter-flows (K-9), each flow keeps its own rate.
  The inspector shows the implied price at constant rates (96 AUD ÷ 300 kW.h = 0.32 AUD/kW.h),
  and during playback the diagram shows money J ÷ goods J under each diamond. Once K-9 lands, the
  money flow takes `logic: "price"` with a constant, a price node or a forced price, and payer
  exhaustion stops the purchase.

### 5.6.1 Billed transactions and tariffs (FR-TRX-002, issue #79, ADR 0032)

- **Billing on a transaction** (the flow's inspector, **Payment**): _pay as you go_ (the default)
  or _billed_, with a billing period, the first bill's time and payment terms, in model time
  (quarterly in the model's time unit when it has one), and a tariff that overrides the seller's.
  The diamond carries a small bill mark, its tooltip the schedule.
- **Tariffs** (the model's inspector, **Tariffs**): a name, a seller (a symbol or a group), a
  currency, usage price blocks (`2 up to 10; 4`: per unit, cumulative per billing period), a fixed
  charge per day, dated price changes (`12: 3 | fixed 0.42`), a source, and whether the prices
  are a synthetic example. A billed transaction inherits the tariff of the symbol it pays, else of
  the one it buys from, else of a group around either; the inspector says "Inherited from …" or
  "Overridden here".
- **What it compiles to**, in the kernel JSON only: an amount owed filled at usage × price plus
  the fixed charge, moved into a bill on each billing date, and paid from the payer's money to the
  seller's on each payment date by the money flow itself (ADR 0032). The results chart each
  billed transaction's **owed** (by default) and **bill due**.
- **Checks** (FR-VAL-001): errors for a billed transaction with no tariff, a period of 0 or one
  the step cannot resolve (10·dt ≥ period), usage that is neither constant nor linear (K-5), and a
  fixed charge without a model time unit; warnings for no billing date in the run, a tiered tariff
  (the run accrues at its first block's price, K-19) and a tariff in another currency than the
  payment.
- **Energese**: `new ener.Tariff(m, label, { seller, usage, fixed, currency, changes, … })`,
  `billing` on `ener.Transaction`, and the model's `timeUnit`.
- **Example**: **Water billed quarterly** bills the home's water each quarter at a synthetic
  utility tariff, attached to the Water utility group, with a price rise after a year.
- `tests/kernel/billing.test.ts`: with constant usage the bank account falls only on payment
  dates, each payment is the quarter's usage × price + the daily charge within 0.5 %, and money is
  conserved.

### 5.6.2 Bill forecasts against actual bills (FR-BIL-001, issue #80)

- **Bills** (the results panel's Bills view): one row per billed transaction and billing period
  in the run, by company (the tariff's seller): the forecast usage (what the goods flow moved over
  the period in the run), the forecast amount (that usage at the tariff, block by block, plus the
  fixed charge, computed by the studio), a band, and, once entered, the actual usage and amount,
  the difference, and whether it falls in the band. A bill outside the band says so in words.
- **Band**: usage ± a stated percentage (10 % by default), priced the same way. It is an
  assumption, labelled as one, until forecasts carry uncertainty bands (#64).
- **Price changes and blocks**: a period is split where the tariff's prices change; each part's
  block limits are pro-rated by its share of the period.
- **Actual bills** (`_bills`: a money flow, billing date in model time, amount, usage and source)
  are typed in or imported from a CSV file (`at`, `amount`, optionally `usage`), and stay with the
  model on the device (NFR-PRIV-002); undo takes them back. Their meter readings become an
  observation of the goods flow (`bills_<flow>`: each period's mean rate at its middle, in the
  goods' unit per model time), with a sensor on the flow as the meter, so Fit and Calibrate use
  them (FR-OBS-001). Amounts are compared, not fitted: they follow from usage through the tariff.
- **Report**: each row exports a standalone HTML report (print it for a PDF) with the usage, every
  tariff line, the forecast, the band, the actual bill and the provenance of each number: the run
  and its kernel, the tariff and its source, and the band's assumption (NFR-HON-001).
- **Energese**: `new ener.Bill(m, flow, { at, amount, usage, source })`.
- **Example**: Water billed quarterly carries seven synthetic bills, one a leak quarter (12–15)
  that the Bills view flags.
- Not yet: bills over a forecast horizon past the run (#64), binding bills to a live data source
  (#52), and the report in the model card (#65).

### 5.7 Who set an input (M12, FR-PROV-001, ADR 0016)

An LLM never produces a result (NFR-HON-002), but the assistant may set an input: a node's
value or capacity, or a node's or flow's parameter. Every input it sets is marked.

- **Stored** in `_provenance`, keyed `node:<id>:<field>` or `edge:<id>:<field>` (`value`,
  `capacity`, `params.k`…), as `{ by, at, provider?, model?, why? }`, with `by` one of
  `assistant`, `user` or `calibration`. The kernel never sees it, so the model hash is unchanged.
- **Shown**: a ≈ mark on the symbol or flow, with which inputs and why on hover; a note in its
  inspector; an info item in the checks ("2 values were set by the assistant and are not from
  data").
- **Counted**: every run's manifest carries `assumedInputs`, the assistant's marks nobody has
  replaced, shown beside the model hash.
- **Replaced, never cleared silently**: an edit that changes a marked value marks it `user`;
  calibration marks it `calibration`. Undo restores the mark. Renames follow; marks on inputs
  that are gone are dropped. Rebuilding the model from Energese code keeps them.
- **Data and examples** (#73): `by` may also be `data`, a value or forcing read from a data
  source (#52), with `source`, `series`, `retrieved` (ISO 8601) and `hash` (of the response);
  or `example`, a synthetic example pattern (#71) that is not a measurement, with `source` naming
  what it is after. A forcing can carry a mark as a whole, keyed `node:<id>:forcing`.
- **Where each input comes from** (#73): every source and constant shows one mark, most telling
  first: **real data** (a small table), **calibrated** (a target), **example data** (a dashed
  wave), **forcing function** (a wave, its tooltip naming the waveform: "Sine 10 ± 2, period
  12"), or nothing for a **fixed value**. Each is its own shape with a tooltip, never colour alone
  (NFR-A11Y-001). Any other symbol shows the data mark when one of its inputs is marked `data`:
  it is the badge a symbol bound to live data shows (#52). The same mark and words appear in the
  symbol's inspector header, and in an **Inputs** table in the model's inspector that lists
  every input with where it comes from.

### 5.8 Emergy (FR-EMG-001, issue #76, ADR 0046)

- **FR-EMG-001** Emergy follows Odum's **emergy algebra** (H.T. Odum 1996, _Environmental
  Accounting_, ch. 6; M.T. Brown and R.A. Herendeen 1996): all the emergy into a unit goes to its
  products and none to used energy; co-products each carry it whole; a split divides it by
  energy; nothing is counted twice around a loop, and where paths from one source meet again,
  split branches add and co-products count only the largest. The studio's reference is track
  summing (Tennenbaum 1988; Le Corre and Truffet 2012) in `src/model/emergy/`, run on a run's
  flows read as steady, with money left out (a payment's emergy is its goods' over an em$ ratio).
- A source's or constant's **transformity** is the kernel's `quality_input`; a branching's label
  is the kernel's `output_mode` on the unit or on each flow: `partition` (a split) or `replicate`
  (co-products). Both are saved and sent to the kernel, and change the model hash only when set.
- **Checks** (FR-VAL-001), once any source has a transformity: a unit whose output branches with
  no label is a warning (`emergy-branch`); a source or constant that feeds the model with no
  transformity is a warning (`emergy-source`). On a run, a product whose transformity is below
  its main input's breaks Odum's energy hierarchy and is reported.
- The kernel's quality pass is cross-checked against the algebra on a worked corpus
  (`tests/fixtures/emergy/corpus.ts`); it differs downstream of the sources (K-18).
- **FR-EMG-002** (issue #35) A source's or constant's inspector sets its transformity, typed or
  from a preset table (`src/model/emergy/transformities.ts`), each preset with its unit, baseline
  edition and citation, kept with the node as `_quality_source`; a preset not yet compared with
  its printed table says so. Each source is marked R (renewable), N (local non-renewable) or F
  (purchased). Once emergy is in use, a unit's inspector labels its products a split or
  co-products.
- **FR-EMG-003** (issue #35) Results' **Emergy** view shows, at the run's last sample: emergy and
  transformity per flow and per unit, by the algebra; and the indices of Brown and Ulgiati
  (1997): R, N, F, Y, renewable fraction R/Y, EYR = Y/F, ELR = (N + F)/R, ESI = EYR/ELR and
  EIR = F/(R + N), each with its definition, undefined (never infinite) when its denominator is
  zero, and the run's provenance (kernel, model hash, method, step). The emergy money ratio needs
  a national em$ ratio and is not computed yet.
- **Open questions**, documented and not enforced: dynamic emergy (storages and depreciation,
  Odum 1996 ch. 13); Giannantoni's incipient differential calculus (Giannantoni 2002), which the
  kernel's `incipient` method (a Padé `expm`) is not; the maximum empower principle, a hypothesis
  never used to accept or reject a model; and transformity baselines, which every value must
  name.

### 5.9 Which flows can interact (FR-INT-001, issue #75, ADR 0049)

- **FR-INT-001** A process (ADR 0018) is checked by what its flows are and by the conservation
  laws, not by units alone: an **energy donor** among its inputs; a **mechanism** from a closed
  list (radiative absorption, heat transfer and phase change, chemical reaction, mechanical work,
  biological production, labour and assets on materials, control by information or money) whose
  preconditions the carriers meet; **mass** continuity by species and a reaction balanced by
  element; **energy** in = product + used energy; the **second law** (a heat sink with flow,
  product energy below energy in, efficiency below the mechanism's limit and Carnot); and on a
  run Odum's **energy hierarchy**. Each passes, warns or fails with a reason.
- Carriers carry `_energy_form`, `_phase`, `_species` and `_role`; a process carries its
  `mechanism` with a citation and optional balance. Neither reaches the kernel.
- In the checks (FR-VAL-001) a fail is a warning and a warn is info; a check with nothing to go on
  is left out. The process inspector shows the mechanism and every check. The assistant's
  `add_interaction` is refused on a fail; `describe_carrier`, `set_mechanism` and
  `check_interaction` follow the method for a pairing outside the library.

## 6. Editor (FR-EDIT)

- **FR-EDIT-001** Palette: every palette symbol, plus Boundary and Sensor. Click places the symbol
  at the free grid spot nearest the viewport centre, preferring one in view, and pans just enough
  to show it; drag places it where dropped.
- **FR-EDIT-002** Select, move (grid 10), delete (Delete/Backspace), nudge (arrows, Shift ×5).
- **FR-EDIT-003** Wire: drag from a node's port onto another node to add a flow; onto a gated
  flow (logic interaction, ratio, subtract or limit) to draw a control line into its gate
  (FR-EDIT-019); onto any other flow to make the node that flow's control: the flow becomes the
  product of an interaction process with that control, only read, and a used-energy pathway
  (FR-EDIT-015); onto a process's chevron to wire into it.
  Self-loops are refused. A symbol takes any number of flows in and out, and a second flow
  between the same two symbols is a parallel pathway, as Odum draws them: its own logic and
  rate, added by the kernel. Each further parallel flow bows 24 units further out, so all can be
  seen and picked.
- **FR-EDIT-004** Shape: a selected flow shows two Bézier handles; "Straighten curve" removes them.
- **FR-EDIT-005** Inspector: properties of the selection or, with nothing selected, of the model
  and its run settings. Renaming an id rewrites every reference to it.
- **FR-EDIT-006** View: pan (drag empty canvas, wheel), zoom (Ctrl/⌘-wheel, buttons), fit.
- **FR-EDIT-007** Undo/redo (Ctrl/⌘-Z, Ctrl/⌘-Shift-Z, Ctrl/⌘-Y), 200 steps; a drag or a run of
  keystrokes in one field is one step.
- **FR-EDIT-008** Autosave to the library 400 ms after the last edit; "Saved" is shown only after
  the write commits.
- **FR-EDIT-009** Symbols draw identically in every browser: each SVG shape carries its own
  paint, because page CSS does not reliably reach the shadow copy a `<use>` renders.
- **FR-EDIT-010** Sensor (Odum's small box on a pathway): a flow can carry a sensor, placed by
  dragging the palette's Sensor onto the flow, by selecting the flow and clicking Sensor, or from
  the inspector. It reads the flow's rate J without taking from it: during playback it shows J,
  and the run offers the flow as a chart series. It does not change the model the kernel runs
  (`visual.sensor`), and it cannot yet drive a control (K-5).
- **FR-EDIT-011** Several symbols: Shift-click adds or removes one; Shift-drag on empty canvas
  selects by marquee; Ctrl/⌘-A selects all. A selection moves, nudges and deletes together.
  Ctrl/⌘-C, -X, -V and -D copy, cut, paste and duplicate it with the flows between its symbols,
  under fresh ids; a control outside the copy keeps pointing at the original while it exists.
- **FR-EDIT-012** Align (left, centre, right, top, middle, bottom) and distribute (horizontally,
  vertically) several symbols from the inspector.
- **FR-EDIT-013** Turn and size a symbol, as Odum turns an interaction toward its heat sink. A
  single selected symbol shows a knob above it, which turns it in 15° steps (Shift: 1°), and a
  corner square, which sizes it from 50 % to 300 % in 5 % steps; the inspector's **Turn (°)** and
  **Size (%)** fields do the same. Flows attach to the outline as turned and sized (a turned heat
  sink is still entered at its top); labels, gauge and port stay upright. Stored as
  `visual.rotation` (degrees, clockwise) and `visual.scale`, omitted at 0° and 100 %; layout
  only, so neither marks a run out of date, and both round-trip through files and Energese code.
- **FR-EDIT-014** Icon view, as Odum and Odum set EXTEND's icons beside the energy diagram of a
  pond. An **Icons** toggle on the canvas (off by default, remembered) draws each symbol as a
  picture instead of its Energese symbol; flows, labels, gauges and checks are unchanged. Each
  symbol type has a built-in line icon (source a sun, storage a tank, producer a plant…), and the
  symbol's inspector picks another from the built-in set (bank, house, water, electricity,
  factory, people…) or **adds your own picture**: an SVG, PNG, JPEG, WebP or GIF of at most about
  146 KB, read in the browser and kept in the model file as a base64 data URL
  (`_diagram.icons`, `visual.icon`). A picture is drawn as an image, never as markup, so it
  cannot run script or load anything; loading a file drops anything that is not such an image.
  The model's inspector lists its own icons and removes them. Layout only: the kernel never sees
  them. In the icon view a storage's level shows as a gauge, and a switch's picture fades while
  it is off (FR-RES-003).
- **FR-EDIT-015** Interaction processes (ADR 0018), after Odum and Odum's _Modeling for All Scales_
  (2000), Fig. 2.6. An interaction is a production process drawn as one chevron, pointing left to
  right and marked with its production function: `*` once per multiplied control (product, up to
  eight), `÷` (divisor, the kernel's `ratio`) or `−` (subtracting). Its main input enters at the
  left, its product leaves at the right, its used energy drops to a heat sink, and each control
  curves in from above, as a full pathway when **used up** (an ingredient drawn down in
  proportion) and as a thinner line when **only read**; a control may be the product itself, its
  feedback. Each pathway is a kernel edge with its own k, kept in step with the process:
  product (input → target), used energy (input → heat sink, the nearest sink below the chevron or
  a new one) and one use pathway per used-up control (control → heat sink). Place one with the
  palette's **Interaction**, wire symbols onto it and drag from its right port to its product, or
  drop a symbol onto a flow. Its inspector edits the production function, main input, product,
  heat sink, controls and every pathway's k. An incomplete process has no flows and is a warning;
  a divisor or subtraction with more than one control is an error. Deleting a pathway deletes
  its process. A plain interaction flow from an older model draws as a gate on the flow and
  offers **Make it a process**.
- **FR-EDIT-016** Panels (issue #27). The four panels around the canvas (Symbols, Results,
  Inspector, Assistant) each have **close** and **pin** controls and a resize handle on their
  inner edge (drag, or arrow keys when focused). A closed panel reopens from the toolbar's
  **Panels** menu (the Assistant also from its own button). An unpinned panel folds to a thin tab
  at its edge; the tab opens it over the canvas, and using the canvas, Escape or tabbing away
  closes it. **Focus canvas** (F, or Ctrl/⌘+.) hides every panel and the same brings back the
  ones it hid. Which panels are open and pinned, and their sizes, are kept in this browser. The
  inspector stays closed when a symbol is selected; renaming one opens it.

- **FR-EDIT-017** Flows from the palette (issue #29, ADR 0019). A flow type (§5.5) clicked, or
  dragged onto empty canvas, places a **loose flow**: drawn in its kind's line style with a hollow
  handle at each end. Dragging an end onto a symbol puts it there (filled handle); with both ends
  on symbols it becomes a model edge under the same id, linear with k = 0.1 (constant out of a
  constant), as a wired flow. A selected flow shows end handles too: dragging one off its symbol
  makes the flow loose again, keeping its logic, rate, carrier and forcing; a process pathway or
  half of a transaction refuses, saying why. A loose flow is an error (FR-VAL-001), is never sent to
  the kernel, and is kept in `_diagram.flows` so it survives saving. A flow type dropped onto a
  flow sets what it carries (undoable). Wiring from a port (FR-EDIT-003) is unchanged.
- **FR-EDIT-019** Control lines (ADR 0029). Odum's feedback pathway, from a node into a flow's
  gate or a process's chevron, is an object of its own: click to select it, drag its bend handle
  to reshape it (kept as an offset from the gate or chevron, diagram data only), Delete or the
  inspector's **Delete control line** to remove it. Drawing one (FR-EDIT-003) wires the node into
  the flow's equation as a control; deleting it unwires the node, and a flow left without the
  control its logic needs (interaction, ratio, subtract) becomes linear, as when the node is
  deleted. A second control on a one-control logic (ratio, subtract, limit) is refused with a
  hint; an interaction takes up to eight.
- **FR-EDIT-018** Tidy diagram (issue #31), in the energese style. The toolbar's **Tidy** button
  (and the assistant's `tidy_layout`) ranks symbols by depth from the sources, the stand-in for
  transformity until quality accounting reaches the studio: sources on the left, each symbol a
  rank right of what feeds it, money ranked against the goods it pays for, heat sinks under their
  parents, symbols ordered within a rank to keep flows straight. Packed groups are laid out inside,
  then placed as one; so is each unpacked group's frame, innermost first, so frames never overlap
  or cover a symbol they do not hold, and a frame that only takes flows into heat sinks (a group of
  bills) sits under what feeds it, its sinks in a row entered from above; each boundary is refitted round what it held, its sources outside, and what it only pays or
  sends out to (a payee, or a frame of them) past its right edge. Flow bends
  are reset: forward flows bow round any symbol in their way, feedback runs back over the top.
  With several symbols selected only they are tidied, clear of the rest. One undo step; layout
  only, so the model hash and runs are untouched. Symbols the assistant adds without a position
  and wires up are placed the same way, around the existing ones, when its turn ends; `place` puts
  one beside another. The checks list (info) symbols that overlap, flows through a symbol, a heat
  sink above what drains into it, and money running the same way as its goods.

### 6.1 Packing and unpacking (M7a, FR-GRP-001)

Odum's diagrams zoom: a storage drawn once at one scale is many storages at the next, and an
"Expenses" flow out of a bank is every bill paid. Zoom groups let one diagram be read at both.

- **Pack**: select symbols and press Ctrl/⌘-G (or **Group** in the inspector). The new group goes
  inside the deepest group that holds them all; a selected symbol inside a group below that brings
  its whole group along, so nesting is kept. Groups nest to any depth.
- **Packed**, a group draws as one stacked box at the centre of what it holds, with its name and
  how many symbols it holds. Every flow between the same two visible ends, at least one a packed
  group, draws as **one combined flow** labelled with its count. During playback the combined flow
  reads ΣJ, the sum of its flows' rates, and is drawn that wide when Flow widths is on; the group
  reads Σ, the total of the storages inside when they share one carrier, and nothing otherwise.
  A control packed in a group is drawn from the group's symbol.
- **Unpacked**, a group draws as a tinted frame around its contents, with its name and a pack
  button. Groups inside it keep their own packing.
- Double-click, or the + on a packed group, unpacks it; the − on a frame packs it. Dragging a
  group moves everything in it. Selecting a symbol or flow that is packed out of sight (from the
  checks, or a combined flow's list) unpacks what hides it.
- A combined flow, selected, lists its flows with their rates; each is a link that unpacks to it.
- A packed group carries the worst problem among its contents (FR-VAL-002), so nothing hides an
  error. A combined flow carries its flows' problems.
- **Ungroup** removes a group and keeps its contents, moved up a level. Deleting a group deletes
  what it holds. Groups follow renames and deletions, and a group left empty goes.
- **Ports** (Odum's inset, as he draws a bank inside a city): when the flows across a packed
  group's edge reach at most three symbols inside it, the group draws a small copy of each inside
  its box, and each combined flow ends on the copy of the symbol it really reaches; flows to
  different symbols inside are not combined. Two ports are labelled; three show their names on
  hover. A combined flow of one flow draws as that flow (dashed for money, with its transaction
  diamond). Past three, the group is one box, as before.
- Wiring onto a port connects to the symbol inside. Otherwise you cannot wire to a packed group:
  unpack it to connect to a symbol inside.
- A group, selected, lists every flow **across its edge**: the flow, the symbol outside, and the
  symbol inside it reaches. **See this group in the kernel model** shows the kernel JSON of the
  symbols inside and every flow touching them (§7.1), so the wiring can be checked against the
  diagram.
- The **Buying water for a home** example packs a home's water tank and bank account: water runs
  in from a utility's dam to the tank, and the water bill out of the bank account, each to its
  own port.
- Packing and moving are layout: neither marks a run "Model changed since this run" (FR-RES-005).
- The **Household budget** example packs eleven bills and renewals into Expenses, with Housing,
  Phone and internet, Living and Renewals inside it. Bills are constant flows; a renewal is
  paid from a forced source, the seller's bill due on a repeating table (FR-FRC-001, ADR 0024),
  and Renewals holds those sources too.
- **Building blocks** (M7b, ADR 0017): a group, selected, can be saved as a block file
  (`.gssk-block.json`) with an id and a version; its ports are the symbols inside that flows across
  its edge reach, each with the flow's carrier. **Block** in the palette places a block file as a
  packed group with fresh ids that remembers where it came from (id, version, hash, trust level,
  classification codes). The inspector shows a placed block's trust level, codes, ports and how
  many inputs inside are cited, calibrated, assumed or have no source. A flow into a placed block
  that misses its ports is a warning; one with the wrong carrier for its port blocks fitting.
- Later (M7b): unpack a built-in composite (producer, consumer) into the members the kernel runs.

## 7. Simulation (FR-SIM)

### 7.1 Kernel JSON

`toKernelModel` strips everything the kernel does not read. A control reference to a composite is
rewritten to the composite's state member (`{id}__body`, `{id}__box`), working around K-1 (§17). A
switch with an on/off pattern (its `forcing`) and a flow in is sent as a hidden constant
`{id}__pattern` carrying the forcing, wired into the switch by a hidden flow `{id}__pattern_in`
right after the flow it draws from, with the switch's threshold set to 0.5, working around K-13
(ADR 0023). Neither appears in results. A storage with a hard cap or a spill (§8 FR-RES-003,
ADR 0025) brings a hidden constant `{id}__capacity` holding its capacity: each overflow flow of
a spill goes as `subtract` logic against it, with its own k, and a hard cap adds a hidden flow
`{id}__refuse`, k = 1/dt, to a hidden sink `{id}__refused`, working around K-14. Results carry
the refused sink's level as the storage's refused inflow, and nothing else of them.

**See what the kernel runs** (the model's inspector, with nothing selected) shows this JSON as
the kernel is given it, with the model hash every run's manifest carries, and copies it. Groups,
boundaries and layout are not in it.

### 7.2 Runs

- **FR-SIM-001** Run integrates `t_start → t_end` with fixed steps in the sim worker and records at
  most 2,000 samples per series (the final state exactly), plus every flow (Odum J).
- **FR-SIM-002** A run blocked by an error-level check does not reach the kernel; a kernel refusal
  is reported with its status name.
- **FR-SIM-003** Every run carries a manifest: kernel version and SHA-256, SHA-256 of the canonical
  kernel JSON (layout-independent), method, dt, steps, samples, elapsed time.
- **FR-SIM-004** Diagnostics: dual-solver confidence and the count of steps the kernel warned
  `GSSK_WARN_SOLVER_DIVERGENCE`, which in `auto` mode means the kernel kept RK4's result because
  the matrix exponential disagreed. The result says so ("Auto used RK4 on N of M steps"), marks
  those steps on the time axis, says why where the model shows it (forcing, K-7; composites or
  limit logic, K-2), and offers a one-click re-run with `rk4` or half the step. The manifest
  records the count (`rk4FallbackSteps`). A step that returns `GSSK_ERR_DIVERGENCE` (NaN/Inf)
  stops the run but keeps its samples up to the failure: the result marks the time, names the
  storages and flows that went non-finite, lists likely causes (a step too coarse for the
  fastest drain, a negative k, a self-feeding interaction, units) and offers a step that fits.
  A check warns before the run when the fastest linear drain has k·dt > 1 (issue #36).
- **FR-SIM-005** Long runs advance in the worker in ~120 ms chunks: the results panel shows
  progress, Run becomes Cancel, and a cancel takes effect at the next chunk and frees the
  kernel instance. Starting a run closes any other run in the worker.

## 8. Results (FR-RES)

- **FR-RES-001** A time-series chart: levels and totals as lines on the left y-axis, and flows in
  and out as pulses on a right y-axis of their own (FR-RES-007); series coloured by entity from
  the validated eight-slot palette; at most eight at once; storages charted by default, heat
  sinks off (ADR 0030).
- **FR-RES-002** Hover crosshair with a tooltip of every charted value; direct end labels when four
  or fewer series are drawn; a table view of the same numbers.
- **FR-RES-003** Playback: a time scrubber and play button drive the diagram — readings under each
  label and each storage's level against its capacity. A **Flow widths** toggle (off by
  default, remembered) also draws each flow as wide as |J| relative to the run's largest flow, a
  Sankey-style reading. Two more toggles, remembered, show the level: **Level gauges** (on by
  default), a bar beside the symbol, and **Level fill** (off by default), the symbol itself
  filled from the bottom up to its level. A symbol with no closed outline to fill (a heat sink)
  keeps its gauge. Each symbol that holds something has its own **fill colour** for its level and
  gauge, so water, plants and gold read apart: picked in its inspector, or one of a few to start
  from (water, plants, gold, soil, fuel, heat), and **Default colour** returns it to the theme's
  light gray. Stored as `visual.fill` (`#rrggbb` only; anything else is dropped on load), layout
  only, and round-trips through files and Energese code (`fill`). A **source** takes a
  **background colour** in the same field, with the same swatches, rules and storage (#73): unset,
  it has no background; picked, its circle is filled with it, on the canvas and in SVG and PNG
  exports. Nothing else inside a symbol is painted: the box behind it is a click target, so the
  grid, the level fill and a source's background are all that show through its outline.
  A **switch** shows its state at the playback time, whatever the toggles: **filled = on =
  passing flow**, empty = off. The UI says on/off, never open/closed, because the two domains
  disagree (a closed switch conducts, as Odum's electrical symbol does; an open tap runs). The
  reading under its label says "on" or "off", so state never rests on colour alone
  (NFR-A11Y-001); its tooltip and inspector give the sensor's level against the threshold; it
  uses its own fill colour like a storage; exports show the state at the current time. With no
  run it keeps its default look. The kernel's switch holds no state, so the studio applies the
  kernel's rule (`src/model/switch.ts`): its first flow in is what it draws from, its second, if
  any, is its sensor (otherwise the first is both), and it is on while the sensor's level is
  strictly above `threshold`. `tests/kernel/switch.test.ts` holds the rule to the kernel's
  across threshold crossings.
  A switch can instead follow an **on/off pattern** in time (issue #71, ADR 0023): a light
  through the day, a compressor's duty cycle, a schedule. Its inspector offers a **step** (on, or
  off, from a time), a **square** wave (period, duty, phase) or a **table** of on/off times,
  repeating or not, each previewed over the run, and four **example patterns**, each marked as
  synthetic and citing the published profile its shape follows (NFR-HON-001, NFR-PRIV-002):
  a light switch over a day, a fridge compressor's duty cycle, an aluminium smelter with demand
  response, and household water use over a week. The pattern is stored as the switch's
  `forcing` (FR-FRC-001, the kernel's own block) and read as a sensor is: **on while its level
  is above 0.5**, so 1 is on and 0 is off, and the switch's own threshold is set aside. During
  playback the fill, the reading and the tooltip follow the pattern at the playback time. A
  switch with a pattern takes one flow in (what it passes); a second, a sensor, is flagged by
  Checks. `toKernelModel` sends the pattern as a hidden forced constant wired in as the switch's
  sensor with threshold 0.5 (K-13, §7.1), and `tests/kernel/switch-pattern.test.ts` checks the
  switch's flow is non-zero exactly when the app shows it on. A 0–1 "partly on" level is not a
  switch feature: model it as a forced source feeding the flow. Fitting a pattern's period, duty
  and phase to data waits on #32.
  **Capacity kinds** (issue #84, ADR 0025). A storage's capacity (`visual.capacity`) is a
  reference level for its fill until its inspector's **When full** picks a kind
  (`_capacity_kind`), which makes it part of the run:
  - **Hard cap** (a rainwater tank): inflow is refused once full, so the stock stays at the
    capacity; the reading under its label adds what it has refused so far.
  - **Spill** (a dam): the excess leaves by the flows marked as its **overflow** (a checkbox on a
    flow out of it). The overflow's k is its spill rate, J = k·(level − capacity) above the
    capacity and 0 below; marking one sets k to 1/dt, which holds the level at the capacity.
    Overflow is an outflow like any other, so mass is conserved.
  - **Unbounded** (a bank account): no ceiling. The fill reads against the run's **running
    maximum** so far, and that scale is labelled on the tank ("max 1,234"), so the fill is never
    read as a share of a capacity that doesn't exist.

  Any storage can have a **goal** (`visual.goal`, display only), drawn as a dashed line across
  it; an unbounded storage's fill then reads against the goal ("goal 1,500"), or its peak once
  past it. Checks: a hard cap or spill needs a positive capacity, a spill needs an overflow
  (errors); an overflow from a storage that doesn't spill runs as drawn, and one whose k·dt is
  above 2.5 overshoots (warnings). Kinds, goals and overflow marks round-trip through files and
  Energese code (`capacityKind`, `goal`, `overflow`). The **Rain tank, dam and wetland** example
  has one of each.

- **FR-RES-004** CSV download of every sample, node and flow.
- **FR-RES-005** A result older than the model is marked "Model changed since this run": when
  the model the kernel would be given differs, not when only layout, packing or notes changed.
- **FR-RES-006** Compare: keep a run as a baseline; later runs draw it dashed in each series'
  colour (dash as the second encoding), over the current run's time range, and the tooltip
  gives the baseline value beside the current one. The baseline lasts for the session.
- **FR-RES-007** Pulses (ADR 0030): a heat sink, a source that feeds a flow, and a store outside
  every boundary that is only paid into (a payee's takings, another system) are charted as bars
  of what moved in each period (what was paid, what was earned), on the right-hand axis, not as
  a running total. "Pulses per" picks the period: calendar periods (day, week,
  fortnight, month, quarter, year) when the run has a time unit, else whole time units; it
  starts on the shortest giving at most 60 pulses. The tooltip gives the hovered period's
  amount. Every flow's running total is kept per run for this, integrated over every step.

## 9. Library and files (FR-LIB, FR-IO)

- **FR-LIB-001** The library lists the user's models (IndexedDB) with a drawn thumbnail; open,
  duplicate, export, delete (with confirmation).
- **FR-LIB-002** Examples, each opened as a copy: grassland food chain (producer, consumer,
  work gate), predator–prey, reservoir (limit logic), household money, resource economy, and
  among the later ones a **fridge on the grid** and **household water over a week**, each a
  switch on an example on/off pattern (ADR 0023). **Household bills (calibrate me)** (issue
  #32) is the end-to-end calibration example: a guessed flat electricity bill, grocery spend
  and opening balance, with three years of synthetic monthly bills and bank statements. Compare
  shapes finds the bill is seasonal (a sine), calibration then recovers the grocery spend and
  the opening balance, and the third year, held out, validates both
  (`tests/kernel/bills.test.ts`, `tests/e2e/bills.spec.ts`).
  **Toilet cistern** (issue #92) is the validation example: a float valve refilling by
  `subtract` feedback and a flush valve switched by the handle, with synthetic ruler readings to
  calibrate on and a held-out half flush to predict, matched to an at-home worksheet
  (`docs/verification/cistern-worksheet.tex`, `tests/kernel/cistern.test.ts`).
- **FR-LIB-003** Back up the library outside the browser's storage (issue #68): ask for
  persistent storage on the first save; where the File System Access API exists, write every
  saved change in the background to a folder the person picks (`models/<slug>-<id>.gssk.json`
  plus retained snapshots in `history/<id>/`) and restore from it; elsewhere, download every
  model as one zip, with a reminder. Settings shows the storage and backup status.
- **FR-IO-001** Export writes the model as `.gssk.json`, loadable by `GSSK_Init` as-is (except
  K-1, K-13: a switch's on/off pattern loads but is not acted on, and K-14: a storage's
  capacity kind loads but is not acted on).
- **FR-IO-002** Import accepts a studio file, a plain kernel model, or a gssk-dia export.
- **FR-IO-003** Import never silently changes a model: each change is listed under Checks
  (ADR 0006).
- **FR-IO-004** Export the diagram as SVG or PNG (2×): a standalone picture with the theme's
  colours written in, without editing chrome (ports, handles, selection) or anything the canvas
  hides, and wide enough for every label. **No colour fill** (off by default, remembered in the
  browser), in the Export menu and in the Write pane once the paper has the diagram, draws the
  symbols empty in every picture of the diagram, the paper's included: no level fill, gauge, or
  source or switch colour. The canvas itself does not change.
- **FR-IO-005** Export a **model card** (issue #65) as Markdown, printable HTML, or a zip bundle
  of the model, the card (Markdown, HTML and JSON with the same content) and its Energese code,
  with the observed data only in the "with data" bundle. The card is generated from the model and
  its current run: purpose (the model's description), scope and boundary, symbols and flows,
  every input with its value and provenance (§5.7; an unmarked input says so), the data used,
  calibrated inputs, acceptance criteria and their results (none until #58), each run with its
  fit (FR-FIT-001), the model checks' warnings as known limitations, the kernel version and
  SHA-256, the model hash, authors and licence. Every capsule carries it under `card/`.
- **FR-IO-006** The model's equations in standard LaTeX (issue #111, `src/model/equations.ts`):
  one `align` balance per stock, labelled `eq:<stock id>`, each flow written from its logic
  (the kernel schema's EdgeLogic formulas), switches as k·s·Q with their on/off state s,
  composites' respiration and metabolism, forcing waveforms as functions of t, initial levels,
  and a `booktabs` table of every symbol (meaning, value, unit, and whether it is an
  assumption, given, calibrated or from data). Written from `toKernelModel`, so the rewrites for
  kernel gaps (patterns, ceilings) appear as what they are. Each flow is one expression tree,
  printed and evaluated: `tests/kernel/equations.test.ts` holds the evaluated right-hand sides to
  the kernel's derivatives for every bundled example. Symbols the generator cannot write yet
  (interaction, gain, receiver, exchange and box nodes) are listed, never guessed. "See the
  equations" in the inspector shows it with its model hash and copies it; the assistant reads it
  with `get_equations`. Still to do (#111): per-symbol overrides, rendered MathML in the Write
  pane, and Insert into a document (#96).

### 9.1a Papers: the Write pane (FR-DOC, M11, ADR 0035)

- **FR-DOC-001** The studio's Write view (beside Diagram and Code) holds the model's paper:
  all of latex-emulator (ADR 0055), its editor beside its printable preview, with its comments,
  versions, references, assistant and downloads. A model without a paper starts from an elsarticle preprint titled after the model,
  with its description as the abstract; it is stored only once edited. The paper is standard
  LaTeX, kept with the model as editor-only `_document` (`.tex` and `.bib` files), so it is
  saved, undone, backed up and exported with the model and never changes the model hash. So are
  its comments, versions, tracked changes and images, except that undo leaves them as they are,
  and a capsule or a review card leaves the comments and versions out. latex-emulator stores none
  of it. While Write shows, its assistant is the one on the screen, and the studio's is hidden.
  It takes the studio's colours, font and light or dark theme, and the paper stays white. The
  studio's side panels start closed in Write, whose layout is kept apart, and the page can open in
  a window of its own (ADR 0056).
- **FR-DOC-002** Download PDF, in latex-emulator's Download menu, prints the preview's pages through the browser, named after the
  paper's title, with no studio chrome. The emulator loads on demand from this origin, and
  opening it makes no other request. It is a page of its own, with its own CSP (ADR 0055).
- **FR-DOC-003** Figures and tables bound to runs (#97, `src/model/document-runs.ts`). Insert
  levels figure puts a plain `\includegraphics{figures/<run-id>-levels}` in a `figure` float;
  Insert fit table writes the run's fit statistics (the capsule's `tables/<run-id>-fit.csv`) as
  `tabular` with booktabs rules. Each is marked with a comment naming its run, and the table's
  names its CSV and SHA-256; no new LaTeX commands. The paper keeps each cited run's manifest
  (model hash, method, span, kernel version) and each figure's SVG, which the preview draws.
  The Figures menu, in the studio's toolbar while Write shows, holds these and says how many are
  stale (ADR 0056). It lists every bound run as current, or stale once the model's hash differs
  (FR-RES-005), with its manifest on hover; Update figures moves stale figures to the current
  run, and a table keeps its numbers until it is inserted again. Inserting needs a run of the
  model as it is.
- **FR-DOC-004** Download project (.zip) gives the paper as a folder pdflatex compiles:
  `main.tex`, each `.bib` file, each bound figure as PNG (what `main.tex` includes) and SVG, the
  author's own images, and
  a README naming the runs its figures and tables come from (`src/model/paper-folder.ts`). CI
  builds every example's starter paper, and the cistern paper with its figure and fit table from
  a real run, as such folders and compiles them in real pdflatex (`tests/kernel/papers.test.ts`,
  `scripts/compile-papers.sh`): any LaTeX error or undefined reference fails the build.
- **FR-DOC-007** The model's diagram is a figure too. Insert diagram puts a plain
  `\includegraphics{figures/diagram}` in a `figure` float; the preview draws the model as it is, in
  light colours without selection, problem marks or playback, and again when the model changes. It
  is drawn, not stored. Typing `\includegraphics{` offers the diagram, the current run's levels and
  those of the paper's earlier runs; choosing a run's figure binds it as inserting it does.
  Double-clicking the diagram in the preview opens the Diagram view.
- **FR-DOC-005** **The paper template** (#98, `src/model/paper-template.ts`). Over the
  starter, with a run of the model as it is, Use the paper template fills a one-column
  `elsarticle` preprint: front matter, abstract and keywords; the run's levels figure and fit
  table in Results, bound to the run; and Model and data availability naming the capsule, the
  model hash, the kernel's version and SHA-256, the run (method, span, step) and the
  repeatability step (M9: a single run, repeatable at one site, replicable across sites). One
  undoable edit; never offered over a paper someone has written. CI compiles the cistern paper
  built from it in pdflatex (FR-DOC-004). Two-column `5p` waits on the emulator laying it out.
- **FR-DOC-006** Still to do: the equations inserted from the model (#111), a
  calibrated-parameters table, and `5p` (#98).

### 9.2 Model capsules (FR-CAP, M9, ADR 0034)

- **FR-CAP-001** A capsule is a folder, or a zip of it, holding `capsule.json`, the model
  (`model.gssk.json`), its Energese code, each observed series as `data/<id>.csv`, each run as
  `runs/<run-id>.json` (manifest, diagnostics and every sample), each run's levels as
  `figures/<run-id>-levels.svg`, the diagram as `figures/diagram.svg`, and each run's fit
  statistics as `tables/<run-id>-fit.csv` (FR-FIT-001).
- **FR-CAP-002** `capsule.json` lists every other file with its SHA-256, size, role and media
  type, and records the capsule's id, title, licence (SPDX), authors, kernel version and SHA-256,
  the model's kernel hash and each run. It follows `public/schemas/capsule-v1.schema.json`.
- **FR-CAP-003** Export → Capsule (.zip), and Capsule (folder)… where the browser can write to
  a folder. Only runs of the model as it is are included.
- **FR-CAP-004** Import opens a capsule zip, or a capsule folder where supported. A missing or
  changed file, a path outside the capsule, or a model or run whose hash differs from the one
  recorded is refused, naming the file. An opened capsule shows its latest recorded run, and a
  re-export gives back the model and every run file byte for byte.

- **FR-ARC-001** Export → Archive to Zenodo… checks a model against the archiving rules (ADR
  0051: cited, passing acceptance criteria; no check errors; a complete model card) and lists
  every reason it is refused, and every file and data field an upload would publish. The Zenodo
  client creates a draft deposition (or a new version under the same concept DOI), uploads the
  bundle and fills its metadata, and never publishes; the person publishes on zenodo.org.
- **FR-ARC-002** Once a model qualifies, the dialog uploads it to zenodo.org or the sandbox as a
  draft (ADR 0051 step 2): the person enters the creators and licence, chooses whether the
  observed data goes, types a token kept only while the dialog is open, and agrees to the whole
  upload, shown call by call with the metadata, before anything is sent. The dialog then links
  to the draft and its reserved DOI. The model card lists the model's active acceptance criteria
  with their verdicts and citations.

- **FR-DEV-001** Devices (issue #103, ADR 0045): a Devices screen keeps device records
  (firmware version and hash, sensor, measurement method with its linear transform and
  calibration, sample rate). Every transport and the SD card speak one line protocol
  (`t,value,unit` or JSON lines, `docs/devices/`). Readings are kept in IndexedDB as they arrive
  and appended in chunks to the backup folder as `data/<device>/<yyyy-mm-dd>.csv`. An SD card's
  CSV is imported through the method's transform. Readings join a model as an observation
  series carrying the device record; marks may be `by: "device"`; every run manifest lists the
  device streams. Nothing connects without a click and the browser's permission
  (NFR-PRIV-003). A seeded simulated device needs no hardware.
- **FR-DEV-002** USB with Web Serial (issue #106): a baud-rate picker and "Connect over USB…",
  which opens the browser's port chooser; Chrome and Edge on desktop only, with a message and
  the SD-card import elsewhere. No CSP change.
- **FR-DEV-003** Bluetooth LE with Web Bluetooth (issue #104, ADR 0047): "Pair over Bluetooth…"
  lists only devices with the GSSK service; notifications carry the line protocol in MTU-sized
  chunks; a dropped link reconnects three times before giving up; each card shows the
  connection state and the rate readings arrive at. Chrome and Edge, desktop and Android; a
  message and the SD-card import elsewhere. No CSP change.
- **FR-DEV-004** Wi-Fi with a WebSocket on the local network (issue #105, ADR 0033): type the
  device's `.local` name and "Connect over Wi-Fi" opens `ws://<name>.local:81/` from the click,
  behind Chrome's local-network permission; only `.local` names and localhost are reached, and
  anything else is refused before connecting. A denied permission says how to allow it again.
  A localhost bridge serves other browsers.

### 9.1 Code: the Energese SDK (FR-SDK, M8)

The `.gssk.json` document is the model; the diagram and TypeScript are builders of it (ADR 0011).
GSSK is a general kernel and Energese is one language over it (ADR 0012). See
[docs/architecture.md](docs/architecture.md).

- **FR-SDK-001** `src/sdk/gssk/` is a domain-neutral builder (`GsskModel`: `addNode`, `addEdge`,
  `addBoundary`, `addGroup`, `synth`), with forcing on nodes and flows (FR-FRC-001). `src/sdk/energese/`
  offers one construct per symbol (§5.2), `Flow`, `Boundary` and `Group`, and one helper per flow
  logic over it. `synth()` returns a studio model, field for field as
  `normaliseModel` writes one.
- **FR-SDK-002** `toEnergese` writes any model as declarative Energese TypeScript: one statement
  per symbol, flow and boundary; ids only where the label would not give the same one. Export
  offers it as `.energese.ts`.
- **FR-SDK-003** Round trip: running the generated code synthesizes the same file byte for byte
  (observations aside, FR-SDK-004) and the same kernel run (same model hash), for every example
  and every symbol and logic.
- **FR-SDK-004** `synth({ previous })` keeps, by id, the positions, flow curves and group packing
  a script leaves unset and the previous model's observations; an observation whose target is gone is unmapped.
- **FR-SDK-005** Nodes left unplaced are laid out left to right by flow distance from the nodes
  nothing flows into, heat sinks below, never on top of another node.
- **FR-SDK-006** A code view beside the diagram (ADR 0013): Monaco shows the model as Energese
  code; tsrs type-checks every edit against the SDK's types and lists problems at their line;
  Apply runs the script in a sandboxed worker (no network, 10 s limit) and its model replaces the
  current one as one undoable edit, keeping layout and observations (FR-SDK-004).
- **FR-SDK-007** A hand-written script travels with the model it built as `_energese`: its source
  and the model hash (FR-SIM-003) of what it built. The code view shows that script while the
  model still has that hash, and otherwise shows the generated code and says the script is out of
  date. Applying code that is exactly the model's generated form keeps no script.

## 10. Validation (FR-VAL)

- **FR-VAL-001** On every edit: errors (missing endpoints, duplicate or unusable ids, a logic
  missing its control or threshold, non-numeric values, a non-positive step, an end before the
  start, more than 500,000 steps, a flow with a loose end) and warnings (isolated symbols, flows into a source, flows out of
  a heat sink, long composite ids, forcing errors and forcing under `auto`, §12.3). Each names and
  links to the node or flow at fault. Unit and dimension errors (FR-TYP-002) are errors that
  block fitting (calibration, the iterate loop, acceptance) but not a run.
- **FR-VAL-002** On the canvas, a symbol or flow with an error has a soft, slowly pulsing red
  light behind it, and one with only warnings a steady amber one. The symbol's own outline and
  line colour never change, so they stay free to carry other meaning (an energetic type, say).
  The pulse stops under reduced motion. Each also carries a "!" badge whose tooltip lists its
  problems, so colour is never the only signal. Clicking the badge selects it. Lights and badges
  are left out of diagram exports.

### 10.1 Validating against published figures (FR-VAL-010, ADR 0054)

The studio is checked against published models, such as the figures of Odum's books, and they
against the kernel: photograph a figure, have the assistant transcribe it, run it, and compare
the run with the published plot.

- **FR-VAL-010** The **Validate** page (`/validate`) keeps **cases**, one per published model:
  a title, the source, figure numbers and page, and its photos, each tagged as the **energy
  diagram**, the **program or coefficients**, the **plot of results** or **other**. **Take
  photo** opens the phone's rear camera (a file input with `capture="environment"`, so no
  camera permission is asked and it works in the installed PWA); **Add images…** and dropping
  files on a case add to it. **Add many photos** takes images or a whole folder (picked or
  dropped) and makes cases of them: files whose names differ only in a role word
  ("fig2-6-diagram.jpg", "fig2-6-plot.jpg") become one case, tagged by that word; other files
  become a case each. Each image is decoded in the browser, turned upright, shrunk to at most
  1,600 px on its long edge and kept as JPEG in IndexedDB with its size and SHA-256. A file that
  is not a JPEG, PNG, WebP, GIF or AVIF image, or will not decode, is named and skipped; a HEIC
  file says how to get a readable one. Nothing is uploaded, and photos of published pages never
  go in the repository (NFR-PRIV-002): tests use synthetic figures.
- **FR-VAL-011** **Build from photos** opens the case's model (a new, empty one the first time,
  described as built from the cited figure) and sends the assistant the case's photos with a
  message asking for a faithful transcription: every symbol and flow the diagram shows,
  coefficients and initial values from the listing with where each was read in its "why",
  assumptions marked as such without one, the plot used only for the run's length and time
  unit, and no results. Images go to every provider: Anthropic `image` blocks before the text,
  `image_url` data URLs for OpenAI-compatible servers (a local llama-server with a vision model,
  OpenAI, Gemini, OpenRouter). The consent dialog shows each image as a picture with its type,
  size and SHA-256, and the body with each image's data replaced by a placeholder; what is sent
  is the body with the images. The chat shows the photos with the message. What the assistant
  builds is a card like any other (§13.1), its numbers marked (§5.7).
- **FR-VAL-012** **Straighten…** on any photo squares up one taken at an angle. Four marks go on
  the corners of the plot's frame or the page, by dragging (a magnifier shows what is under the
  mark) or with the arrow keys; what is between them is redrawn as a rectangle by the projective
  map of those corners, its sides the longer of each opposite pair. Corners that cross or fold
  are refused in words. It always works from the photo as taken, which is kept and can be put
  back. The straightened image is what the assistant is sent and the plot is read from;
  straightening again clears points already read, after asking.
- **FR-VAL-013** **Digitise…** on a plot reads its curves by hand. Two marks on each axis, with
  the values of the ticks they sit on, give the scale, linear or log; clicks along a curve add
  points, which can be dragged, nudged by keyboard or removed. Up to eight curves, each with a
  name, a unit and what it is compared with. Points are kept as places on the photo, so
  correcting an axis corrects every reading, and each change is saved with the case. **Add to
  model** puts the curves in the case's model as observations (FR-OBS-001), each saying it was
  digitised by hand, from which photo and citation; adding again replaces them. **Download CSV**
  gives a file Observations → Import reads. Nothing is read by the assistant.
- **Next** (planned, ADR 0054): points proposed by the assistant for the person to correct, and
  **Validate all**: a batch run with a report of each case's fit.

## 11. Observations and fitness (M3)

- **FR-OBS-001** Import observed series from CSV (Observations, in the inspector with nothing
  selected): model time in the first column, one series per column, a heading row; comma,
  semicolon or tab separated, RFC 4180 quoting. A heading matching a node's id or label (case and
  punctuation ignored), or a sensed flow's id, is compared with it; others stay unmapped until a
  target is picked. Series live in the model's `_observations` (never sent to the kernel), follow
  renames, and lose their target when it is deleted. A non-numeric time names its row.
- **FR-OBS-003** An **SDMX-CSV** file (issue #32, ADR 0028) is recognised by its TIME_PERIOD and
  OBS_VALUE columns and read by its periods instead: what the ABS Data Explorer downloads and the
  ABS Data API returns (`application/vnd.sdmx.data+csv`, codes only or `labels=both`), and
  SDMX-CSV 2 from Eurostat or the OECD. Each distinct combination of dimensions is one series,
  named by the dimension labels that tell the series apart (one series takes the dataset's name).
  Periods (2024, 2024-S1, 2024-Q3, 2024-04, 2024-M04, 2024-W05, 2024-04-17, 2024-D107) are timed
  from the earliest, which lands on t_start, in the run's time unit: calendar months and years
  for month-based periods, days otherwise; without a time unit, in the data's own periods. The
  toast says which. Values are multiplied out by UNIT_MULT; a currency UNIT_MEASURE (AUD) or a
  percentage becomes the series' unit, others are left off. A blank OBS_VALUE is missing, a row
  marked deleted (ACTION D) is skipped, and an unreadable period names its row. It is a file the
  person downloaded: nothing is fetched (NFR-PRIV-003), and real data stays out of the
  repository (the fixture is synthetic, shaped like the ABS Monthly Household Spending
  Indicator).
- **FR-OBS-004** **Measurement methods** (issue #100, ADR 0041). A catalogue of methods turns
  raw readings into model quantities: **ruler and clock** (depth at clock times → volume
  through the tank's cross-section or a depth-to-volume table), **stopwatch** (flush to the
  float valve shutting → the full volume at that moment), **jug or bucket** (litres over a timed
  interval → mean inflow at its middle), **ultrasonic level** (mount height − calibrated
  distance → depth → volume) and **flow meter** (pulses × the meter constant over an interval
  → inflow rate). Each lists its reading columns and constants with UCUM units; readings in
  another unit of the same kind convert, others are refused. Constants are grouped as site,
  **sensor calibration** (raw → quantity, kept with the observations) and reading uncertainty,
  apart from model calibration (§12.1). Every value carries its standard uncertainty
  (`sigma`, and `timeSigma` for a stopwatch). An import records the method's id, version,
  constants, geometry and reading units on the series as provenance, writes values in the
  target's unit and times in the run's time unit.
- **FR-OBS-005** **Worksheets and entering readings** (issue #99, ADR 0043). Observations →
  **Enter readings…** picks a measurement method and what it measures. **Worksheet (.tex)**
  downloads a printable LaTeX article: name, date and site boxes, a safety box (never mains
  wiring), the numbered protocol with a box per step, the constants to measure first, the
  model's prediction at each planned time from a fresh run (with its model hash and kernel), and
  a blank reading table in the method's columns and units. The dialog's grid mirrors that table;
  **Add readings** turns the filled rows into an observed series through the method (FR-OBS-004),
  or into the next repeat of the experiment (FR-EXP-001). Printing inside the studio waits for
  the Write pane (#96).
- **FR-OBS-002** Observations are drawn over the series they measure as hollow markers in its
  colour (hollow vs line as the second encoding), with a "○ observed" key.
- **FR-FIT-001** Fit view in Results: for each compared series, the run is linearly interpolated
  at each observation time inside the run (others are counted and left out), and the panel shows
  n, RMSE, MAE, bias (sim − obs), NSE (Nash–Sutcliffe), KGE (Kling–Gupta, Gupta et al. 2009) and
  r² (squared Pearson correlation), with their definitions. None is a significance test, so no
  p-value is shown (gssk-dia's `1 − R²` was not one).
- The Reservoir example carries synthetic gauge readings (the run with a fixed ±4 % pattern).

- **FR-EXP-001** **Repeatable experiments** (issue #101, ADR 0042). With observations
  loaded, **Start experiment** (inspector, nothing selected) makes them repeat 1, with a date,
  a site label and an optional region (never an address, NFR-PRIV-002). **Add repeat (CSV)**
  adds the next repeat from its own readings. **Calibrate repeats** fits the same parameters
  to each repeat's readings alone (in the worker, one undoable edit) and stores each result
  with its repeat, not on the model. A **spread table** shows each parameter per repeat, its
  mean and sample SD, downloadable as a `booktabs` table labelled `tab:repeats`. **Compare**
  puts a repeat's readings in Observations for the Fit view. The repeats' sites place them on
  M9's ladder (repeatable at one site, replicable across sites). Stored as `_experiment` until
  the capsule (#95) writes `data/repeat-<n>.csv` and `calibrations/repeat-<n>.json`.

## 12. Calibration, sensitivity and ensembles

### 12.1 Calibration (M4, FR-CAL-001)

- **Calibrate rates…** (Results → Fit) fits chosen flow rates k to the compared observations. Rates
  on flows into or out of an observed symbol are pre-selected.
- Since issue #32 it also fits, grouped in the dialog (ADR 0026): **starting levels** of storages
  and their **capacities** (hard cap or spill), **held inputs** (an unforced source's supply or a
  constant's value), **forcing parameters** (mean, amplitude, period, phase, t_on, duty, step
  levels, and each table point), and **thresholds** (threshold flows, sensor switches). Each is
  named by its provenance key (`node:{id}:value`, `node:{id}:forcing.phase`…). A rate, a period
  or a capacity is fitted on a log scale (θ = ln x); anything else on its own scale, divided by
  its size. A switch's own rate (`node:{id}:params.k`, the k·Q it passes while on) is listed
  with the rates (issue #92). Each takes an optional **min** and **max** that clamp it (defaults: levels and
  amplitudes ≥ 0, duty in 0–1, t_on within the run); a value that ends on a bound is flagged.
  Standard errors and intervals map back from θ by the delta method.
- **Hold out from t =**: observations at or after it are left out of the fit and reported
  separately as **validation** (n, NSE and RMSE before and after), so a fit is judged on data it
  did not see.
- Applying marks each value the fit changed `by: "calibration"` (§5.7); a forcing is marked as a
  whole. The assistant's `calibrate` tool still fits rates only.
- **Input shape** (issue #32, ADR 0027): for a source or constant, **Compare shapes** fits a
  step, a sine, a square wave, a sawtooth and a table of free points (about one per four
  observations, 3–12, evenly over the observed span) to the observations, each on real kernel
  runs, and ranks them by AIC (with ΔAIC, ΔBIC and Akaike weights). Levels are fitted by LM;
  timing (onset, period, phase, duty) is searched on a grid, then refined by a pattern search,
  and counts as fitted parameters. The hold-out applies. **Use** puts that forcing on the input,
  marked `by: "calibration"`, as one undoable edit. On synthetic data from each of the five
  shapes it picks the true one (`tests/kernel/shapes.test.ts`).
- A model with unit or dimension errors (FR-TYP-002) is not calibrated: the dialog lists them
  under **Fix the units first** instead of offering rates, the assistant's `calibrate` refuses
  naming them, and the calibration itself refuses before any run. A fit can hide a unit error by
  pushing a rate to an absurd value, so units come first. The iterate loop (#60) and acceptance
  (#58) take the same gate (`fitErrors`).
- Least squares over θ = ln k, so rates stay positive. Each series' residuals are divided by that
  series' spread, so series in different units weigh alike. Solved by Levenberg–Marquardt, with a
  forward-difference Jacobian where every evaluation is a real run on the pinned kernel
  (ADR 0008). It runs in the worker with progress and Cancel.
- The result shows each rate before and after, a linearised standard error (σ²(JᵀJ)⁻¹, stated as
  indicative), rates the data do not inform (left unchanged), NSE and RMSE before and after, the
  stopping reason and the number of kernel runs.
- It also shows each rate's approximate 95% interval (exp(ln k ± t·se), t with n − p df), the
  rates' correlation, and the calibrated model against the starting one: AIC, BIC and a
  likelihood-ratio test, the starting model being the calibrated one with these rates fixed (a
  declared nesting). The assumptions are stated beside them. This is the only p-value the studio
  shows (ADR 0020). Nothing changes until **Apply rates**, which is
  one undoable edit; applied rates are rounded to six significant figures.

- **Identifiability** (FR-IDN-001, #63, ADR 0050). **Check identifiability** screens the chosen
  values at their starting point: each one's influence on the compared series (its column of the
  scaled Jacobian), values the observations do not see, and near-collinear groups (a singular
  value of the column-normalised Jacobian under 10⁻³ of the largest). Two rates that only appear
  as their product (or ratio) are named as such. After a fit the result adds a relative standard
  error over 50 %, a 95 % interval over a factor of 10, and |correlation| over 0.95. Each flag
  carries plain advice (fix all but one, add an observation that sees one alone, leave it out).
  **Profile** fixes a flagged value at 9 points over ×÷10 (or ± 9·max(|x|, 1)), refits the
  others on the kernel, and reports the 95 % profile interval (deviance n ln(SSE/SSE_min) under
  χ²₁ = 3.84), one-sided, or **flat**: not bounded by the data. The assistant's `calibrate`
  result carries the flags and advice.

### 12.2 Sensitivity (M4, FR-SEN-001)

- **Sensitivity to rates** (Results) gives, for each charted series and each rate, the elasticity
  ∂ln y / ∂ln k of the series' mean over the run (and of its final value, on hover). Central
  differences at k × (1 ± 1 %) on real kernel runs; local to the current rates. Rates are sorted by
  their strongest effect.

### 12.3 Forcing functions (M5, FR-FRC-001)

- A source or a constant can carry a **forcing**: the kernel's own `forcing` block
  (`$defs/Forcing`), stored as the kernel reads it. It drives the held value. A flow's own
  forcing, which drives its rate k in place of `params.k`, is **deprecated** (ADR 0024): it still
  loads and runs, but the inspector no longer offers it. To make a flow change over time, drive
  it from a forced source (read as a control), a switch with a pattern, or an interaction. Waveforms: step, impulse, ramp,
  exponential, sine, square, sawtooth, jitter (random, from the seeded kernel RNG) and table
  (points in model time, linear or step between them, held or repeated past the ends), each with
  optional clamps. A storage cannot be forced: its level is the integral of its flows, and the
  kernel refuses it.
- The inspector edits the waveform in the kernel's terms and draws it over the run. The preview
  uses the kernel's formulas in TypeScript; a kernel test holds it equal to
  `GSSK_EvaluateNodeForcing`/`GSSK_EvaluateEdgeForcing` for every waveform (ADR 0009).
- Forced symbols and flows carry a small wave mark (∿) on the canvas, and their tooltip says how
  they are forced. Checks (FR-VAL-001) name what the kernel would refuse: a forced storage, a
  periodic wave with no positive period, a table whose times do not increase, clamps the wrong way
  round. They warn that `auto` disagrees with its own solver check on forced models (K-7).
- A **switch** can carry a forcing too: its on/off pattern, on while above 0.5 (§8 FR-RES-003,
  ADR 0023). The inspector edits it in on/off terms (step, square, table, or an example) rather
  than as a raw waveform.
- A forced flow gets a deprecation warning in Checks and a note in its inspector, each with
  **Convert**: a new forced source carries the waveform and the flow reads it (linear becomes an
  interaction with it, an interaction gains it as a control, constant becomes a ratio of it over
  a constant of 1 per time unit). The run is unchanged, held by a kernel test. Flows whose k
  doesn't factor out (limit, threshold, ratio, reversible, subtract) and process pathways are
  redrawn by hand. The SDK marks flow forcing deprecated and the assistant never sets it.
- The **Seasonal river** example forces its rain and its sun with sines half a year apart;
  evaporation is an interaction of the wetland's water with the sun, the used sunlight going to
  a heat sink. The **Household budget**'s renewals are forced sources, each seller's bill paid
  over a month.

### 12.4 Ensembles (M5, FR-ENS-001)

- **Ensemble** (Results) runs `GSSK_EnsembleForecast` on the current run's model: 2–500 runs, each
  scaling every flow's k by its own uniform draw from [1 − p, 1 + p], with an explicit uint64
  seed (NFR-DET-001). The same seed, model and kernel give the same band.
- Each charted series gets a shaded band from the lowest to the highest value any run reached at
  each time, and a dotted line for their mean. The status names the runs, p and the seed, and the
  tooltip gives the band at the hovered time. It says plainly that every run is perturbed (the
  mean is not the run) and that only rates are varied.
- The kernel holds three doubles per step per kernel node, so an ensemble over 4 million cells is
  refused in words. It runs without progress (ADR 0009), on the worker pool (§12.5): up to 25
  runs is one kernel call with the person's seed; more are cut into chunks of at most 25, chunk
  i seeded from (seed, i), and merged (min of mins, max of maxes, run-weighted mean). The
  manifest lists the chunks and their seeds.
- Every run manifest now records the kernel RNG seed, since jitter forcing draws from it.

### 12.5 Sim worker pool (FR-POOL-001, #59, ADR 0048)

- Ensembles, sensitivity and multi-start calibration run on a **pool of sim workers**, one fewer
  than `navigator.hardwareConcurrency` (1–8), each with its own verified kernel. The pool and its
  workers load on first use, so first load is unchanged.
- **Results never depend on the pool's size** (NFR-DET-001): work is cut by its own size (chunks
  of runs, one rate per task, one start per task), each piece carries its seed, and results are
  merged in a fixed order. Kernel tests hold 1 and 3 workers to identical answers;
  `node scripts/bench-pool.ts` measures the speed-up with real threads and checks the same.
- **Multi-start calibration**: the dialog's **Starts** (1–32) and **Seed**. Start 1 is the
  model's own values; start i draws each value from a seeded stream, a log-scale one × 4^u, a
  linear one ± u·max(|x|, 1)/2 with u uniform on [−1, 1], clamped to its bounds. The best misfit
  wins (ties to the first), and the result says how many starts reached it and how far apart
  their values are, or that the fit has other local optima. A start the kernel cannot run from
  fails alone.
- **Cancel** terminates every worker running a task (a kernel run cannot be interrupted
  otherwise); new work starts fresh workers.
- A single-start calibration still runs in one worker, its Jacobian columns one after another;
  dispatching them to the pool is a follow-up (#59).

### 12.6 Forecasts with uncertainty bands (FR-FCST-001, #64, ADR 0052)

- In a calibration's result, **Forecast** runs the calibrated model to a horizon (**To t =**,
  default the run's end) and draws, per observed series, the median with **50 % and 90 %
  prediction bands**, the observations (held-out ones hollow) and a dashed line where the fitted
  data end (the hold-out time, or the last fitted observation).
- **Parameter uncertainty**: **Samples** (20–1000, default 200) parameter sets from the fit's
  linearised normal distribution (#45), on ln x for log-scale values and x otherwise, clamped to
  their bounds, each a real kernel run. **Observation noise**: each run plus Gaussian noise with
  the series' residual σ̂ = RMSE·√(N/(N − p)). Both seeded from **Seed** (NFR-DET-001).
- Bands say what they include and leave out: future inputs continue as the model's forcings (no
  input scenarios are sampled) and the model structure is taken as right. A parameter set the
  kernel cannot run is counted, not drawn.
- **Back-test**: with a hold-out, the caption scores how many held-out points fall in the 90 %
  and 50 % bands. On synthetic reservoir data the 90 % band holds 92 % of 204 held-out points
  over twelve noise realisations (`tests/kernel/forecast.test.ts`).
- The assistant's `forecast` tool fits the named rates, forecasts without changing the draft,
  and returns the median and intervals at the data end and the horizon, the coverage, and what
  the bands include: the only forecast figures it may quote.

### 12.7 Bayesian workflow (FR-BAY-001, #66, ADR 0036)

- In a calibration's result, **Bayesian posterior** sets a **prior** per fitted value:
  log-normal (median, ×÷ at about 95 %), normal (mean, sd) or uniform (lowest, highest). The
  default is weakly informative: log-normal within ×10 of the starting value for a positive value,
  normal ± 2·max(|x|, 1) otherwise. The residual scale σ (in each series' spread) is sampled too,
  log-normal around 0.2. **Likelihood**: Gaussian, or Student-t (ν = 4) for outlier-heavy series.
- **Prior predictive** runs 100 draws from the priors on the kernel and draws the band against
  the data, to catch absurd priors before sampling.
- **Sample posterior**: adaptive Metropolis (Haario et al. 2001), **Chains** (2–8) each seeded
  from (seed, chain), **Warm-up** steps adapting the proposal then frozen, **Draws** kept. Chains
  start near the least-squares fit, dispersed by twice its linearised standard errors. Every step
  is a kernel run, in the sim worker with progress and Cancel.
- **Diagnostics**: split-R̂ and effective sample size per value and for σ, and trace plots. A
  posterior is **refused** unless every R̂ < 1.01 and ESS ≥ 100; the result then names what
  failed and shows no posterior figures. Otherwise it shows medians and 90 % credible intervals,
  the **posterior predictive** band (150 draws with observation noise) against the fitted and
  held-out data with their coverage, and **WAIC** beside least squares' AIC.
- On synthetic reservoir data the posterior's 90 % intervals contain the true rates with R̂ < 1.01
  (`tests/kernel/posterior.test.ts`). The posterior is not yet applied to the model, nor fed to
  forecasts (#64); both are follow-ups.

### 12.8 Acceptance criteria (FR-ACC-001, issue #58, ADR 0037)

- A model carries acceptance criteria: a fit statistic (NSE, KGE, r², RMSE, MAE, PBIAS or
  |PBIAS|) against an observation series, optionally from a hold-out time; validation on
  held-out observations; bounds on a series; storage balance; a steady state from a time; a
  peak inside a window; an oscillation period inside a range; at most N fitted values; and
  identifiable fitted values (largest |correlation|, largest relative standard error).
- **Acceptance…** in the fit view of Results opens the criteria with pass, fail or n/a against
  the current run, the figure and where it comes from. The model is accepted when every active
  criterion passes. Criteria are saved with the model and undo like any edit.
- **Suggest from the data** adds NSE ≥ 0.5 and |PBIAS| ≤ 25 % for each compared series (Moriasi
  et al. 2007), inactive until approved. A criterion the assistant proposes is inactive and
  marked as its own until the person approves it; only approved and user-set criteria count.
- The assistant reads (`get_acceptance`), evaluates (`evaluate_acceptance`) and proposes
  (`propose_acceptance`) criteria.

### 12.9 Metrics (FR-MET-001, issue #67)

Financial and sustainability metrics as defined outputs of a run, computed by app code
(`src/metrics/`), each shown with its formula, the series and parameters it read, and its source
(NFR-HON-001).

- **Defined on the model** in `_metrics` (never sent to the kernel, so the model hash is
  unchanged): a metric kind, the series it reads (a symbol's level, or `flow:<id>` for what a flow
  moved), a period in model time, and its parameters. Adding or removing one is an undoable edit.
- **Reading a series**: a level is sampled at the start and at each whole period's end. Cash flows
  (NPV, IRR, ROI, payback, profit factor, expectancy) are its change in each period, after an
  optional initial outlay at t = 0; returns (Sharpe, Sortino, drawdown, Calmar, alpha, beta) are
  the simple returns between period ends.
- **Metrics**: NPV, IRR, ROI, payback and discounted payback; Sharpe (Sharpe 1994), Sortino
  (Sortino & Price 1994), maximum drawdown, Calmar (Young 1991), Jensen's alpha and beta against a
  benchmark series; profit factor and expectancy, each period's change a trade; emergy yield
  ratio, environmental loading ratio, emergy sustainability index, emergy investment ratio and
  percent renewable (Brown & Ulgiati 1997), from the totals over the run of three series the
  person classifies as renewable R, non-renewable N and purchased F, in sej. Transformity, specific
  emergy and the emergy money ratio are pure functions waiting on emergy accounting (#35).
- A metric with no value (an IRR whose flows never change sign, a payback not reached, a
  benchmark that does not vary, a run shorter than a period) says why instead of showing a number.
- **Where**: the results panel's **Metrics** view lists the model's metrics on the current run and
  defines new ones. The assistant's `compute_metric` runs the model and returns the app's figure
  with its formula, inputs and source, and may save the metric to the model; it may quote only
  that figure (NFR-HON-002).
- **Tests**: `tests/unit/metrics.test.ts` checks NPV and IRR against Microsoft Excel's documented
  examples, maximum drawdown against Investopedia's, and the rest against worked examples whose
  arithmetic the test spells out.
- **Not yet**: a metric's distribution over an ensemble (the kernel's ensemble keeps only an
  envelope, #64), a metric as an acceptance criterion (#58), and metrics in the model card (#65).

## 13. External services (M6, opt-in, planned)

- **NFR-PRIV-003** No silent network. Nothing leaves the app's origin unless the person turns the
  assistant on and agrees to the call (§13.1), or connects a device from a click (FR-DEV-004).
  The build's CSP `connect-src` is `'self'` plus the assistant's providers (`ALLOWED_ORIGINS`):
  localhost on any port, the Anthropic, OpenAI and Gemini APIs, and OpenRouter; the data
  sources' origins (FR-DATA-001); and devices on
  the local network by `.local` name (`ws://*.local:*`, `DEVICE_ORIGINS`, ADR 0033). E2e tests assert that list, that building and running send nothing foreign, and
  that an Energese script reaches nothing, localhost included (ADR 0013).
- A future service (a live data source, an AI write-up of a run) must be enabled by the user,
  consented per call, listed in the CSP at build time, and its key held in memory for the page
  only while the studio is on a shared origin (NFR-SEC-002, ADR 0031).
- **FR-DATA-001 Data sources** (issue #50, ADR 0040). A registry of live sources for model
  inputs (`src/data/registry.ts`). Each has a descriptor (id, name, publisher, licence and
  attribution, terms and rate limits, the origins it calls, whether it needs a key, the
  quantities it offers as a carrier and UCUM unit) and an adapter: `search` for sites or tickers,
  `series` for a site's variables, and `fetch` for a time range and step, returning
  `{ t[], v[], unit, provenance }`. A series is checked (ascending times, finite values or gaps,
  a readable unit) before use. Provenance: source, URL without any key, retrieval time, licence,
  and the SHA-256 of the response (NFR-HON-001).
  - **Off by default.** Settings → **Data sources** lists every source with its licence, terms
    and origins; each is turned on there, and the choice is remembered in this browser.
  - **One gate** (`src/data/egress.ts`): a source that is off is refused without asking; a URL
    outside that source's own origins, or the CSP, is refused; every request is shown in the
    consent dialog first ("without asking" lasts for that source until reload); it is a GET with
    no body and no cookies; each is logged for the session (source, purpose, redacted URL, bytes
    received, status, response SHA-256) in the table on Settings.
  - **CSP.** `ALLOWED_ORIGINS` is the assistant's providers, then every source's origins. Adding
    a source is a reviewed change; the assistant's gate still calls only its providers.
  - **CORS.** Only sources that answer a browser ship. Others are reached by importing a
    downloaded file, or through the **local data server** source: a server on localhost speaking
    a three-endpoint JSON protocol, so nothing leaves the machine.
  - **Cache.** Fetched series are kept in IndexedDB (store `series`), beside the models, and used
    before fetching again (NFR-PRIV-002).
  - **Sources** (issue #55): the local data server; the Environment Agency's flood-monitoring API
    (river flow and level, rainfall; England; OGL v3.0); USGS Water Data (daily discharge, gauge
    height, precipitation; public domain); CoinGecko's keyless API (crypto prices in AUD, USD,
    EUR, GBP; the last 365 days). Each offers only series in a unit it can read as UCUM or a
    currency, and resamples to an hour, day or month (sum for totals, mean otherwise).
- **FR-DATA-004 Keys for data sources** (issue #51, ADR 0031, ADR 0040). A source that takes a key
  says how (`key`: a header or query parameter, an optional prefix such as `Bearer `, whether it is
  required); `needsKey` is true exactly when it is required. On Settings → Data sources the person
  types the key and **Holds** it; it is held in memory for this page only, shown only by its last 4
  characters, and gone on reload, **Remove** or **Forget all keys**. Only the data gate reads it,
  and attaches it only to a request to that source's own origins; a source that requires a key is
  refused, with nothing sent, until one is held. The approval card names the key and its last 4
  characters, never the key; logs, provenance URLs and errors redact it. Adapters, the assistant,
  model files, Energese, run manifests and storage never see it. The local data server takes an
  optional access token, sent as `Authorization: Bearer …`.
- **FR-DATA-002 Binding a symbol to data** (issue #52, ADR 0040). A symbol's or flow's inspector
  has a **Live data** section: pick a source that is on, search for a site, pick a series, a role,
  a range (its start is the model's t_start) and a step, and optionally a transform (convert to a
  unit, scale, offset, fill gaps by dropping, holding or joining them). **Bind and fetch** fetches
  through the data gate, so the request is approved first; a refused or failed fetch leaves the
  model unchanged. Roles:
  - **observation** (any symbol or flow): an observed series (`data-<binding>`) for fitting and
    calibration, gaps left out by default;
  - **forcing** (a source or constant): a `table` forcing, linear between points, held after;
  - **initial value** (a storage): the series' first value.

  The model keeps the binding in `_bindings` (target, role, source, site, variable and their
  names, range, step, transform, who made it, and the last fetch's time, URL, points, unit and
  response SHA-256), never the source's data beyond the values it set; the kernel never sees it.
  Values set as forcing or initial value are marked `by: "data"` with the source, series,
  retrieval time, URL, licence and hash (§5.7). Every run's manifest lists each fetched binding
  with its hash (`bindings`). **Refresh** refetches (skipping the cache); **Remove** takes the
  binding away with the observation or forcing it set. The model's time unit must be set first.
  A file's malformed binding, or one whose target is gone, is left out with a note.

- **FR-DATA-003 Rolling data up a level** (issue #54, ADR 0040). A group's inspector has a
  **Data roll-up** section that combines its members' observed series (those whose target is
  inside the group) into one for the group, such as every rain gauge in a catchment into the
  catchment's rainfall. Rules: **sum** (flows into one storage), **mean**, **weighted mean**
  (area or Thiessen weights, one per member, positive), **max** and **min**. The default is sum
  for a flow (a unit per time) and mean for anything else. Units are checked first: members are
  converted to the first member's unit, and members that measure different things (or different
  currencies) are refused with the reason. Members are aligned on the span all of them cover, at
  every time any of them has there, joined linearly, and the points each member needed filled are
  reported. Packed, the group shows the combined series; unpacked, it lists the members. A
  roll-up may name a series of the group itself; then its bias and RMSE against the combined
  series are shown in the section and beside each run's results, a check that the levels agree.
  The model keeps roll-ups in `_rollups` (group, rule, members, weights, the check series), the
  kernel never sees them, and each run's manifest lists them (`rollups`). A file's malformed
  roll-up, or one whose group is gone, is left out with a note.

- **NFR-HON-002** An LLM never produces a result: every outcome shown comes from a kernel run
  with its run id. It may propose structure and set inputs (a rate, an initial value, a
  capacity), each marked as an assumption with its provenance until a person or calibration
  replaces it, and counted in every run's manifest (ADR 0016).

### 13.1 The assistant (M12, FR-AST-001, ADR 0016)

A chat beside the inspector (**Assistant** in the toolbar) that explains energy systems diagrams
and builds or changes the model with the person.

- **Off until chosen on Settings** (`/settings`, after budget-app's). The **Assistant
  (optional)** card picks a provider, Off by default:
  - a local OpenAI-compatible server (llamafile, llama-server or Ollama on localhost; no key,
    nothing leaves the machine);
  - **OpenRouter**, with **Sign in with OpenRouter**: OAuth PKCE (S256), so the person signs in
    at OpenRouter and comes back with a key for the session, with nothing to copy and no server
    of ours. The callback is the app's root; the verifier is kept in the tab's sessionStorage for
    the round trip only, and the exchange goes through the consent dialog like any call;
  - Anthropic (`claude-opus-5-5` by default), OpenAI, or Gemini through its OpenAI-compatible
    endpoint, with the person's own key.

  Provider, endpoint and model are remembered in this browser. A key, pasted or from signing in,
  is held in memory for the page only, sent only to its provider, and removed by **Forget key**
  or a reload; the card advises a dedicated key with a low spending limit. The chat panel shows
  which provider it uses, or what it needs first, with a link to Settings.

- **Consent per call** (`src/assistant/egress.ts`): every request is shown, exactly as sent,
  before it goes; **Don't send** sends nothing, and "Send without asking" lasts until the page
  reloads. Only origins in `ALLOWED_ORIGINS` (the CSP's `connect-src`) can be called. Each call is
  logged for the session (time, provider, purpose, bytes, status, SHA-256 of the body) in the
  table on Settings. One consent dialog serves the whole app.
- **Tools** (`src/assistant/tools.ts`) are the app's own operations, with strict JSON Schemas:
  describe the model, read the checks and the kernel JSON, add symbols, connect, set a control,
  set values, declare and set carriers, move, remove, group and pack, add an interaction
  process (or make a flow one with a control), add a transaction and its
  counter-flow, and run the model through the app's worker. A refused call changes nothing and
  says why; every edit returns the checks.
  - **add_purchase** makes a purchase in one atomic step (FR-TRX-001): the flow of what is
    bought (new, or one already drawn), its transaction marking, and the money counter-flow
    the other way. A null payer or payee is the one money storage in the buyer's or seller's
    group, or a new money storage. The goods k and the price are marked as the assistant's
    assumptions (§5.7). The instructions ask for it whenever the person says buy, pay, bill,
    sell or purchase. **connect** notes when a flow crosses from one group to another that it
    may be bought, and **add_transaction** says that the counter-flow comes next (FR-VAL-002).
  - **calibrate** fits chosen rates to the model's observations with the app's own calibration
    (§FR-CAL-001, the sim worker). The fitted rates are marked `by: "calibration"` with the
    series they were fitted to, not as the assistant's assumption, and the tool returns each
    rate before and after with its standard error, and the fit before and after: the only fit
    figures a reply may quote.
  - **propose_energese** takes a whole Energese script. tsrs checks it and the script worker runs
    it in its sandbox (ADR 0013), exactly as Apply in the code view does; a script that does not
    build is answered with its problems. What it builds replaces the draft and keeps the script as
    its provenance (FR-SDK-007). Inputs it sets differently from the draft, or newly, are marked
    as the assistant's; marks on inputs it leaves alone are kept.
  - **Finding and binding data** (`src/assistant/data-tools.ts`, issue #53, ADR 0040), in the chat
    and not in the iterate loop, since a bound observation is what a fit is judged against:
    - **list_data_sources**: each source, whether it is on, what it measures, its licence and
      terms, and whether it needs a key (never a key itself);
    - **search_data_source**: sites or tickers by name or code, or near a latitude and longitude,
      nearest first; or the series one site offers;
    - **bind_data_source**: binds a symbol or flow as observation, forcing or initial value over a
      range of dates, with a unit conversion, scale, offset and gap fill, and fetches it;
    - **unbind_data_source** removes a binding and what it set; **fetch_bound_data** refreshes one
      or all.

    A source the person has left off is refused, and no tool can turn one on. Every request asks
    through the data gate (NFR-PRIV-003), apart from the consent to call the assistant's provider;
    what cannot work is refused before asking. The values are the source's, marked `by: "data"`;
    the binding, and the run's manifest, record that the assistant made it. A scale or offset is
    the assistant's own number, so it needs a reason, and the card, the value's mark and the
    manifest show it (NFR-HON-002). Results are summaries (range, count, units, SHA-256), never
    whole series. The binding arrives on the turn's card, like any edit.

  - **Building from data** (`src/assistant/build-tools.ts`, issue #56), also chat only:
    **describe_site** surveys a site (its series, its location, and the other sites this turn's
    searches returned, nearest first, in km); **build_from_data** takes one plan (groups nested
    by parent and packed or not, symbols in them, flows, bindings to one source's series,
    `flow:<id>` observations included, and roll-ups of bound observations to a group) and builds
    it as one card step, so Apply and Undo take it whole. The plan's ids are the assistant's; the
    result maps them to the model's. Every binding is checked, and its series found at its site,
    before any series is fetched; each request is approved through the data gate, and nothing is
    built if any part is refused. Bound values are data; every other number in the plan is marked
    as the assistant's assumption with its reason. A plan binds at most 12 series and adds at
    most 40 symbols. The layout is tidied, and the result carries the checks.
- **Live preview**: while a turn runs, the canvas draws its draft after each edit, so symbols and
  flows appear, change and go as the assistant works. What the draft adds or changes is outlined
  in the accent colour, and a banner says it is a proposal. The preview is read-only (the view
  pans and zooms; nothing selects or edits) and is only drawn: the model is unchanged until
  Apply. After the turn the card's **Preview** button shows or hides it; Apply, Discard or any
  other change to the model ends it.
- **Cards**: a turn's edits build a draft, shown as one card listing each step. **Apply** makes
  them one undo step; **Discard**, or sending the next message without applying, leaves the
  model as it was, and the assistant is told which. A card whose model has changed since is not
  applied.
- **Numbers** (NFR-HON-002): every input the assistant sets is marked (§5.7). Results come only
  from `run_model`, which reports the run's model hash. A figure in a reply that is in no tool
  result, message or model is struck through and flagged.
- **Replies stream** as the provider writes them (server-sent events from OpenAI-compatible
  providers and Anthropic; a server that answers with plain JSON still works), then are drawn as
  Markdown (paragraphs, headings, lists, bold, italic, code) by an in-house reader that builds DOM
  nodes and never sets HTML.
- **About this model, and acting on it**: each message carries a short summary of the model
  (its symbols and flows by id, each flow's carrier and transaction pairing, the declared
  carriers and their kinds, the storages with no loss to a heat sink, and the marked transactions
  with no money flow). The instructions
  ask for brief answers, and for a change the person asks for, or agrees should be made, to be
  made with the tools in the same turn, not only described. They state Odum's conventions,
  among them that every storage loses something as it stores. **add_loss** drains a storage to a
  heat sink with a linear flow (a new sink below it unless one is named), carrying its carrier,
  with k marked as an assumption.
- **The Odum reference** (`src/assistant/odum.ts`): an entry for every palette symbol (what it
  means, how to draw it here, common mistakes) and every convention (energy laws, losses and
  depreciation, money, materials, information, layout by energy quality, the boundary, zooming,
  emergy, flow logics) and a method for building a model, written from Odum's books, with each
  symbol's kernel type and equations taken from the catalogue. The assistant reads it with
  **odum_reference** before explaining or drawing; people read the same entries on the
  **Reference** page (`/reference`). Money never goes to a heat sink: **add_loss** refuses a money
  storage, and the model summary does not ask for one.
- **Not yet**: calibration and Energese scripts as tools, and drawing a card's draft on the canvas
  before it is applied.

## 14. Storage and security

- **NFR-PRIV-001** Models are stored in this browser's IndexedDB and in files the user exports.
  Series fetched from data sources are cached there too (FR-DATA-001), never in the repository.
- **NFR-PRIV-002** No real observation data or private models are committed; `data/` and `private/`
  are git-ignored.
- **NFR-STO-001** IndexedDB schema changes are additive, versioned migrations.
- **NFR-STO-005** Works offline after the first load (service worker precaches every built file,
  including `gssk.wasm`).
- **NFR-SEC-001** The studio shares its origin, `sholtomaud.github.io`, with every other app
  published from the same account (the latex-emulator among them). The browser isolates by origin,
  not path, so any of those apps can read, change or delete the studio's IndexedDB, Web Storage and
  caches (ADR 0031).
- **NFR-SEC-002** While on a shared origin, the studio stores no secret: API keys stay in memory for
  the page and are never written to IndexedDB, Web Storage, Cache Storage or the password manager
  (ADR 0016, ADR 0031). Data-source keys follow the same rule (FR-DATA-004); an e2e test checks
  that a held key appears in neither Web Storage nor any IndexedDB store.
- **NFR-SEC-003** Every database, storage key and cache the studio creates is prefixed
  `gssk-studio`, and the studio never clears or deletes storage outside that prefix. Moving to an
  origin of its own is the planned fix (ADR 0031).

## 15. Technology and kernel

- TypeScript 7 strict, erasable syntax only, explicit `.ts` imports; Vite 8; Vitest; Playwright.
- Runtime dependencies: `monaco-editor` and `@tsrs/wasm`, for the code view only, at exact
  versions and loaded on demand (ADR 0013); latex-emulator, for the Write pane,
  pinned by commit and SHA-256 and loaded on demand (ADR 0035). Nothing else at runtime
  (ADR 0001).
- **NFR-KER-001** GSSK is vendored in `vendor/gssk/` from
  `energese-studio/GSSK-Giannantoni@dist`, pinned by commit and SHA-256 in `GSSK_PIN.json` (the
  same pin as budget-app, ADR 0002). The worker hashes the wasm before instantiating it and refuses
  a mismatch. Never edit `vendor/gssk/`; upgrade with `npm run gssk:update -- <dist-commit>` in its
  own PR.

## 16. Quality

- **Tests**: unit (model operations, checks, import/export, kernel JSON, geometry, scales, history,
  routes); kernel (every example and every symbol on the real kernel, determinism, snapshots of
  final states, pin refusal, K-1 status); e2e against the production build (shell, studio
  workflows, files, privacy, kernel self-test).
- **NFR-SEC-002** The e2e browser is installed Google Chrome, which takes Chrome's own security
  releases, not Playwright's pinned Chromium, with Chrome's sandbox on (Playwright's default
  turns it off). Only a run inside a container that Chrome cannot sandbox in sets
  `E2E_NO_SANDBOX=1`. Every e2e page reaches only the app's own origin: any other request is
  aborted and fails the test unless the test answers it itself, and a test checks that guard.
- **NFR-VER-001** The kernel is verified against answers that do not come from it
  (`tests/kernel/verification.test.ts`, [docs/verification/](docs/verification/README.md)):
  closed-form solutions (linear drain, steady fill, RC charging, logistic growth, threshold
  pour), Lotka–Volterra's invariant, mass balance at every step under every method, and an
  independent solver (SciPy DOP853) on a network using seven of the eight edge logics. Each
  method's observed order of accuracy is asserted (Euler 1, RK4 4, expm 6 on linear systems).
  Where the kernel falls short, the test pins today's behaviour and names a K- request.
- **NFR-VER-002** Every CI run writes the verification results as a report a paper can cite
  (issue #102): one row per check (id, requirement or K-number, method, dt, quantity, expected
  value and its source, observed value, tolerance, pass or fail), a header (kernel version,
  repository, commit and SHA-256, studio commit, date, Node.js), and a figure per analytic
  case. The `kernel report` job uploads `report.json`, `report.tex` (`article`, `booktabs`,
  `pgfplots`), `report.csv` (for a capsule's `tables/`) and `report.pdf`.
- **NFR-PERF-001** First-load JS ≤ 400 kB gzipped, excluding wasm (`npm run bundle-size`).
- **NFR-PERF-003** The code view's JS ≤ 1,100 kB gzipped, excluding `tsrs.wasm`; loaded on
  demand from `assets/code/`, never precached (ADR 0013).
- **NFR-PERF-004** The Write pane's JS (all of latex-emulator, with its editor, language worker and
  dictionaries) ≤ 2,200 kB gzipped; loaded on demand from `assets/write/`, never precached
  (ADR 0035, 0055).
- **NFR-PERF-002** The studio adds at most 10 % to the kernel's own stepping time for a run
  (sampling, manifest, diagnostics). Measured at M1: a 20-node chain, 100,000 Euler steps, 6.2 s
  in `runModel` against 6.4 s for the bare `GSSK_Step` loop — the cost is the kernel's (K-4).
- **NFR-A11Y-001** Palette, symbols and controls are keyboard-reachable buttons with accessible
  names; the chart has a table view; status is never colour alone.
- **CI** runs lint, typecheck, unit and kernel tests, the GSSK pin check, the build, the bundle
  budget and e2e against the built site served under `/<repo>/`.
- **Deployment**: GitHub Pages from the CI artefact on every push to `main` after build, test
  and e2e pass, and only while Pages' source is "GitHub Actions".

## 17. Kernel requests to GSSK (non-blocking)

- **K-1** `GSSK_Init` resolves a composite named as an edge end to its port, but rejects one named
  as `params.control_node` with `GSSK_ERR_SCHEMA_VIOLATION`. Request: resolve a composite control to
  its state member. Workaround: `toKernelModel` names the member (`tests/kernel/kernel.test.ts`
  pins the current behaviour and will fail when the kernel changes).
- **K-2** In `auto` mode, models with composites or limit logic return
  `GSSK_WARN_SOLVER_DIVERGENCE` on most steps. Request: document when the dual solver is expected to
  disagree, and expose why. Workaround: the examples use `rk4`; the result reports the steps where auto fell back to RK4.
- **K-3** `GSSK_GetErrorDescription` needs an instance, so an init failure has no message beyond
  its status. Request: an instance-free last-error string.
- **K-4** Per-step cost grows roughly with the square of the node count even under `euler`
  (pinned 5.3.0, Node 22: 1 storage ≈ 2 µs/step, 18 ≈ 64 µs, 50 ≈ 250 µs). Request: profile the
  per-step passes (quality accounting, reclassification) and skip those a model does not use.
  Until then long runs need progress and cancel (M2).
- **K-5** A control can read only a node's level Q. Odum's sensor reads a flow's rate J and
  drives a control from it (a flow-controlled switch or gate). Request: let `params.control_node`
  (or a new `params.control_edge`) name an edge whose current J is the control value.
  Until then a sensor displays and charts J only (FR-EDIT-010).
- **K-6** `GSSK_CalibrateGradient` returns success but stops far from the optimum: on the
  reservoir example, from rates 50 % off it halves the misfit and halts at the same wrong point
  after 50 or 500 iterations, where the app's own Levenberg–Marquardt over kernel runs recovers
  the true rates to three significant figures. Its forward sensitivity is Euler-integrated while
  the run uses `rk4`, which may give a gradient that does not match the model as run. Its
  observations also cross the boundary as C structs, which bakes wasm32 field offsets into the
  caller. Request: a gradient consistent with the run's method, and flat setters for
  observations. Until then calibration is in the app (ADR 0008).
- **K-7** In `auto` mode, any forcing (on a source or a flow) makes nearly every step return
  `GSSK_WARN_SOLVER_DIVERGENCE` (household example with a sine on its income: 1,180 of 1,200
  steps), while `rk4`, `expm` and `euler` run clean. The matrix-exponential side appears to hold
  the forcing constant across a step. Request: evaluate forcing within the expm step, or have
  auto choose RK4 for forced models, and say which it did. Until then the checks warn and
  recommend `rk4`.
- **K-8** `GSSK_EnsembleForecast` has no progress callback or cancel, and perturbs every run,
  so no member is the unperturbed run. Request: a chunked or cancellable ensemble, and an option
  to include the base run.
- **K-9** Transactions: priced counter-flows. The `exchange` node computes nothing (its outflows
  are 0 and no storage changes), and nothing outside quality accounting reads `coupled_edge`.
  Request, specified in full with acceptance tests in
  [docs/kernel/K-9-transactions.md](docs/kernel/K-9-transactions.md):
  - carrier `kind`, plus ISO 4217 `currency` or ISO 24165 `dti`;
  - a `price` edge logic computing J_money = P × J_goods, or a money-driven inverse, with P
    constant, from a node or forced;
  - payer exhaustion that stops the purchase and conserves money;
  - validation of pairs;
  - getters for price and coupling;
  - repair or deprecation of `exchange`.
- **K-10** `coupled_edge` naming an edge that does not exist is accepted silently. Request:
  reject it, and reject self-coupling and non-reciprocal coupling (K-9 KX-14).
- **K-12** A flow moves the same number out of its origin and into its target, whatever their
  carriers' units, and the kernel has no time unit. Request: read each carrier's UCUM unit and a
  model time unit, and either convert a flow between compatible units (kL out, ML in) or refuse
  incompatible ones at `GSSK_Init`. Until then the studio's checks (FR-TYP-002) make a scale
  difference across a flow an error, and block calibration on it (issue #62).
- **K-13** A `forcing` on a `switch` is accepted and drives the switch's held value, but the
  switch does not gate by it: it still passes k·Q whenever its sensor is above its threshold,
  so a switch's own on/off pattern is silently ignored. Request: let a forcing on a switch set
  its state (on while above its threshold, or 0.5), and consider a level mode passing
  level·k·Q for a partly-on switch. Workaround: `toKernelModel` wires the pattern in as a hidden
  forced constant sensor (ADR 0023); `tests/kernel/switch-pattern.test.ts` pins the current
  behaviour and will fail when the kernel changes.
- **K-14** A storage has no ceiling: its level is the integral of its flows, without bound, so a
  tank that refuses inflow when full, or a dam that spills its excess, can't be stated.
  Request: a storage capacity with a mode (`cap`: inflows throttled at the ceiling, with the
  refused amount reported and an upstream store keeping what it couldn't send; `spill`: the
  excess leaves by named overflow edges). Workaround: `toKernelModel` sends a ceiling as
  `subtract` logic against a hidden constant (ADR 0025): a spill's overflow flows take it with
  their own k, and a hard cap gets a hidden flow at k = 1/dt to a hidden sink holding what was
  refused. The level can pass the ceiling by up to about one step's inflow, and a hard cap's
  refused inflow has already left its origin, so an upstream storage is not credited back.

- **K-15** `expm` adds a `constant`-logic inflow outside the exponential, so a tank filled at a
  steady rate is integrated at first order: on dV/dt = 3 − 0.5V at dt = 0.1, `expm` is 0.06 off
  at t = 1 where RK4 is 7e-8 off and Euler 0.03 off. The same inflow written as `linear` from a
  source is exact to rounding. Request: integrate a constant inflow inside the exponential
  (augment the state with a unit column, or use φ₁(A·dt)). `tests/kernel/verification.test.ts`
  pins it.
- **K-16** `auto` keeps the `expm` result on any step where it agrees with RK4 within
  `solver_tolerance` (1e-6 relative). That test is per step, not per run, so a smaller step lets
  more first-order `expm` steps through: on the verification network (limit, interaction,
  subtract, reversible, ratio), `auto` is 2e-9 off the reference at dt = 0.01 but 3e-4 off at
  dt = 0.001. Shrinking the step makes the default method less accurate. Request: scale the
  acceptance test with the step (a local error per unit time), or fall back to RK4 for
  nonlinear logic, and report which steps used which. Until then the studio's examples use
  `rk4`; `tests/kernel/verification.test.ts` pins it.
- **K-17** No logic computes a flow as a power of a level, so Torricelli's law for a tank
  draining through an orifice, Q = Cd·a·√(2gh), can't be stated, nor any other power law
  (Manning's equation for a channel, a weir's h^1.5). Request: a `power` logic,
  F = k·Q_origin^n, with n a parameter, integrated by RK4 and linearised by `expm` as `limit`
  is. Until then the cistern example drains linearly, and its worksheet shows how to tell the
  two laws apart from measurements.
- **K-18** The quality accounting pass does not follow Odum's emergy algebra: used energy to a
  heat sink carries quality, sources' transformities add unweighted by flow, node-level
  `replicate` is ignored, and a feedback loop counts twice. It agrees only on flows out of a
  source. Request, with the measured differences and acceptance tests, in
  [docs/kernel/K-18-emergy-algebra.md](docs/kernel/K-18-emergy-algebra.md). Until then the
  studio computes emergy with its own oracle (ADR 0046); `tests/kernel/emergy-algebra.test.ts`
  pins the kernel's figures and will fail when they change.
- **K-19** No scheduled transfer of a storage's balance: settling a bill (move exactly what a
  storage holds, at an instant, on given dates) needs a forced rate of 1/dt over a window of
  steps, which leaves a residue and stiffens the run, and no logic prices a flow by blocks of what
  has flowed this period. Request: a scheduled `transfer` event (origin balance → target, on a
  list of times), and a block-price logic. Until then billed transactions use the window (ADR 0032) and a tiered tariff accrues at its first block's price in the run.

## 18. Repository layout

See [AGENTS.md](AGENTS.md#layout).

## 19. Milestones

| ID  | Scope                                                                                                                                              | Status                                           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| M0  | Foundation: spec, ADRs, pinned kernel in a worker, app shell, CI, offline, CSP                                                                     | done                                             |
| M1  | Editor and runs: palette, wiring, gates, boundaries, inspector, checks, undo, results, playback                                                    | done                                             |
| M2  | Run progress and cancel, multi-select, copy/paste, align, SVG/PNG diagram export, run comparison, sensor                                           | done                                             |
| M3  | Observations and fitness (§11)                                                                                                                     | done                                             |
| M4  | Calibration and sensitivity (§12)                                                                                                                  | done                                             |
| M5  | Forcing functions and ensembles (§12)                                                                                                              | done                                             |
| M6  | Opt-in services: live data sources, AI run write-up, report/PDF export (§13)                                                                       | planned                                          |
| M7a | Zoom groups: pack and unpack symbols, nested, with combined flows (§6.1)                                                                           | done                                             |
| M7b | Building blocks: packed groups saved as cited, tested blocks with typed ports, from a library repository (ADR 0017); unpacking built-in composites | studio part done; library and composites to come |
| M8  | Energese SDK: builder, constructs, code generation, round trip (§9.1); code view (ADR 0013)                                                        | done                                             |
| M9  | Repeatability index and an embeddable model viewer (docs/architecture.md)                                                                          | planned                                          |
| M10 | Publishing: GitHub and Zenodo through a token proxy (ADR 0014)                                                                                     | planned                                          |
| M11 | Article editing: latex-emulator embedded as web components, figures and tables bound to runs, pdflatex in CI (ADR 0035)                            | planned                                          |
| M12 | Assistant: chat that edits through the app's operations as cards to apply; local model first; inputs it sets are marked (ADR 0016)                 | done; a live model and a hosted API still to try |
| M13 | Energetic types (§5.5) and transactions (§5.6); priced counter-flows when the kernel has K-9                                                       | done; pricing waits on K-9                       |

## 20. Open questions

1. Should the studio offer the kernel's adaptive DOPRI5 stepping (`GSSK_StepAdaptive`) as a method?
2. Units: carriers declare units in the kernel schema; should the chart split axes by unit
   (small multiples) rather than sharing one?
3. Is "Receiver" the right Odum name for `loop_limited`, or should it be "Self-limiting receptor"?
4. Carrier supertypes and subtypes (issue #29): decide them by dimensional analogy (same UCUM
   dimension and conservation law: water kL and oil L; AUD and BTC), with `kind` as the coarse
   supertype? Energy carriers all reduce to joules but differ in transformity, so transformity may
   need to be part of the type. And does a subtype change behaviour (a flow of oil into a "fuel"
   storage) or only grouping and packed-group totals (§6.1)?
5. Money (issue #72, ADR 0021, ADR 0053): should the fiat default, when a model names no currency,
   follow the browser's locale, with EUR as the fallback? Should a rate's timing (spot, or an average over a step) be part of the model, or
   only of reporting? Until a kernel carries priced counter-flows (K-9), conversion is for
   reporting and Checks only.

## 21. Glossary

- **Q** — a node's quantity (state). **J** — a flow's rate. **k** — an edge's rate coefficient.
- **Work gate** — Odum's interaction symbol on a flow: the flow is multiplied by its control's Q.
- **Composite** — a node type the kernel expands into several members at load.
- **Manifest** — the record of how a run was produced.
