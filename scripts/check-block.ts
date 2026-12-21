#!/usr/bin/env node
/**
 * Check building block files on the pinned kernel (ADR 0017), as the block
 * library's CI does: node scripts/check-block.ts [--stamp] <file.gssk-block.json>…
 *
 * Fails when a block has an input with no source, a test that misses its
 * fitness, or declares a trust level its checks do not reach. With --stamp
 * it writes what it found into each file's `checked`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { parseBlock, serialiseBlock, trustRank } from '../src/model/blocks.ts';
import { checkBlock } from '../src/sim/block-check.ts';
import { GsskKernel, type GsskPin } from '../src/sim/gssk.ts';

const root = new URL('../', import.meta.url);
const args = process.argv.slice(2);
const stamp = args.includes('--stamp');
const files = args.filter((a) => a !== '--stamp');
if (files.length === 0) {
  console.error('usage: node scripts/check-block.ts [--stamp] <file.gssk-block.json>…');
  process.exit(2);
}
const pin = JSON.parse(readFileSync(new URL('vendor/gssk/GSSK_PIN.json', root), 'utf8')) as GsskPin;
const buf = readFileSync(new URL('vendor/gssk/gssk.wasm', root));
const kernel = await GsskKernel.load(
  buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer,
  pin
);

let ok = true;
for (const file of files) {
  const { block, notes } = parseBlock(readFileSync(file, 'utf8'));
  const r = await checkBlock(kernel, block);
  const problems: string[] = [...notes];
  for (const e of r.errors) problems.push(`check: ${e.message}`);
  if (r.runProblem) problems.push(`run: ${r.runProblem}`);
  for (const t of r.tests) {
    if (t.error) problems.push(`test ${t.id}: ${t.error}`);
    for (const s of t.series) {
      if (s.error) problems.push(`test ${t.id}: ${s.error}`);
      else if (!t.pass) {
        const test = block.tests?.find((x) => x.id === t.id);
        const stat = test?.fitness.stat ?? 'rmse';
        problems.push(`test ${t.id}: ${s.target} ${stat} = ${s.stats?.[stat]}`);
      }
    }
  }
  for (const k of r.unsourced) problems.push(`no source: ${k}`);
  const declared = block.checked?.trust;
  if (declared && trustRank(declared) > trustRank(r.trust))
    problems.push(`declares ${declared}, reaches ${r.trust}`);
  const failed = r.unsourced.length > 0 || r.tests.some((t) => !t.pass) || problems.length > 0;
  ok &&= !failed;
  console.log(`${failed ? 'FAIL' : 'ok  '} ${block.id} ${block.version}: ${r.trust}`);
  for (const p of problems) console.log(`     ${p}`);
  if (stamp && !failed) {
    block.checked = {
      kernel: r.kernel.version,
      kernelSha256: r.kernel.sha256,
      trust: r.trust,
      at: new Date().toISOString(),
    };
    writeFileSync(file, serialiseBlock(block));
  }
}
if (!ok) process.exit(1);
