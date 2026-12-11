# Proof Attestation Changelog

Append-only cryptographic proof ledger. Each entry chains its attestation digest to the previous entry so editing or removing historical proof records breaks the chain. Entries before the SHA-384 migration are SHA-256 and stay verifiable; the chain cannot return to SHA-256 once it has moved on.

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

## 2026-12-11T07:21:09Z — `fdf1033` (PASS)

- **Commit:** `fdf1033`
- **Timestamp:** `2026-12-11T07:21:09Z`
- **Hash Algorithm:** `sha384`
- **Proof Lock Root SHA-384:** `8ade81a03c5938a3565f36ecfc2286330d8afefa93cb53a2f69e8db37add496349c171852233b8f56f1fd26af4da49e9`
- **Verdict:** `PASS`
- **Summary:** Issue #74: flow forcing deprecated with Convert; Seasonal river and Household budget draw their causes; forcing tests use a legacy fixture; run snapshot updated
- **Previous Attestation:** `db2259feebbe29a0bf8c214e898f70630b718156e854b6b6961dc2ea99545180`
- **Attestation SHA-384:** `98478564632276626fbe34e6d47e31a8a3427215cdcce95dd155480e6fe5d007a3122e119bca11dc03b9014852ec0631`

## 2026-12-11T07:46:59Z — `26c2924` (PASS)

- **Commit:** `26c2924`
- **Timestamp:** `2026-12-11T07:46:59Z`
- **Hash Algorithm:** `sha384`
- **Proof Lock Root SHA-384:** `9be2ae7f4884b679542e9dfa475c02c6c0f22c8a29063c143aed7ab4570b3108acc03f041cd7d5c1537d2dbe47589a6b`
- **Verdict:** `PASS`
- **Summary:** Issue #84: capacity kinds; new Rain tank, dam and wetland example adds a run snapshot and raises the example count in shell.spec
- **Previous Attestation:** `98478564632276626fbe34e6d47e31a8a3427215cdcce95dd155480e6fe5d007a3122e119bca11dc03b9014852ec0631`
- **Attestation SHA-384:** `de948217249a3fd4f6a0a4d4ea239f2a6f77d293052903eb8f2eab33452c9cfffac86719a9636325d0ca4d03116a73d7`
