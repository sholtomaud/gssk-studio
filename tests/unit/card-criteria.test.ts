import { describe, expect, it } from 'vitest';
import { archiveEligibility } from '../../src/archive/eligibility.ts';
import { modelCard } from '../../src/card/card.ts';
import { MORIASI_2007 } from '../../src/fit/acceptance.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import { cloneModel, type AcceptanceCriterion, type StudioModel } from '../../src/model/types.ts';
import type { RunResult } from '../../src/sim/run.ts';

const kernel = { version: '5.3.0', sha256: 'a'.repeat(64) };
const generated = '2026-12-22T00:00:00.000Z';
const at = '2026-12-22T00:00:00.000Z';

function withCriteria(): StudioModel {
  const m = cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model);
  const obsId = m._observations![0]!.id;
  const fit = (
    id: string,
    over: Partial<Extract<AcceptanceCriterion, { kind: 'fit' }>>
  ): AcceptanceCriterion => ({
    id,
    name: id,
    active: true,
    by: { by: 'user', at, source: MORIASI_2007 },
    kind: 'fit',
    obsId,
    statistic: 'nse',
    op: '>=',
    threshold: 0.5,
    ...over,
  });
  m._acceptance = [
    fit('NSE ≥ 0.5', {}),
    fit('RMSE ≤ −1', { statistic: 'rmse', op: '<=', threshold: -1, by: { by: 'user', at } }),
    fit('Suggested, not approved', { active: false }),
  ];
  return m;
}

/** A run whose levels equal the observations exactly. */
async function perfectRun(m: StudioModel): Promise<RunResult> {
  const obs = m._observations![0]!;
  return {
    manifest: {
      kernelVersion: '5.3.0',
      kernelSha256: kernel.sha256,
      modelHash: await kernelHash(m),
      method: 'rk4',
      t_start: 0,
      t_end: 100,
      dt: 0.1,
      steps: 1000,
      samples: obs.times.length,
      seed: '1',
      assumedInputs: 0,
      rk4FallbackSteps: 0,
      stepsTaken: 1000,
    },
    times: Float64Array.from(obs.times),
    nodes: [
      {
        id: obs.target!,
        label: 'Reservoir',
        type: 'storage',
        holdsState: true,
        column: 0,
        values: Float64Array.from(obs.values),
      },
    ],
    flows: [],
    final: {},
    diagnostics: {
      solverConfident: true,
      fallbackSteps: 0,
      firstFallbackT: null,
      fallbackSpans: [],
      blowUp: null,
      maxConservationError: 0,
    },
    elapsedMs: 1,
  };
}

describe('the model card’s acceptance criteria (#58, #69)', () => {
  it('lists the active criteria with their verdicts on the latest run and their citations', async () => {
    const m = withCriteria();
    const card = await modelCard(m, { kernel, generated, runs: [await perfectRun(m)] });
    expect(card.criteria).toEqual([
      {
        id: 'NSE ≥ 0.5',
        statement: 'NSE ≥ 0.5',
        setBy: 'the author',
        citation: MORIASI_2007,
        result: 'pass',
      },
      { id: 'RMSE ≤ −1', statement: 'RMSE ≤ −1', setBy: 'the author', result: 'fail' },
    ]);
  });

  it('marks every criterion "not run" when there is no run of the model as it is', async () => {
    const m = withCriteria();
    const stale = await perfectRun(m);
    stale.manifest.modelHash = 'f'.repeat(64);
    const card = await modelCard(m, { kernel, generated, runs: [stale] });
    expect(card.criteria.map((c) => c.result)).toEqual(['not run', 'not run']);
  });

  it('feeds archiving: a failing or uncited criterion blocks it, and the cited pass is recorded', async () => {
    const m = withCriteria();
    const card = await modelCard(m, { kernel, generated, runs: [await perfectRun(m)] });
    const e = archiveEligibility(card, []);
    expect(e.eligible).toBe(false);
    expect(e.reasons).toContain('Criterion “RMSE ≤ −1” cites no published standard.');
    expect(e.reasons).toContain('Criterion “RMSE ≤ −1” fails.');
    expect(e.reasons.some((r) => r.includes('NSE ≥ 0.5'))).toBe(false);
    expect(e.standards).toEqual([{ criterion: 'NSE ≥ 0.5', citation: MORIASI_2007 }]);
  });
});
