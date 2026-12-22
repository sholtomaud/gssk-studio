#!/usr/bin/env node
/**
 * Check vendor/latex-emulator/* against EMULATOR_PIN.json (ADR 0035): every
 * pinned file present with its hash, and no file that is not pinned.
 */
import { readFileSync } from 'node:fs';
import { hashTree, PIN_FILE } from './emulator-files.ts';

const DIR = 'vendor/latex-emulator';
const pin = JSON.parse(readFileSync(`${DIR}/${PIN_FILE}`, 'utf8')) as {
  repo: string;
  commit: string;
  sha256: Record<string, string>;
};
const actual = hashTree(DIR);
let ok = true;
for (const file of new Set([...Object.keys(pin.sha256), ...Object.keys(actual)])) {
  const want = pin.sha256[file];
  const got = actual[file];
  const status =
    got === undefined ? 'MISSING' : want === undefined ? 'UNPINNED' : got === want ? 'ok' : 'FAIL';
  if (status !== 'ok') {
    ok = false;
    console.log(`${status.padEnd(8)} ${file}`);
  }
}
console.log(
  `latex-emulator from ${pin.repo} @ ${pin.commit}: ${Object.keys(pin.sha256).length} files ${ok ? 'match' : 'DO NOT match'} the pin`
);
if (!ok) process.exit(1);
