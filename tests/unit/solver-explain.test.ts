import { describe, expect, it } from 'vitest';
import type { StudioModel } from '../../src/model/types.ts';
import { fastDrains, niceStepBelow, validate } from '../../src/model/validate.ts';
import { blowUpCauses, explainRun, fallbackReasons } from '../../src/sim/explain.ts';
import type { RunResult } from '../../src/sim/run.ts';

/** A storage drained at rate k: stiff when k·dt is large. */
function drain(k: number, dt: number): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Drain' },
    config: { t_start: 0, t_end: 10, dt, method: 'rk4' },
    nodes: [
      { id: 'tank', type: 'storage', value: 10, visual: { x: 0, y: 0, label: 'Tank' } },
      { id: 'heat', type: 'sink', value: 0, visual: { x: 0, y: 0 } },
    ],
    edges: [{ id: 'out', origin: 'tank', target: 'heat', logic: 'linear', params: { k } }],
    _diagram: { boundaries: [] },
  };
}

function result(over: Partial<RunResult['diagnostics']>, steps = 100): RunResult {
  return {
    manifest: {
      kernelVersion: 'x',
      kernelSha256: 'x',
      modelHash: 'x',
      method: 'auto',
      t_start: 0,
      t_end: 10,
      dt: 0.1,
      steps,
      samples: 2,
      seed: '1',
      assumedInputs: 0,
      rk4FallbackSteps: over.fallbackSteps ?? 0,
      stepsTaken: steps,
    },
    times: new Float64Array([0, 10]),
    nodes: [],
    flows: [],
    final: {},
    diagnostics: {
      solverConfident: false,
      fallbackSteps: 0,
      firstFallbackT: null,
      fallbackSpans: [],
      blowUp: null,
      maxConservationError: 0,
      ...over,
    },
    elapsedMs: 1,
  };
}

describe('solver explanations (issue #36)', () => {
  it('warns before running when the step is coarse for the fastest drain', () => {
    expect(validate(drain(0.5, 0.1)).filter((i) => i.code === 'stiff')).toEqual([]);
    const [w] = validate(drain(50, 1)).filter((i) => i.code === 'stiff');
    expect(w).toMatchObject({ severity: 'warning', ref: { kind: 'edge', id: 'out' } });
    expect(w!.message).toMatch(
      /drains “Tank” at k = 50.*50× its time scale.*step of 0\.02 or less/
    );
    expect(fastDrains(drain(50, 1))).toEqual([{ edge: 'out', storage: 'tank', k: 50 }]);
  });

  it('rounds a suggested step down to 1, 2 or 5 × 10ⁿ', () => {
    expect(niceStepBelow(0.02)).toBe(0.02);
    expect(niceStepBelow(0.0333)).toBe(0.02);
    expect(niceStepBelow(0.7)).toBeCloseTo(0.5, 12);
    expect(niceStepBelow(1)).toBe(1);
  });

  it('names forcing, composites and limits as why auto falls back', () => {
    const m = drain(0.1, 0.1);
    expect(fallbackReasons(m)).toEqual([]);
    m.edges[0]!.forcing = { waveform: 'sine', v0: 0.1, v1: 0.05, period: 12 };
    m.edges.push({ id: 'cap', origin: 'tank', target: 'heat', logic: 'limit', params: { k: 1 } });
    const r = fallbackReasons(m).join('\n');
    expect(r).toMatch(/“out” is forced.*K-7/);
    expect(r).toMatch(/“cap” uses composite or limit logic.*K-2/);
  });

  it('puts a stiff drain first among blow-up causes, with a step to use', () => {
    const m = drain(50, 1);
    expect(blowUpCauses(m)[0]).toMatch(
      /“out” drains “Tank” at k = 50, so k·dt = 50.*0\.02 or less/
    );
    const x = explainRun(
      result({ blowUp: { step: 7, t: 7, nodes: ['tank'], flows: [], lastGoodT: 6 } }, 10),
      m
    );
    expect(x.label).toBe('Blew up at t = 7 in “Tank”');
    expect(x.summary).toMatch(/up to t = 6/);
    expect(x.fixes[0]).toMatchObject({ label: 'Use step 0.02', config: { dt: 0.02 } });
    expect(x.fixes[1]).toMatchObject({ label: 'Halve the step', config: { dt: 0.5 } });
  });

  it('says a fallback on every step plainly', () => {
    const x = explainRun(result({ fallbackSteps: 100, firstFallbackT: 0.1 }), drain(0.1, 0.1));
    expect(x.label).toBe('Auto used RK4 on every step');
    expect(x.summary).toMatch(/first at t = 0\.1/);
  });
});
