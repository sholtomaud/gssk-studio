import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { importMeasures, parseSidecar } from '../../src/fit/physio.ts';
import { blockHash, parseBlock, placeBlock } from '../../src/model/blocks.ts';
import { findGroup } from '../../src/model/groups.ts';
import { emptyModel } from '../../src/model/types.ts';

const root = new URL('../../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');
const W = 'blocks/physio/w-prime-balance/w-prime-balance.gssk-block.json';

async function placed() {
  const { block } = parseBlock(read(W));
  const m = emptyModel('Me');
  m.nodes.push({ id: 'power', type: 'source', value: 1, visual: { x: 0, y: 0 } });
  return placeBlock(m, block, { x: 400, y: 300 }, await blockHash(block));
}

const CSV = 't_s,power_W,w_prime_expended_J,notes_col\n0,300,0,1\n10,300,500,2\n20,100,900,3\n';
const SIDECAR = JSON.stringify({
  source: 'physio',
  exported_at: '2026-12-20T09:00:00Z',
  synthetic: true,
  columns: { w_prime_expended_J: { unit: 'J', description: 'Estimated' } },
});

describe('importing a physio export into a placed block (issue #46)', () => {
  it('reads the provenance sidecar', () => {
    expect(parseSidecar(SIDECAR)).toEqual({
      source: 'physio',
      exportedAt: '2026-12-20T09:00:00Z',
      synthetic: true,
      columns: { w_prime_expended_J: { unit: 'J', description: 'Estimated' } },
    });
    expect(() => parseSidecar('[]')).toThrow(/not a provenance sidecar/);
  });

  it('a placed block remembers its measures with the placed ids', async () => {
    const { model, groupId } = await placed();
    const measures = findGroup(model, groupId)!._block!.measures!;
    expect(measures.map((m) => m.target)).toEqual(['node:power_2:forcing', 'w_exp']);
  });

  it('maps each column by the block’s measures: a driver becomes a forcing, the rest observations', async () => {
    const { model } = await placed();
    const { model: next, notes } = importMeasures(model, CSV, 'session.csv', parseSidecar(SIDECAR));
    const power = next.nodes.find((n) => n.id === 'power_2')!;
    expect(power.forcing).toEqual({
      waveform: 'table',
      times: [0, 10, 20],
      values: [300, 300, 100],
      interpolation: 'step',
      extrapolation: 'hold',
    });
    expect(next._provenance?.['node:power_2:forcing']).toMatchObject({
      by: 'data',
      source: 'physio (synthetic) · session.csv',
      series: 'power_W',
      retrieved: '2026-12-20T09:00:00Z',
    });
    const obs = next._observations!;
    expect(obs.map((o) => [o.name, o.target, o.unit])).toEqual([
      ['w_prime_expended_J', 'w_exp', 'J'],
      ['notes_col', null, undefined],
    ]);
    expect(obs[0]!.source).toBe('physio (synthetic) · session.csv');
    expect(notes).toEqual(['notes_col: no measure of a placed block reads it; choose a target.']);
    // The original model is untouched, and nothing outside the block was driven.
    expect(model.nodes.find((n) => n.id === 'power_2')!.forcing!.times).toEqual([0, 60]);
    expect(next.nodes.find((n) => n.id === 'power')!.forcing).toBeUndefined();
  });

  it('works without a sidecar, saying where it came from by the file alone', async () => {
    const { model } = await placed();
    const { model: next } = importMeasures(model, CSV, 'session.csv', null);
    expect(next._observations![0]!.source).toBe('session.csv');
  });
});
