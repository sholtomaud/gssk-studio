/**
 * The physiological building blocks (issue #44): each is checked on the
 * pinned kernel to `fitted`, every input has a source, each says who its
 * sources studied and which measures can calibrate it, and the files are
 * what blocks/physio/build.ts builds.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { physioBlocks } from '../../blocks/physio/build.ts';
import { parseBlock, unsourcedInputs, type Block } from '../../src/model/blocks.ts';
import { checkBlock } from '../../src/sim/block-check.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel, root } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const fileOf = (b: Block) => {
  const name = b.id.split('/').pop()!;
  return new URL(`blocks/physio/${name}/${name}.gssk-block.json`, root);
};

describe.each(physioBlocks().map((b) => [b.name, b] as const))('%s (issue #44)', (_, built) => {
  it('is the file the build script writes', () => {
    const text = readFileSync(fileOf(built), 'utf8');
    expect(JSON.parse(text)).toEqual(JSON.parse(JSON.stringify(built)));
    expect(parseBlock(text).notes).toEqual([]);
  });

  it('reaches fitted on the pinned kernel, with a source for every input', async () => {
    const { block } = parseBlock(readFileSync(fileOf(built), 'utf8'));
    const r = await checkBlock(kernel, block);
    expect(r.errors).toEqual([]);
    expect(r.tests.map((t) => [t.id, t.pass])).toEqual(block.tests!.map((t) => [t.id, true]));
    expect(r.trust).toBe('fitted');
    expect(unsourcedInputs(block)).toEqual([]);
  });

  it('cites its sources, says who they studied, and claims no clinical validity', () => {
    expect(built.references?.length).toBeGreaterThan(0);
    expect(built.population).toBeTruthy();
    expect(JSON.stringify(built)).not.toMatch(/clinically valid|diagnos/i);
    // Values not checked against the papers are assumptions, never cited data.
    for (const p of Object.values(built.provenance)) expect(p.by).not.toBe('data');
  });

  it('declares the measures that can calibrate it, each on something in it', () => {
    expect(built.measures?.length).toBeGreaterThan(0);
    const ids = new Set(built.nodes.map((n) => n.id));
    for (const m of built.measures!) {
      const target = m.target.startsWith('node:') ? m.target.split(':')[1]! : m.target;
      expect(ids.has(target)).toBe(true);
    }
  });
});
