import { describe, expect, it } from 'vitest';
import { callTool, TOOLS, type ToolContext } from '../../src/assistant/tools.ts';
import type { ForecastResult } from '../../src/fit/forecast.ts';
import { exampleById } from '../../src/model/examples/index.ts';
import { cloneModel } from '../../src/model/types.ts';

const band = (m: number) => ({
  median: [m, m + 1, m + 2],
  p05: [m - 2, m - 1, m],
  p25: [m - 1, m, m + 1],
  p75: [m + 1, m + 2, m + 3],
  p95: [m + 2, m + 3, m + 4],
});

describe('forecast tool (#64)', () => {
  it('is offered with a strict schema', () => {
    const t = TOOLS.find((x) => x.name === 'forecast')!;
    expect(t.parameters.required.sort()).toEqual(
      ['flows', 'holdout_from', 'horizon', 'samples', 'seed'].sort()
    );
  });

  it('forecasts without changing the draft, and quotes only the app’s figures', async () => {
    const draft = cloneModel(exampleById('reservoir')!.model);
    const seen: unknown[] = [];
    const ctx: ToolContext = {
      draft,
      steps: [],
      author: { provider: 'local', model: 'test-model' },
      forecast: async (_m, ids, cal, opts) => {
        seen.push({ ids, cal, opts });
        return {
          times: [0, 50, 100],
          dataEnd: 50,
          horizon: 100,
          series: [
            {
              target: 'reservoir',
              name: 'Gauge',
              parameter: band(10),
              prediction: band(10),
              noiseSd: 1,
              observed: { times: [], values: [] },
              coverage: { n: 5, inside90: 5, inside50: 3, fraction90: 1, fraction50: 0.6 },
            },
          ],
          manifest: {
            method: 'm',
            samples: 50,
            used: 50,
            failed: 0,
            seed: '3',
            sources: ['fitted parameters'],
            notIncluded: ['future inputs'],
            kernelVersion: '5',
            kernelSha256: 'x',
            modelHash: 'abc',
            params: ['edge:runoff:params.k'],
          },
        } satisfies ForecastResult;
      },
    };
    const r = await callTool(ctx, 'forecast', {
      flows: ['runoff'],
      horizon: 100,
      holdout_from: 50,
      samples: 50,
      seed: '3',
    });
    expect(r.ok).toBe(true);
    expect(seen).toEqual([
      { ids: ['runoff'], cal: { holdoutFrom: 50 }, opts: { seed: '3', horizon: 100, samples: 50 } },
    ]);
    expect(r.result).toMatchObject({
      dataEnd: 50,
      series: [
        {
          atDataEnd: { t: 50, median: 11, interval90: [9, 13] },
          atHorizon: { t: 100, median: 12, interval50: [11, 13] },
          heldOutCoverage: { fraction90: 1 },
        },
      ],
      includes: ['fitted parameters'],
      notIncluded: ['future inputs'],
    });
    expect(ctx.draft).toBe(draft);
    expect(ctx.steps).toEqual([]);
  });

  it('refuses unknown flows and contexts that cannot forecast', async () => {
    const draft = cloneModel(exampleById('reservoir')!.model);
    const base = { draft, steps: [], author: { provider: 'local', model: 't' } } as ToolContext;
    const args = { flows: ['nope'], horizon: null, holdout_from: null, samples: null, seed: null };
    expect((await callTool(base, 'forecast', args)).ok).toBe(false);
    expect((await callTool(base, 'forecast', { ...args, flows: ['runoff'] })).ok).toBe(false);
  });
});
