# Architecture decisions

| ADR                                                             | Decision                                                                                        |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [0001](0001-budget-app-foundation.md)                           | Build on budget-app's foundation: no framework, no runtime deps                                 |
| [0002](0002-shared-gssk-pin.md)                                 | Vendor the same SHA-256-pinned GSSK build as budget-app                                         |
| [0003](0003-the-diagram-is-the-model.md)                        | The saved file is a GSSK model; every symbol is a native kernel type                            |
| [0004](0004-whole-runs-in-a-worker.md)                          | Whole runs in a worker, then playback                                                           |
| [0005](0005-no-network-in-v1.md)                                | No network in v1; services later, opt-in and per call                                           |
| [0006](0006-importing-gssk-dia.md)                              | Import gssk-dia models, listing every change                                                    |
| [0007](0007-svg-editor-and-chart-in-house.md)                   | The diagram editor and the chart are in-house SVG                                               |
| [0008](0008-calibration-in-the-app.md)                          | Calibration and sensitivity in the app, over kernel runs                                        |
| [0009](0009-forcing-and-ensembles.md)                           | Forcing in the kernel's schema; ensembles in one kernel call                                    |
| [0010](0010-zoom-groups-are-a-view.md)                          | Zoom groups are a view; the kernel runs every symbol                                            |
| [0011](0011-json-is-canonical-code-is-a-builder.md)             | The JSON is canonical; code and the diagram are builders                                        |
| [0012](0012-gssk-is-general-energese-is-a-language.md)          | GSSK is general; Energese is one language on it                                                 |
| [0013](0013-code-view-tsrs-and-monaco.md)                       | The code view: tsrs and Monaco, self-hosted, loaded on demand                                   |
| [0014](0014-services-through-a-token-proxy.md)                  | Proposed: publishing services through a stateless token proxy                                   |
| [0015](0015-energetic-types-follow-standards.md)                | Energetic types use international standards, not house names                                    |
| [0016](0016-assistant-edits-through-the-apps-own-operations.md) | The assistant edits through the app's own operations, marking every number it sets              |
| [0017](0017-a-library-of-building-blocks.md)                    | Accepted: a library of reusable, cited, checked blocks in its own repository                    |
| [0018](0018-interactions-are-production-processes.md)           | An interaction is a production process: one chevron, its pathways as flows                      |
| [0019](0019-loose-flows-are-diagram-data.md)                    | A flow not yet connected is diagram data                                                        |
| [0020](0020-parameter-uncertainty-and-model-comparison.md)      | Parameter uncertainty and model comparison for calibrated models                                |
| [0022](0022-unit-errors-block-fitting.md)                       | Unit and dimension errors block fitting, not running                                            |
| [0021](0021-money-is-fiat-or-crypto.md)                         | Money is fiat or crypto, its currency chosen on the flow; rates are a model table               |
| [0023](0023-switch-patterns-reach-the-kernel-as-a-sensor.md)    | A switch's on/off pattern is its forcing, sent to the kernel as a sensor                        |
| [0024](0024-forcing-on-a-flow-is-deprecated.md)                 | Forcing on a flow is deprecated: draw what drives it                                            |
| [0025](0025-storage-capacity-kinds.md)                          | A storage's capacity kind: hard cap, spill or unbounded                                         |
| [0026](0026-calibrate-more-than-rates.md)                       | Calibration fits any input by its provenance key, with bounds and a hold-out                    |
| [0027](0027-choose-an-input-shape-by-aic.md)                    | An input's shape is chosen by fitting each waveform and ranking by AIC                          |
| [0028](0028-import-sdmx-csv-files.md)                           | Public data arrives as a downloaded SDMX-CSV file, read by its periods                          |
| [0029](0029-control-lines-are-diagram-objects.md)               | A control line is an object: drawn, selected, reshaped and deleted                              |
| [0030](0030-flows-in-and-out-chart-as-pulses.md)                | Flows in and out are charted as pulses per period, on their own axis                            |
| [0031](0031-apps-on-a-shared-origin-share-storage.md)           | Apps on one Pages origin share storage: the studio keeps no secret there                        |
| [0035](0035-latex-emulator-is-the-article-engine.md)            | latex-emulator is the article engine, embedded as pinned web components                         |
| [0053](0053-validate-against-published-figures-from-photos.md)  | Validate against published figures: photo cases, and images sent to the assistant after consent |
