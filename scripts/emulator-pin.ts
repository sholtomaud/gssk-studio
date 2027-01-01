#!/usr/bin/env node
/**
 * Write vendor/latex-emulator/EMULATOR_PIN.json: the commit the build came
 * from and the SHA-256 of every vendored file (ADR 0035), as GSSK_PIN.json
 * pins the kernel (NFR-KER-001). Run by scripts/emulator-update.sh.
 */
import { writeFileSync } from 'node:fs';
import { hashTree } from './emulator-files.ts';

const DIR = 'vendor/latex-emulator';
const pin = {
  repo: process.env.REPO ?? 'https://github.com/sholtomaud/latex-emulator',
  commit: process.env.COMMIT ?? '',
  build: 'npm run build:hosted',
  sha256: hashTree(DIR),
};
if (!/^[0-9a-f]{40}$/.test(pin.commit)) throw new Error('COMMIT must be a full commit SHA');
writeFileSync(`${DIR}/EMULATOR_PIN.json`, JSON.stringify(pin, null, 2) + '\n');
