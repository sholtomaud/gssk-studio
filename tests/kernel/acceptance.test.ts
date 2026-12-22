/**
 * Acceptance on the real kernel (#58): the reservoir example, its runoff rate
 * knocked off, fails a set of criteria before calibration and passes them
 * after.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { evaluateAcceptance } from '../../src/fit/acceptance.ts';
import { CalibrationSession } from '../../src/fit/calibrate.ts';
import { addCriteria } from '../../src/model/acceptance.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type AcceptanceCriterion, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const by = { by: 'user' as const, at: '2026-12-21T00:00:00.000Z' };

function criteria(m: StudioModel): AcceptanceCriterion[] {
  const obsId = m._observations![0]!.id;
  return [
    {
      id: 'nse',
      name: 'NSE ≥ 0.9',
      active: true,
      by,
      kind: 'fit',
      obsId,
      statistic: 'nse',
      op: '>=',
      threshold: 0.9,
    },
    {
      id: 'pbias',
      name: '|PBIAS| ≤ 5 %',
      active: true,
      by,
      kind: 'fit',
      obsId,
      statistic: 'abs-pbias',
      op: '<=',
      threshold: 5,
    },
    {
      id: 'bounds',
      name: 'Reservoir 0–300',
      active: true,
      by,
      kind: 'bounds',
      target: 'reservoir',
      min: 0,
      max: 300,
    },
    { id: 'balance', name: 'Balance', active: true, by, kind: 'balance', tolerance: 1e-3 },
    {
      id: 'parsimony',
      name: 'At most 2 fitted',
      active: true,
      by,
      kind: 'parsimony',
      maxParams: 2,
    },
  ];
}

describe('acceptance on the kernel (#58)', () => {
  it('the reservoir fails its criteria before calibration and passes them after', async () => {
    const start = cloneModel(EXAMPLES[2]!.model);
    start.edges.find((e) => e.id === 'runoff')!.params.k = 1.6;
    const m = addCriteria(start, criteria(start));

    const before = evaluateAcceptance(m, await runModel(kernel, m));
    expect(before.accepted).toBe(false);
    const verdict = (r: typeof before, id: string) => r.results.find((x) => x.id === id)!.verdict;
    expect(verdict(before, 'nse')).toBe('fail');
    expect(verdict(before, 'pbias')).toBe('fail');

    const cal = new CalibrationSession(kernel, m, ['runoff', 'release']);
    while (!cal.done) cal.advance(Infinity);
    const r = cal.result();
    const after = evaluateAcceptance(r.model, await runModel(kernel, r.model), r);
    expect(after.results.map((x) => `${x.id}:${x.verdict}`)).toEqual([
      'nse:pass',
      'pbias:pass',
      'bounds:pass',
      'balance:pass',
      'parsimony:pass',
    ]);
    expect(after.accepted).toBe(true);
    for (const x of after.results) expect(x.from.length).toBeGreaterThan(10);
  });
});
