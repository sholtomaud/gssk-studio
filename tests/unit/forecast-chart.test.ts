import { describe, expect, it } from 'vitest';
import { areaPath, forecastChart, linePath } from '../../src/viz/forecast-chart.ts';
import { linear } from '../../src/viz/scale.ts';

describe('forecast chart geometry (#64)', () => {
  it('draws a band as a closed area, upper edge forward and lower edge back', () => {
    const x = linear([0, 2], [0, 20]);
    const y = linear([0, 10], [100, 0]);
    expect(areaPath(x, y, [0, 1, 2], [1, 2, 3], [5, 6, 7])).toBe(
      'M0,50L10,40L20,30L20,70L10,80L0,90Z'
    );
    expect(linePath(x, y, [0, 2], [0, 10])).toBe('M0,100L20,0');
    expect(areaPath(x, y, [], [], [])).toBe('');
  });

  it('places the data cut-off, marks held-out points, and spans the bands and observations', () => {
    const g = forecastChart({
      times: [0, 50, 100],
      lo90: [0, 10, 20],
      hi90: [10, 30, 60],
      lo50: [4, 15, 30],
      hi50: [6, 25, 50],
      median: [5, 20, 40],
      observed: { times: [0, 40, 80, 120], values: [5, 18, 45, 99] },
      dataEnd: 60,
    });
    expect(g.cutoff).toBeCloseTo(g.x(60), 12);
    expect(g.points.map((p) => p.after)).toEqual([false, false, true]);
    expect(g.y.domain[0]).toBeLessThanOrEqual(0);
    expect(g.y.domain[1]).toBeGreaterThanOrEqual(60);
    expect(g.band90.startsWith('M')).toBe(true);
    expect(g.xTicks[0]).toBe(0);
  });
});
