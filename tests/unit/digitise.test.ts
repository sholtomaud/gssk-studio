import { describe, expect, test } from 'vitest';
import { observationsFromCsv } from '../../src/fit/observations.ts';
import { cloneModel } from '../../src/model/types.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import {
  addToModel,
  calibrationProblem,
  digitisedCsv,
  normaliseDigitisation,
  readPoint,
  readSeries,
  startDigitisation,
  type Digitisation,
} from '../../src/validate/digitise.ts';
import { normaliseCase } from '../../src/validate/photos.ts';

/** A plot whose frame is at (100, 500) to (900, 100): t 0 to 40, value 0 to 200. */
function plot(): Digitisation {
  return {
    x: {
      at: [
        [100, 500],
        [900, 500],
      ],
      values: [0, 40],
      log: false,
    },
    y: {
      at: [
        [100, 500],
        [100, 100],
      ],
      values: [0, 200],
      log: false,
    },
    series: [
      {
        id: 's1',
        name: 'Grass',
        target: null,
        unit: 'kg',
        points: [
          [500, 300],
          [100, 500],
          [900, 100],
        ],
      },
    ],
  };
}

describe('reading a plot by its axes (FR-VAL-013)', () => {
  test('a point reads as its time and value', () => {
    expect(readPoint(plot(), [500, 300])).toEqual({ t: 20, v: 100 });
    expect(readPoint(plot(), [300, 200])).toEqual({ t: 10, v: 150 });
  });

  test('the marks need not be at zero, nor share a corner', () => {
    const d = plot();
    d.x = {
      at: [
        [300, 520],
        [700, 520],
      ],
      values: [10, 30],
      log: false,
    };
    d.y = {
      at: [
        [80, 400],
        [80, 200],
      ],
      values: [50, 150],
      log: false,
    };
    const p = readPoint(d, [500, 300]);
    expect(p.t).toBeCloseTo(20, 9);
    expect(p.v).toBeCloseTo(100, 9);
  });

  test('a turned plot reads the same', () => {
    const a = 0.1;
    const turn = ([x, y]: readonly [number, number]): [number, number] => [
      x * Math.cos(a) - y * Math.sin(a),
      x * Math.sin(a) + y * Math.cos(a),
    ];
    const d = plot();
    d.x.at = [turn(d.x.at[0]), turn(d.x.at[1])];
    d.y.at = [turn(d.y.at[0]), turn(d.y.at[1])];
    const p = readPoint(d, turn([300, 200]));
    expect(p.t).toBeCloseTo(10, 6);
    expect(p.v).toBeCloseTo(150, 6);
  });

  test('a log axis reads by decades', () => {
    const d = plot();
    d.y.values = [1, 10_000];
    d.y.log = true;
    expect(readPoint(d, [100, 300]).v).toBeCloseTo(100, 6);
  });

  test('a series comes out in time order', () => {
    expect(readSeries(plot(), plot().series[0]!)).toEqual({
      times: [0, 20, 40],
      values: [0, 100, 200],
    });
  });
});

describe('what is wrong with the axes is said', () => {
  test('nothing wrong', () => expect(calibrationProblem(plot())).toBeNull());
  test('a fresh digitisation needs its values', () => {
    expect(calibrationProblem(startDigitisation(800, 600))).toMatch(/time axis/);
  });
  test.each<[string, (d: Digitisation) => void, RegExp]>([
    ['missing value', (d) => (d.y.values = [0, null]), /value axis/],
    ['equal values', (d) => (d.x.values = [5, 5]), /different/],
    [
      'log of zero',
      (d) => {
        d.y.log = true;
      },
      /above zero/,
    ],
    [
      'marks on one spot',
      (d) =>
        (d.x.at = [
          [100, 500],
          [102, 500],
        ]),
      /apart/,
    ],
    [
      'axes along one line',
      (d) =>
        (d.y.at = [
          [100, 500],
          [900, 510],
        ]),
      /same direction/,
    ],
  ])('%s', (_, spoil, why) => {
    const d = plot();
    spoil(d);
    expect(calibrationProblem(d)).toMatch(why);
    expect(() => readPoint(d, [500, 300])).toThrow(why);
  });
});

describe('digitised points as observations', () => {
  const model = () => cloneModel(EXAMPLES[1]!.model);
  const source = 'Digitised by hand from plot.jpg, Synthetic figure';

  test('added to a copy of the model, with where they came from', () => {
    const m = model();
    const before = JSON.stringify(m);
    const target = m.nodes.find((n) => n.type === 'storage')!.id;
    const d = plot();
    d.series[0]!.target = target;
    const r = addToModel(m, 'm1', d, source);
    expect(JSON.stringify(m)).toBe(before);
    const o = r.model._observations!.at(-1)!;
    expect(o).toMatchObject({
      name: 'Grass',
      target,
      unit: 'kg',
      source,
      times: [0, 20, 40],
      values: [0, 100, 200],
    });
    expect(r.digitisation.series[0]!.added).toEqual({ modelId: 'm1', id: o.id });
  });

  test('adding again replaces the same series and keeps what else the model has', () => {
    const first = addToModel(model(), 'm1', plot(), source);
    const n = first.model._observations!.length;
    const d = first.digitisation;
    d.series[0]!.points.push([700, 200]);
    const second = addToModel(first.model, 'm1', d, source);
    expect(second.model._observations).toHaveLength(n);
    expect(second.model._observations!.at(-1)!.times).toEqual([0, 20, 30, 40]);
  });

  test('adding again keeps what the series was mapped to in the model', () => {
    const first = addToModel(model(), 'm1', plot(), source);
    const target = first.model.nodes[0]!.id;
    first.model._observations!.at(-1)!.target = target;
    const again = addToModel(first.model, 'm1', first.digitisation, source);
    expect(again.model._observations!.at(-1)!.target).toBe(target);
  });

  test('never replaces a series that is not a digitised one, or in another model', () => {
    const first = addToModel(model(), 'm1', plot(), source);
    const other = cloneModel(first.model);
    other._observations!.at(-1)!.source = 'field.csv';
    const n = other._observations!.length;
    expect(addToModel(other, 'm1', first.digitisation, source).model._observations).toHaveLength(
      n + 1
    );
    expect(
      addToModel(first.model, 'm2', first.digitisation, source).model._observations
    ).toHaveLength(n + 1);
  });

  test('a curve with no points is left out; none at all is an error', () => {
    const d = plot();
    d.series.push({ id: 's2', name: '', target: null, unit: '', points: [] });
    expect(addToModel(model(), 'm1', d, source).count).toBe(1);
    d.series[0]!.points = [];
    expect(() => addToModel(model(), 'm1', d, source)).toThrow(/point/);
  });

  test('a target the model does not have is left unmapped', () => {
    const d = plot();
    d.series[0]!.target = 'gone';
    d.series[0]!.name = 'Nothing like it';
    expect(addToModel(model(), 'm1', d, source).model._observations!.at(-1)!.target).toBeNull();
  });

  test('the CSV imports as the same series (FR-OBS-001)', () => {
    const d = plot();
    d.series.push({
      id: 's2',
      name: 'Hares, "adult"',
      target: null,
      unit: '',
      points: [[300, 200]],
    });
    const back = observationsFromCsv(digitisedCsv(d), model(), 'x.csv');
    expect(back.map((o) => [o.name, o.unit, o.times, o.values])).toEqual([
      ['Grass', 'kg', [0, 20, 40], [0, 100, 200]],
      ['Hares, "adult"', undefined, [10], [150]],
    ]);
  });
});

describe('stored with its photo', () => {
  const photo = {
    id: 'p1',
    name: 'plot.jpg',
    role: 'plot',
    type: 'image/jpeg',
    width: 1000,
    height: 600,
    bytes: 10,
    sha256: 'ab',
    addedAt: '2026-12-26T00:00:00.000Z',
  };
  const kase = (extra: object) => ({
    id: 'c1',
    title: 'Pond',
    source: '',
    figure: '',
    page: '',
    createdAt: '',
    photos: [{ ...photo, ...extra }],
  });
  const original = {
    type: 'image/jpeg',
    width: 1600,
    height: 1200,
    bytes: 20,
    sha256: 'cd',
    corners: [
      [1, 2],
      [900, 2],
      [900, 700],
      [1, 700],
    ],
  };

  test('round-trips with the points and the photo as taken', () => {
    const c = kase({ digitisation: plot(), original });
    expect(normaliseCase(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });

  test('malformed parts are dropped, not the photo', () => {
    const c = normaliseCase(
      kase({ digitisation: { x: 1 }, original: { ...original, corners: [[1, 2]] } })
    );
    expect(c.photos).toHaveLength(1);
    expect(c.photos[0]).not.toHaveProperty('digitisation');
    expect(c.photos[0]).not.toHaveProperty('original');
    const d = normaliseDigitisation({
      ...plot(),
      series: [{ ...plot().series[0], points: [[1, 2], ['a', 3], [4]] }, null],
    });
    expect(d!.series.map((s) => s.points)).toEqual([[[1, 2]]]);
  });
});
