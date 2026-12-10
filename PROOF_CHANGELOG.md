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

## 2026-12-10T07:51:58Z — `c5372c3` (PASS)

- **Commit:** `c5372c3`
- **Timestamp:** `2026-12-10T07:51:58Z`
- **Proof Lock Root SHA-256:** `64580c8c144bdd53fda31e6aebcaf651a9a40abfab026b2b9a82e7463dd671d2`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging main into #72: flows.test.ts and flows.spec.ts changed (money is Fiat money and Crypto); money.test.ts and money.spec.ts added
- **Previous Attestation:** `7e1bffed76df31549cf1d9ae71a83095b43d9d0e3a5144e191ebf5e0080c5183`
- **Attestation SHA-256:** `1d1830b2742bdd9bfc0b7602408a1e1ace24ba5c6f9f65fa4bfea578ab289ddb`

## 2026-12-10T19:00:11Z — `0ccd60b` (PASS)

- **Commit:** `0ccd60b`
- **Timestamp:** `2026-12-10T19:00:11Z`
- **Proof Lock Root SHA-256:** `718ccfe85131ed56ad354ad78571300234bb23be258d2679198dc7d30c1e3b7a`
- **Verdict:** `PASS`
- **Summary:** Re-seal after merging main (#85 stale-build tests) into #72
- **Previous Attestation:** `1d1830b2742bdd9bfc0b7602408a1e1ace24ba5c6f9f65fa4bfea578ab289ddb`
- **Attestation SHA-256:** `91e7afac28681eb0fc5f84a5eb66a727a2d6d216ff73974cb948667c22afbb61`
