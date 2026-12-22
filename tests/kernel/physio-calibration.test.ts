/**
 * The W′ balance worked example (issue #46, docs/examples/w-prime-calibration.md):
 * place the block, import a synthetic physio export with its sidecar,
 * calibrate critical power and W′0 with 95 % intervals, and predict the
 * next session. The export is synthetic, from CP = 230 W and W′0 = 16 kJ.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { nextPower, TRUE_CP, TRUE_W0 } from '../../scripts/make-physio-example.ts';
import {
  CalibrationSession,
  trajectories,
  type CalibrationResult,
} from '../../src/fit/calibrate.ts';
import { importMeasures, parseSidecar } from '../../src/fit/physio.ts';
import { blockHash, parseBlock, placeBlock } from '../../src/model/blocks.ts';
import { cloneModel, emptyModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel, root } from './helpers.ts';

const read = (p: string) => readFileSync(new URL(p, root), 'utf8');
const FIX = 'tests/fixtures/physio/critical-force-session';
const PARAMS = ['node:cp:value', 'edge:recover:params.k'];

let kernel: GsskKernel;
let model: StudioModel;
let fitted: CalibrationResult;

beforeAll(async () => {
  kernel = await loadKernel();
  const { block } = parseBlock(
    read('blocks/physio/w-prime-balance/w-prime-balance.gssk-block.json')
  );
  const me = emptyModel('My W′ balance');
  me.config = { t_start: 0, t_end: 1200, dt: 0.1, method: 'rk4' };
  me.metadata._time_unit = 's';
  const placed = placeBlock(me, block, { x: 300, y: 200 }, await blockHash(block));
  model = importMeasures(
    placed.model,
    read(`${FIX}.csv`),
    'critical-force-session.csv',
    parseSidecar(read(`${FIX}.provenance.json`))
  ).model;
  const cal = new CalibrationSession(kernel, model, PARAMS, 80);
  while (!cal.done) cal.advance(0);
  fitted = cal.result();
});

describe('W′ balance calibrated to a physio export (issue #46)', () => {
  it('maps the export’s columns to the block, each with its source', () => {
    expect(model.nodes.find((n) => n.id === 'power')!.forcing!.values!.length).toBe(121);
    expect(model._provenance!['node:power:forcing']).toMatchObject({
      by: 'data',
      series: 'power_W',
    });
    const obs = model._observations!;
    expect(obs).toHaveLength(1);
    expect(obs[0]).toMatchObject({ target: 'w_exp', unit: 'J' });
    expect(obs[0]!.source).toBe('physio (synthetic) · critical-force-session.csv');
  });

  it('recovers critical power and W′0, each inside its 95 % interval', () => {
    const [cp, k] = fitted.params!;
    expect(cp!.key).toBe('node:cp:value');
    expect(cp!.interval![0]).toBeLessThan(TRUE_CP);
    expect(cp!.interval![1]).toBeGreaterThan(TRUE_CP);
    expect(Math.abs(cp!.after - TRUE_CP)).toBeLessThan(5);
    // W′0 is 1/k.
    const w0 = 1 / k!.after;
    expect(1 / k!.interval![1]).toBeLessThan(TRUE_W0);
    expect(1 / k!.interval![0]).toBeGreaterThan(TRUE_W0);
    expect(Math.abs(w0 - TRUE_W0) / TRUE_W0).toBeLessThan(0.1);
    expect(fitted.fits[0]!.after.rmse).toBeLessThan(200);
    expect(fitted.sseAfter).toBeLessThan(fitted.sseBefore);
  });

  it('predicts how much of W′ the next session’s plan uses', () => {
    const next = cloneModel(fitted.model);
    next.config.t_end = 450;
    next.nodes.find((n) => n.id === 'power')!.forcing = nextPower();
    delete next._observations;
    const run = trajectories(kernel, next, ['w_exp']);
    const w = run.series.get('w_exp')!;
    const w0 = 1 / fitted.params![1]!.after;
    // The plan exhausts W′ (W′ expended reaches W′0) part-way through its second effort (150–240 s).
    const at = w.findIndex((x) => x >= w0);
    const tExhausted = run.times[at]!;
    expect(tExhausted).toBeGreaterThan(150);
    expect(tExhausted).toBeLessThan(240);
  });
});
