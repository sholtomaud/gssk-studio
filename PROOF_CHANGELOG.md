# Proof Attestation Changelog

Append-only cryptographic proof ledger. Each entry chains its `attestationSha256` to the previous entry so editing or removing historical proof records breaks the chain.

## 2026-12-09T07:54:12Z — `c1c331e` (PASS)

- **Commit:** `c1c331e`
- **Timestamp:** `2026-12-09T07:54:12Z`
- **Proof Lock Root SHA-256:** `9870430123bc5347a42134503fa5fb2624174b4d98ba9174d5b5cfbd39bfc1c6`
- **Verdict:** `PASS`
- **Summary:** Initial seal for gssk-studio (issue #26): 42 test files and 16 harness paths, hash-only (Vitest tests, no count floors)
- **Previous Attestation:** `0000000000000000000000000000000000000000000000000000000000000000`
- **Attestation SHA-256:** `940302b969bb937b9c374fa6bea9a59e1908be04d58a5ea72542c31b53c7866b`

## 2026-12-09T23:17:54Z — `399b5e8` (PASS)

- **Commit:** `399b5e8`
- **Timestamp:** `2026-12-09T23:17:54Z`
- **Proof Lock Root SHA-256:** `1c5ba4a47dd0e857ffcdc731107ff06d61ee79595e0b5520fd9b5eb88cdb38bf`
- **Verdict:** `PASS`
- **Summary:** Re-seal: tests changed on main by #27, #28, #30, #41 and #42 without a re-seal; add tests for flow types (#29)
- **Previous Attestation:** `940302b969bb937b9c374fa6bea9a59e1908be04d58a5ea72542c31b53c7866b`
- **Attestation SHA-256:** `10a9ec8f6232389b7eaa60cd7da01f4e72974ebc13d4a172630bb5c2e9f81c60`

## 2026-12-09T23:23:19Z — `8dad3a6` (PASS)

- **Commit:** `8dad3a6`
- **Timestamp:** `2026-12-09T23:23:19Z`
- **Proof Lock Root SHA-256:** `ba856f712da3e4929133c23384ad99f023441dc04a841010efc7017db3c4ab3b`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging main (#48): add tests for parameter uncertainty and model comparison (#45)
- **Previous Attestation:** `10a9ec8f6232389b7eaa60cd7da01f4e72974ebc13d4a172630bb5c2e9f81c60`
- **Attestation SHA-256:** `8b412e06ecfeda0e22e2a2fff2fe77a9d8a8d6634138703874e4a1187121cfeb`

## 2026-12-10T06:43:28Z — `55a0944` (PASS)

- **Commit:** `55a0944`
- **Timestamp:** `2026-12-10T06:43:28Z`
- **Proof Lock Root SHA-256:** `89d2ac49b1bb729a03c58d03a4479c3d198d5b9f758b3907722179967e77c77a`
- **Verdict:** `PASS`
- **Summary:** Add tests for source background colour and input-origin marks (#73): tests/unit/input-origin.test.ts, tests/e2e/inputs.spec.ts
- **Previous Attestation:** `8b412e06ecfeda0e22e2a2fff2fe77a9d8a8d6634138703874e4a1187121cfeb`
- **Attestation SHA-256:** `2a4e59e43452731b34e89e788b7c866c1eb7bb4e159b984524cd9df46f8dc7cf`

## 2026-12-10T07:06:55Z — `35eca97` (PASS)

- **Commit:** `35eca97`
- **Timestamp:** `2026-12-10T07:06:55Z`
- **Proof Lock Root SHA-256:** `353d8c2529fa4717276c1578a57a69a23b041e9166aac34db1e782be47091f78`
- **Verdict:** `PASS`
- **Summary:** Seal the backup tests #68 adds (tests/unit/backup.test.ts, tests/e2e/backup.spec.ts) on top of main's lock; no sealed file changes.
- **Previous Attestation:** `2a4e59e43452731b34e89e788b7c866c1eb7bb4e159b984524cd9df46f8dc7cf`
- **Attestation SHA-256:** `7e1bffed76df31549cf1d9ae71a83095b43d9d0e3a5144e191ebf5e0080c5183`

## 2026-12-10T07:53:52Z — `f66faea` (PASS)

- **Commit:** `f66faea`
- **Timestamp:** `2026-12-10T07:53:52Z`
- **Proof Lock Root SHA-256:** `732c181e1db7af8217dece27c1cfc23665e2005b5f0a40e0e5fa91d34be674d3`
- **Verdict:** `PASS`
- **Summary:** Issue #71 after merging main (#73, #68): switch-pattern tests, shell.spec.ts expects 11 examples, run snapshot gains fridge and water-week (allow-test-change, allow-harness-change).
- **Previous Attestation:** `7e1bffed76df31549cf1d9ae71a83095b43d9d0e3a5144e191ebf5e0080c5183`
- **Attestation SHA-256:** `9571dddf736e5a6f5cbfa61128bc89220570d27aae00d030bcc2392d3b6a6b9d`

## 2026-12-10T07:54:45Z — `e519d55` (PASS)

- **Commit:** `e519d55`
- **Timestamp:** `2026-12-10T07:54:45Z`
- **Proof Lock Root SHA-256:** `55e15d52987bc0399b2266af3076280a300fbe464f99841180e10403387958ba`
- **Verdict:** `PASS`
- **Summary:** Issue #71: kernel request renumbered K-12 to K-13 (PR 83 holds K-12); comment-only change in tests/kernel/switch-pattern.test.ts.
- **Previous Attestation:** `9571dddf736e5a6f5cbfa61128bc89220570d27aae00d030bcc2392d3b6a6b9d`
- **Attestation SHA-256:** `fa38ec579ba7810e9e5b357063c4d01ccb5aff10947cebed4cccd616836adfdd`

## 2026-12-10T19:00:18Z — `c02bbde` (PASS)

- **Commit:** `c02bbde`
- **Timestamp:** `2026-12-10T19:00:18Z`
- **Proof Lock Root SHA-256:** `0dbd94ae80563e5b52fb57a498ec77968d641019c7578d0cc05ceee67ad19e27`
- **Verdict:** `PASS`
- **Summary:** Issue #71: merge main (#85); seal its new stale-build tests alongside the switch-pattern changes.
- **Previous Attestation:** `fa38ec579ba7810e9e5b357063c4d01ccb5aff10947cebed4cccd616836adfdd`
- **Attestation SHA-256:** `417c766851337d04b9ded9d2915ff8dbcd07615422cc59f65f3c967dbd2240f6`

## 2026-12-10T19:09:58Z — `c487aa5` (PASS)

- **Commit:** `c487aa5`
- **Timestamp:** `2026-12-10T19:09:58Z`
- **Proof Lock Root SHA-256:** `d2494d4f49eff8e5b016eadd0aecd159aec4ddca08a25d011d45e75340ed246c`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging main (#81) for #62
- **Previous Attestation:** `417c766851337d04b9ded9d2915ff8dbcd07615422cc59f65f3c967dbd2240f6`
- **Attestation SHA-256:** `03fd1d6ef3a376d485073efc9223cb3c9c0850a537664bacc2576490567fae09`

## 2026-12-10T19:58:25Z — `b2655c3` (PASS)

- **Commit:** `b2655c3`
- **Timestamp:** `2026-12-10T19:58:25Z`
- **Proof Lock Root SHA-256:** `e7c6ba28774e4d80a6911317a77fd1159d41e66e61e778b00560e0745ca9dfdd`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging main (#62) into #72: flows.spec.ts merged with the unit checks, money tests extended
- **Previous Attestation:** `03fd1d6ef3a376d485073efc9223cb3c9c0850a537664bacc2576490567fae09`
- **Attestation SHA-256:** `db2259feebbe29a0bf8c214e898f70630b718156e854b6b6961dc2ea99545180`

## 2026-12-11T07:48:30Z — `69e14b4` (PASS)

- **Commit:** `69e14b4`
- **Timestamp:** `2026-12-11T07:48:30Z`
- **Proof Lock Root SHA-256:** `51144dfc8ebe7b89633198b053272e795bdaf4f144123ec22b51ff5f8a98947d`
- **Verdict:** `PASS`
- **Summary:** Re-seal with the agentic-uplift version CI pins (schema 1, SHA-256): the SHA-384 lock from a newer local CLI can't be read by the pinned proof-gate
- **Previous Attestation:** `db2259feebbe29a0bf8c214e898f70630b718156e854b6b6961dc2ea99545180`
- **Attestation SHA-256:** `e88eca37ee404115a28b3d7dd10aacfb0e057880da6278782e805800540c032f`

## 2026-12-13T23:05:07Z — `bd68788` (PASS)

- **Commit:** `bd68788`
- **Timestamp:** `2026-12-13T23:05:07Z`
- **Proof Lock Root SHA-256:** `10118c610f6fdd236853adf48b464bc1d4806309397950bca00b3dfc04e38d7d`
- **Verdict:** `PASS`
- **Summary:** Issue #32 part 1: new calibration tests (kernel and e2e) sealed
- **Previous Attestation:** `e88eca37ee404115a28b3d7dd10aacfb0e057880da6278782e805800540c032f`
- **Attestation SHA-256:** `e5c88142ead4de6ab11785e5a7ad5ba10d91e4c29ebb774699b0540cfab2f21a`

## 2026-12-14T07:21:11Z — `957b895` (PASS)

- **Commit:** `957b895`
- **Timestamp:** `2026-12-14T07:21:11Z`
- **Proof Lock Root SHA-256:** `7096a15f30c04e468bfe6df42406d259f2cc5a7c85ad548615c9034285e844e3`
- **Verdict:** `PASS`
- **Summary:** Choose an input's shape by fitting each waveform and ranking by AIC (#32, ADR 0027): new kernel and e2e tests.
- **Previous Attestation:** `e5c88142ead4de6ab11785e5a7ad5ba10d91e4c29ebb774699b0540cfab2f21a`
- **Attestation SHA-256:** `dc96e234619313cc66e55ccbfe550b951bbf4da144a6c4e5dc2dbb2c64df07ea`

## 2026-12-14T07:25:19Z — `21b1657` (PASS)

- **Commit:** `21b1657`
- **Timestamp:** `2026-12-14T07:25:19Z`
- **Proof Lock Root SHA-256:** `41fc91041cc59ef0992d529fc05e4275ebec94efec48e726f21df2b3ee49f44f`
- **Verdict:** `PASS`
- **Summary:** Give the shape-comparison e2e test the time its search needs.
- **Previous Attestation:** `dc96e234619313cc66e55ccbfe550b951bbf4da144a6c4e5dc2dbb2c64df07ea`
- **Attestation SHA-256:** `2cf0a0a5e2c7f682be7ec1c40480cdaefd115bd7f21718284e84a241871a187a`

## 2026-12-14T07:44:29Z — `988d41a` (PASS)

- **Commit:** `988d41a`
- **Timestamp:** `2026-12-14T07:44:29Z`
- **Proof Lock Root SHA-256:** `ff279aae5bcbc442816597528a5dfb55ddc80b11d1143dd47c3216c0ded536eb`
- **Verdict:** `PASS`
- **Summary:** Import a downloaded SDMX-CSV file (ABS Data Explorer, Eurostat) as observations (#32, ADR 0028): new unit and e2e tests and a synthetic fixture.
- **Previous Attestation:** `2cf0a0a5e2c7f682be7ec1c40480cdaefd115bd7f21718284e84a241871a187a`
- **Attestation SHA-256:** `3f12da7ffadd7768add544c6482b93bf96e513a8f3da37254cd9b02c850e82d2`

## 2026-12-14T07:58:20Z — `b3862e0` (PASS)

- **Commit:** `b3862e0`
- **Timestamp:** `2026-12-14T07:58:20Z`
- **Proof Lock Root SHA-256:** `a830d4437555e65ffbe3e8c33ecff5063d6529af5ec179bb402cfe0a26ddf215`
- **Verdict:** `PASS`
- **Summary:** Household bills example calibrated end to end (#32): new kernel and e2e tests; the run snapshot gains the bills example and the shell test counts 13 examples.
- **Previous Attestation:** `3f12da7ffadd7768add544c6482b93bf96e513a8f3da37254cd9b02c850e82d2`
- **Attestation SHA-256:** `599be41fef7940470e544a81a989e01eb2bc0db53f3aced286a782b5040c7b88`

## 2026-12-14T19:32:06Z — `9983497` (PASS)

- **Commit:** `9983497`
- **Timestamp:** `2026-12-14T19:32:06Z`
- **Proof Lock Root SHA-256:** `457c69650c5797d6e77469a4328dddc0f7c93217dbe802f42282cd1521124d96`
- **Verdict:** `PASS`
- **Summary:** Add the kernel verification suite (#92): tests/kernel/verification.test.ts
- **Previous Attestation:** `599be41fef7940470e544a81a989e01eb2bc0db53f3aced286a782b5040c7b88`
- **Attestation SHA-256:** `b6b330f7ea32c41f196102f0ee6735a8641fcb4f4d16634a07bef6de23255fce`

## 2026-12-14T19:50:16Z — `86f5e75` (PASS)

- **Commit:** `86f5e75`
- **Timestamp:** `2026-12-14T19:50:16Z`
- **Proof Lock Root SHA-256:** `c8c8584fddbe2b02a3d4beff3af5d997de0085fd714755a58af123d13a9a2288`
- **Verdict:** `PASS`
- **Summary:** Toilet cistern example (#92): add tests/kernel/cistern.test.ts and tests/e2e/cistern.spec.ts; tests/e2e/shell.spec.ts counts 14 examples; run.test.ts snapshot gains the cistern
- **Previous Attestation:** `b6b330f7ea32c41f196102f0ee6735a8641fcb4f4d16634a07bef6de23255fce`
- **Attestation SHA-256:** `e0baa0a50d7b2c81f6bf438500a66f81e09b42f75cd848c1f154703b637dc7b4`

## 2026-12-15T19:41:33Z — `e0b009d` (PASS)

- **Commit:** `e0b009d`
- **Timestamp:** `2026-12-15T19:41:33Z`
- **Proof Lock Root SHA-256:** `b92da85e38dca678891856222979ab67a3b52640d61e2a17be963103d0a5f044`
- **Verdict:** `PASS`
- **Summary:** Issue #114: heat sinks stay outside the system boundary after Tidy, so the household test now expects tax and spending below the boundary instead of inside it.
- **Previous Attestation:** `e0baa0a50d7b2c81f6bf438500a66f81e09b42f75cd848c1f154703b637dc7b4`
- **Attestation SHA-256:** `0369d71c241fcb7467af2a47ef5933cbdbf06d29ef7da1990d3657f7eca7232b`

## 2026-12-17T20:55:08Z — `f1672aa` (PASS)

- **Commit:** `f1672aa`
- **Timestamp:** `2026-12-17T20:55:08Z`
- **Proof Lock Root SHA-256:** `153110df841caf686163c1ba5c3663d98ac8e117780a481e6ee1b0786211a617`
- **Verdict:** `PASS`
- **Summary:** Household budget pays its bills to payees outside the household boundary (not heat sinks), so the e2e test that unpacks it clicks the Landlord storage instead of the Rent heat sink.
- **Previous Attestation:** `0369d71c241fcb7467af2a47ef5933cbdbf06d29ef7da1990d3657f7eca7232b`
- **Attestation SHA-256:** `098f13df7a718f4205b541f9a66f9af51b26a4d05bced71d9c510213b8af8e81`

## 2026-12-21T12:29:28Z — `4e82058` (PASS)

- **Commit:** `4e82058`
- **Timestamp:** `2026-12-21T12:29:28Z`
- **Proof Lock Root SHA-256:** `d0ed9437ec2f83cf92b276a06bec29325cfb9375da11532743001f7af8a1ac11`
- **Verdict:** `PASS`
- **Summary:** Seal the capsule tests (#95): tests/unit/capsule.test.ts, tests/kernel/capsule.test.ts, tests/e2e/capsule.spec.ts; also seals pulses.spec.ts and flow-totals.test.ts, added on main by #120 without a re-seal
- **Previous Attestation:** `098f13df7a718f4205b541f9a66f9af51b26a4d05bced71d9c510213b8af8e81`
- **Attestation SHA-256:** `1044da9d5d298d357065dba796de94e06ad73583965002bf4cafc10a9e00a078`

## 2026-12-21T17:31:16Z — `5de726b` (PASS)

- **Commit:** `5de726b`
- **Timestamp:** `2026-12-21T17:31:16Z`
- **Proof Lock Root SHA-256:** `66795505aa4d0a5912dd5524a000b2652da35c3f7e8865e4b8a393970d5e0237`
- **Verdict:** `PASS`
- **Summary:** Seal the model card tests (#65): tests/unit/card.test.ts and tests/e2e/card.spec.ts
- **Previous Attestation:** `1044da9d5d298d357065dba796de94e06ad73583965002bf4cafc10a9e00a078`
- **Attestation SHA-256:** `a9adc4d2aeb2b671d7fe3f1d9eca88d51965fa0eeed8d17e18a2ebbe218270f8`

## 2026-12-22T20:39:24Z — `9d6ff27` (PASS)

- **Commit:** `9d6ff27`
- **Timestamp:** `2026-12-22T20:39:24Z`
- **Proof Lock Root SHA-256:** `86a94185bbe4b1b4030c997c5de8b61fd803de1aeaa9a12b2e09cbbd86adc429`
- **Verdict:** `PASS`
- **Summary:** Seal the archive tests (#69): tests/unit/archive.test.ts and tests/e2e/archive.spec.ts
- **Previous Attestation:** `a9adc4d2aeb2b671d7fe3f1d9eca88d51965fa0eeed8d17e18a2ebbe218270f8`
- **Attestation SHA-256:** `91926d998551dc36da7bd607528670dcec758e279d619faed73cd0b8e2707228`

## 2026-12-22T21:35:30Z — `5e97fa8` (PASS)

- **Commit:** `5e97fa8`
- **Timestamp:** `2026-12-22T21:35:30Z`
- **Proof Lock Root SHA-256:** `64c8b224a9303a53b2eb26d69354c6efcc6a4b008cc91322732e1d48c3b33854`
- **Verdict:** `PASS`
- **Summary:** Re-seal for #67, #79, #80: new example adds a run snapshot entry and the example count in shell.spec.ts goes to 15; new test files added, with those of the PRs below it in the merge order
- **Previous Attestation:** `91926d998551dc36da7bd607528670dcec758e279d619faed73cd0b8e2707228`
- **Attestation SHA-256:** `b0b22c577f2d526a58c7e8ca882504028fc0cf74b242a95222b478ad64b851fc`

## 2026-12-22T21:35:40Z — `8c36cac` (PASS)

- **Commit:** `8c36cac`
- **Timestamp:** `2026-12-22T21:35:40Z`
- **Proof Lock Root SHA-256:** `b1fd8bf29b7fc591084c09f5a261ec38fdf1663c23b521400797dfef9a4edf51`
- **Verdict:** `PASS`
- **Summary:** Kernel verification report (#102): verification.test.ts records a row per check (its assertions unchanged), ci.yml gains the kernel report job; adds tests/unit/verify-report.test.ts. Needs allow-test-change and allow-harness-change
- **Previous Attestation:** `b0b22c577f2d526a58c7e8ca882504028fc0cf74b242a95222b478ad64b851fc`
- **Attestation SHA-256:** `cd89e52a684d0fd78582d8265e9ea76a711092999754d5c52b6ec09fae81ac71`

## 2026-12-22T21:35:50Z — `2301cb2` (PASS)

- **Commit:** `2301cb2`
- **Timestamp:** `2026-12-22T21:35:50Z`
- **Proof Lock Root SHA-256:** `34807ae49471581b66eb681cd8afbc7eaaf8ec79b5fbeffbf00d63017da41c72`
- **Verdict:** `PASS`
- **Summary:** ADR 0033: connect-src gains ws://*.local:* for devices on the local network (issue #105); privacy.spec asserts the new list; adds the Bluetooth and Wi-Fi tests. Needs allow-test-change and allow-harness-change
- **Previous Attestation:** `cd89e52a684d0fd78582d8265e9ea76a711092999754d5c52b6ec09fae81ac71`
- **Attestation SHA-256:** `c56cb8ead4dc524ef7d9526620a7f19fdaa30d92dfbc14a0896363a825711de8`

## 2026-12-22T21:36:21Z — `d4e8a0f` (PASS)

- **Commit:** `d4e8a0f`
- **Timestamp:** `2026-12-22T21:36:21Z`
- **Proof Lock Root SHA-256:** `4e05cff3d99f9090af679fc9f3da5f54ec453f8f2ed5133cc341ba0b8caf72d6`
- **Verdict:** `PASS`
- **Summary:** Keyless data sources (#55): privacy.spec lists the three new origins beside the devices' ws://*.local:*; new unit and e2e tests. Needs allow-test-change
- **Previous Attestation:** `c56cb8ead4dc524ef7d9526620a7f19fdaa30d92dfbc14a0896363a825711de8`
- **Attestation SHA-256:** `8598a6d3f4a8ef9e9c446d77db47a99830f20226fa1d5e91fb13017971ed7436`

## 2026-12-22T21:37:40Z — `5f13ed5` (PASS)

- **Commit:** `5f13ed5`
- **Timestamp:** `2026-12-22T21:37:40Z`
- **Proof Lock Root SHA-256:** `9cfa86f783626cb2009f22ed5edee372490c9a75c4338f320717d4032370b75c`
- **Verdict:** `PASS`
- **Summary:** The Write pane (#96): package.json scripts, vite.config.ts and bundle-size.ts gain latex-emulator's vendored build and its own 1,800 kB budget; the other limits are unchanged. New unit and e2e tests. Needs allow-harness-change
- **Previous Attestation:** `8598a6d3f4a8ef9e9c446d77db47a99830f20226fa1d5e91fb13017971ed7436`
- **Attestation SHA-256:** `d7129c5a0438235f1d2c1dc1cd1b91085144e9978f5ce93dc50a60d2473d8aa2`

## 2026-12-22T22:35:13Z — `77dbda3` (PASS)

- **Commit:** `77dbda3`
- **Timestamp:** `2026-12-22T22:35:13Z`
- **Proof Lock Root SHA-256:** `c5cba7355951aa1974b396c655db93df29f51d84e1b6b8b9dc831ce0bba8e6c4`
- **Verdict:** `PASS`
- **Summary:** Generate docs/adr/index.md and src/code/sdk-types.json instead of committing them: package.json gains adr:index and prepare scripts; one new unit test. Needs allow-harness-change
- **Previous Attestation:** `d7129c5a0438235f1d2c1dc1cd1b91085144e9978f5ce93dc50a60d2473d8aa2`
- **Attestation SHA-256:** `682ab1f75ef784b4d5e4951bcae2c5afbf3fbde66a8a8b4c91acffc53082ccab`

## 2026-12-23T01:34:28Z — `de8d4de` (PASS)

- **Commit:** `de8d4de`
- **Timestamp:** `2026-12-23T01:34:28Z`
- **Proof Lock Root SHA-256:** `90a891ffc0af2981ddfbad28a5deaeef0795041881690567fed084b9bffca8f2`
- **Verdict:** `PASS`
- **Summary:** Zenodo upload (#69): privacy.spec and data-sources-keyless.test allow Zenodo's origins beside the others; new unit and e2e tests. Needs allow-test-change
- **Previous Attestation:** `682ab1f75ef784b4d5e4951bcae2c5afbf3fbde66a8a8b4c91acffc53082ccab`
- **Attestation SHA-256:** `4f703cfcaf9ec66284948763ad82add5a1378073cd5f37765dc63e8f676e7200`

## 2026-12-23T01:44:11Z — `9177efe` (PASS)

- **Commit:** `9177efe`
- **Timestamp:** `2026-12-23T01:44:11Z`
- **Proof Lock Root SHA-256:** `42b658361212d9f7d4ee16f4924d1f6c368aa5cc71026f78bceca1e90673cfb6`
- **Verdict:** `PASS`
- **Summary:** Photo validation (#157): seals its new unit and e2e tests, on top of the Zenodo upload (#69)
- **Previous Attestation:** `4f703cfcaf9ec66284948763ad82add5a1378073cd5f37765dc63e8f676e7200`
- **Attestation SHA-256:** `0258d6ed47177c18fcc9502bc2770a758198795dd36bbdf6be2bd4321f9a1e5a`

## 2026-12-23T01:44:35Z — `f830e3a` (PASS)

- **Commit:** `f830e3a`
- **Timestamp:** `2026-12-23T01:44:35Z`
- **Proof Lock Root SHA-256:** `1f40af125d2b8cd4c379b114ee538dc4c69d99aabdfe6e9783b87dc45c0de787`
- **Verdict:** `PASS`
- **Summary:** A paper's project folder (#97): ci.yml gains the job that compiles the papers in pdflatex; new unit, kernel and e2e tests. Needs allow-harness-change
- **Previous Attestation:** `0258d6ed47177c18fcc9502bc2770a758198795dd36bbdf6be2bd4321f9a1e5a`
- **Attestation SHA-256:** `cb816281a7e80d404b9579b543da8b630f3ac8f6c61371aad56eb06be81bfb0a`

## 2026-12-26T11:34:04Z — `f12b327` (PASS)

- **Commit:** `f12b327`
- **Timestamp:** `2026-12-26T11:34:04Z`
- **Proof Lock Root SHA-256:** `1f04b7b2eb710f66f171907f898ff23f094aab213ca183e93b42d7ded98f7e05`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging #158 into the paper project folder (#97): its ci.yml papers job, the generated SDK types and #158's tests
- **Previous Attestation:** `cb816281a7e80d404b9579b543da8b630f3ac8f6c61371aad56eb06be81bfb0a`
- **Attestation SHA-256:** `7a4f1a3281a9a980194b88867e4ad37fdba48713d2d60418018e65f77538a622`

## 2026-12-27T12:46:07Z — `6f193ec` (PASS)

- **Commit:** `6f193ec`
- **Timestamp:** `2026-12-27T12:46:07Z`
- **Proof Lock Root SHA-256:** `fd1a2234daf412de6ed7f6a28251b6aa36d026b6b5c03f056e99b68829192551`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging main (#163, #164) into the paper project folder (#97)
- **Previous Attestation:** `7a4f1a3281a9a980194b88867e4ad37fdba48713d2d60418018e65f77538a622`
- **Attestation SHA-256:** `ce9ee521f796764c7123c4560f8e19d6c175192a141b33d97e80aa0fc45d0710`

## 2026-12-27T12:47:06Z — `108c284` (PASS)

- **Commit:** `108c284`
- **Timestamp:** `2026-12-27T12:47:06Z`
- **Proof Lock Root SHA-256:** `41a27895718b7a7a0008511e91c00629de8e65245b85e2c31c94a63c5901b5cd`
- **Verdict:** `PASS`
- **Summary:** Re-seal the paper template (#98) on top of #159: its new unit and e2e tests, and the cistern paper in tests/kernel/papers.test.ts built from the template
- **Previous Attestation:** `ce9ee521f796764c7123c4560f8e19d6c175192a141b33d97e80aa0fc45d0710`
- **Attestation SHA-256:** `4d6d4612fc60abc19f05461e4e180bdfec0961b524bf82e1fbedae4c592e615a`

## 2026-12-30T22:55:22Z — `9847865` (PASS)

- **Commit:** `9847865`
- **Timestamp:** `2026-12-30T22:55:22Z`
- **Proof Lock Root SHA-256:** `5f635fe9534946b7bfb73af32950c4039ca4c8de84762d8c5aef5f00aafef44e`
- **Verdict:** `PASS`
- **Summary:** Re-seal the kernel pin after the GitHub organisation was renamed to energese-studio: only the repo address in GSSK_PIN.json changes
- **Previous Attestation:** `4d6d4612fc60abc19f05461e4e180bdfec0961b524bf82e1fbedae4c592e615a`
- **Attestation SHA-256:** `81c1de3cc539d79f0c5384b7df784b63e468e40b3882d9100ba7360aebc643d9`

## 2027-01-01T12:17:53Z — `a1bae01` (PASS)

- **Commit:** `a1bae01`
- **Timestamp:** `2027-01-01T12:17:53Z`
- **Proof Lock Root SHA-256:** `088cb4ee47db0b0b93bd4826075529e5721f1c2497433f6a65b2e9fb67ebb676`
- **Verdict:** `PASS`
- **Summary:** Write shows the whole latex-emulator (#169 to #171, ADR 0055): the Write e2e tests find the editor and preview in the app's iframe, vite serves its HTML in dev, and the Write budget is 2,200 kB
- **Previous Attestation:** `81c1de3cc539d79f0c5384b7df784b63e468e40b3882d9100ba7360aebc643d9`
- **Attestation SHA-256:** `db787cae64fc356b5d308cb785cb85b55abb873c09e423335d16cfa3464d50ce`

## 2027-01-01T12:22:58Z — `975d6c1` (PASS)

- **Commit:** `975d6c1`
- **Timestamp:** `2027-01-01T12:22:58Z`
- **Proof Lock Root SHA-256:** `3a78ef8c0fa9cde2d8b1d8418443d354f1435c80b4a29d1a6c511d61086ebc6f`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging main: the picture export test reads the paper's diagram from the Write pane, which now holds the whole latex-emulator (ADR 0055)
- **Previous Attestation:** `db787cae64fc356b5d308cb785cb85b55abb873c09e423335d16cfa3464d50ce`
- **Attestation SHA-256:** `8b7113df185f38a8799e52a33f92c7eb5b85484a9fa5cdf653deac5e46af93ba`

## 2027-01-02T09:55:52Z — `5bd8905` (PASS)

- **Commit:** `5bd8905`
- **Timestamp:** `2027-01-02T09:55:52Z`
- **Proof Lock Root SHA-256:** `0005376f12ccce6ef8d566f179f8212b89933706912e2d2aeff713d9dd19aa51`
- **Verdict:** `PASS`
- **Summary:** Write's figure buttons moved into a toolbar menu (issue #179): its specs open the menu, and new ones cover the room left to the paper, the studio's look and the page's own window
- **Previous Attestation:** `8b7113df185f38a8799e52a33f92c7eb5b85484a9fa5cdf653deac5e46af93ba`
- **Attestation SHA-256:** `397467f016f74eba55fd78ad0cef09ab7e970412b322eec89883edc89c771d9c`
