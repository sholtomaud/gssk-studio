/**
 * Identifiability on the real kernel (#63). In the reservoir example the
 * runoff is k · (the catchment's supply), and only the reservoir is observed,
 * so the runoff rate and the supply appear only as their product.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CalibrationSession } from '../../src/fit/calibrate.ts';
import { profileParam } from '../../src/fit/profile.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

const reservoir = (): StudioModel => cloneModel(EXAMPLES[2]!.model);
const RUNOFF = 'edge:runoff:params.k';
const SUPPLY = 'node:rain:value';
const RELEASE = 'edge:release:params.k';

describe('identifiability on the kernel (#63)', () => {
  it('flags the runoff rate and the catchment supply before fitting, as a pair acting together', () => {
    const cal = new CalibrationSession(kernel, reservoir(), [RUNOFF, SUPPLY, RELEASE]);
    const r = cal.screen();
    expect(r.stage).toBe('before');
    const f = r.flags.find((x) => x.kind === 'collinear');
    expect(f?.keys.sort()).toEqual([RUNOFF, SUPPLY].sort());
    expect(r.identifiable).toEqual([RELEASE]);
    expect(r.advice.join(' ')).toMatch(/Fix all but one/);
  });

  it('flags them again after fitting', () => {
    const m = reservoir();
    m.edges.find((e) => e.id === 'release')!.params.k = 0.03;
    const cal = new CalibrationSession(kernel, m, [RUNOFF, SUPPLY, RELEASE]);
    while (!cal.done) cal.advance(Infinity);
    const r = cal.result().identifiability!;
    expect(r.stage).toBe('after');
    const flagged = r.flags.filter((x) => x.keys.includes(RUNOFF) && x.keys.includes(SUPPLY));
    expect(flagged.length).toBeGreaterThan(0);
    expect(r.identifiable).not.toContain(RUNOFF);
    expect(r.identifiable).not.toContain(SUPPLY);
  });

  it('a well-posed fit has no flags', () => {
    const cal = new CalibrationSession(kernel, reservoir(), [RUNOFF, RELEASE]);
    expect(cal.screen().flags).toEqual([]);
  });

  it('the profile of an identifiable rate is bounded on both sides', () => {
    const p = profileParam(kernel, reservoir(), [RELEASE], RELEASE, { factor: 4, points: 9 });
    expect(p.bounded).toEqual({ lo: true, hi: true });
    expect(p.flat).toBe(false);
    const k = reservoir().edges.find((e) => e.id === 'release')!.params.k;
    expect(p.interval[0]!).toBeLessThan(k);
    expect(p.interval[1]!).toBeGreaterThan(k);
  });

  it('the profile of the runoff rate, with the supply refitted, is flat', () => {
    const p = profileParam(kernel, reservoir(), [RUNOFF, SUPPLY], RUNOFF, {
      factor: 4,
      points: 7,
    });
    expect(p.refitted).toEqual([SUPPLY]);
    expect(p.flat).toBe(true);
    expect(p.bounded).toEqual({ lo: false, hi: false });
    expect(p.interval).toEqual([null, null]);
    for (const q of p.points) expect(q.deviance).toBeLessThan(p.threshold);
  });
});
