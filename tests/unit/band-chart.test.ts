import { describe, expect, it } from 'vitest';
import { area, bandChart, polyline, traceChart } from '../../src/viz/band-chart.ts';
import { linear } from '../../src/viz/scale.ts';

describe('band and trace chart geometry (#66)', () => {
  it('draws areas and lines', () => {
    const x = linear([0, 1], [0, 10]);
    const y = linear([0, 1], [10, 0]);
    expect(polyline(x, y, [0, 1], [0, 1])).toBe('M0,10L10,0');
    expect(area(x, y, [0, 1], [0, 0], [1, 1])).toBe('M0,0L10,0L10,10L0,10Z');
    expect(area(x, y, [], [], [])).toBe('');
  });

  it('marks held-out points after the cut-off', () => {
    const g = bandChart({
      times: [0, 10],
      p05: [0, 0],
      p25: [1, 1],
      median: [2, 2],
      p75: [3, 3],
      p95: [4, 4],
      observed: { times: [2, 8, 20], values: [1, 2, 3] },
      cutoff: 5,
    });
    expect(g.points.map((p) => p.held)).toEqual([false, true]);
    expect(g.cutoff).toBeCloseTo(g.x(5), 12);
  });

  it('draws one trace per chain across its range', () => {
    const t = traceChart([
      [1, 2, 3],
      [3, 2, 1],
    ]);
    expect(t.paths).toHaveLength(2);
    expect([t.lo, t.hi]).toEqual([1, 3]);
  });
});
