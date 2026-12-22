import { describe, expect, it } from 'vitest';
import {
  equationsLatex,
  forcingTex,
  texNumber,
  evaluateRates,
  modelEquations,
  parameterTableLatex,
} from '../../src/model/equations.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import type { EdgeLogic, ModelEdge, ModelNode, StudioModel } from '../../src/model/types.ts';

const node = (
  id: string,
  type: ModelNode['type'],
  value: number,
  label = id,
  extra: Partial<ModelNode> = {}
): ModelNode => ({ id, type, value, visual: { x: 0, y: 0, label }, ...extra });

const edge = (
  id: string,
  origin: string,
  target: string,
  logic: EdgeLogic,
  params: ModelEdge['params']
): ModelEdge => ({ id, origin, target, logic, params });

function model(
  nodes: ModelNode[],
  edges: ModelEdge[],
  extra: Partial<StudioModel> = {}
): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Test' },
    config: { t_start: 0, t_end: 10, dt: 0.1, method: 'rk4' },
    nodes,
    edges,
    _diagram: { boundaries: [] },
    ...extra,
  };
}

/** dQ/dt of every stock, for these levels at time t. */
function rates(m: StudioModel, levels: Record<string, number>, t = 0): Record<string, number> {
  const eq = modelEquations(m);
  return Object.fromEntries(evaluateRates(eq, new Map(Object.entries(levels)), t));
}

const two = (logic: EdgeLogic, params: ModelEdge['params'], extraNodes: ModelNode[] = []) =>
  model(
    [node('a', 'storage', 0, 'Tank A'), node('b', 'storage', 0, 'Tank B'), ...extraNodes],
    [edge('f', 'a', 'b', logic, params)]
  );

describe('model equations (issue #111): one balance per stock, each flow from its logic', () => {
  it('linear: J = k·Q', () => {
    const m = two('linear', { k: 0.5 });
    expect(rates(m, { a: 4, b: 1 })).toEqual({ a: -2, b: 2 });
    const tex = equationsLatex(modelEquations(m));
    expect(tex).toContain('\\frac{dQ_{\\text{Tank A}}}{dt} &= -J_{\\text{f}}');
    expect(tex).toContain('J_{\\text{f}} &= k_{\\text{f}} Q_{\\text{Tank A}}');
    expect(tex).toContain('\\label{eq:a}');
  });

  it('constant: J = k, whatever the level', () => {
    const m = two('constant', { k: 3 });
    expect(rates(m, { a: 0, b: 0 })).toEqual({ a: -3, b: 3 });
    expect(equationsLatex(modelEquations(m))).toContain('J_{\\text{f}} &= k_{\\text{f}}');
  });

  it('interaction: J = k·Q·Qc for each control, controls read and never drawn down', () => {
    const m = two('interaction', { k: 0.5, control_nodes: ['c', 'd'] }, [
      node('c', 'storage', 0, 'C'),
      node('d', 'storage', 0, 'D'),
    ]);
    expect(rates(m, { a: 2, b: 0, c: 3, d: 5 })).toEqual({ a: -15, b: 15, c: 0, d: 0 });
    expect(equationsLatex(modelEquations(m))).toContain(
      'k_{\\text{f}} Q_{\\text{Tank A}} Q_{\\text{C}} Q_{\\text{D}}'
    );
  });

  it('limit: J = k·Q/(1 + Q/C), C from the control node or the threshold', () => {
    const byThreshold = two('limit', { k: 2, threshold: 4 });
    expect(rates(byThreshold, { a: 4, b: 0 }).b).toBeCloseTo(4);
    const byControl = two('limit', { k: 2, control_node: 'c', threshold: 99 }, [
      node('c', 'storage', 0, 'C'),
    ]);
    expect(rates(byControl, { a: 4, b: 0, c: 4 }).b).toBeCloseTo(4);
    expect(equationsLatex(modelEquations(byThreshold))).toContain(
      '\\frac{k_{\\text{f}} Q_{\\text{Tank A}}}{1 + Q_{\\text{Tank A}}/C_{\\text{f}}}'
    );
  });

  it('threshold: J = k while Q > θ, strictly', () => {
    const m = two('threshold', { k: 1.5, threshold: 2 });
    expect(rates(m, { a: 3, b: 0 }).b).toBe(1.5);
    expect(rates(m, { a: 2, b: 0 }).b).toBe(0);
    expect(equationsLatex(modelEquations(m))).toContain(
      '\\begin{cases} k_{\\text{f}} & Q_{\\text{Tank A}} > \\theta_{\\text{f}} \\\\ 0 & \\text{otherwise} \\end{cases}'
    );
  });

  it('ratio: J = k·Qn / max(Qc, ε)', () => {
    const m = two('ratio', { k: 2, control_node: 'c' }, [node('c', 'storage', 0, 'C')]);
    expect(rates(m, { a: 6, b: 0, c: 3 }).b).toBeCloseTo(4);
    expect(rates(m, { a: 6, b: 0, c: 0 }).b).toBeCloseTo(12e9);
    expect(equationsLatex(modelEquations(m))).toContain(
      '\\frac{k_{\\text{f}} Q_{\\text{Tank A}}}{\\max(Q_{\\text{C}}, \\varepsilon)}'
    );
  });

  it('reversible: J = k·(Q₀ − Q₁), signed, following the gradient', () => {
    const m = two('reversible', { k: 0.5 });
    expect(rates(m, { a: 1, b: 5 })).toEqual({ a: 2, b: -2 });
  });

  it('subtract: J = max(0, k·(Q₀ − Qc)), as the cistern’s float valve', () => {
    const m = model(
      [node('mains', 'source', 6, 'Mains'), node('tank', 'storage', 0, 'Cistern')],
      [edge('refill', 'mains', 'tank', 'subtract', { k: 0.5, control_node: 'tank' })]
    );
    expect(rates(m, { tank: 2 })).toEqual({ tank: 2 });
    expect(rates(m, { tank: 8 })).toEqual({ tank: 0 });
    const tex = equationsLatex(modelEquations(m));
    expect(tex).toContain(
      '\\max\\bigl(0, k_{\\text{refill}} (Q_{\\text{Mains}} - Q_{\\text{Cistern}})\\bigr)'
    );
    // A source is held, not integrated: no balance of its own.
    expect(tex).not.toContain('dQ_{\\text{Mains}}');
  });

  it('a forced source is a function of time, written from its waveform', () => {
    const m = model(
      [
        node('sun', 'source', 0, 'Sun', {
          forcing: { waveform: 'sine', mean: 5, amplitude: 2, period: 24, phase: 0 },
        }),
        node('leaf', 'storage', 0, 'Leaf'),
      ],
      [edge('f', 'sun', 'leaf', 'linear', { k: 1 })]
    );
    expect(rates(m, { leaf: 0 }, 6).leaf).toBeCloseTo(7);
    expect(equationsLatex(modelEquations(m))).toContain(
      'Q_{\\text{Sun}}(t) &= 5 + 2 \\sin\\bigl(2\\pi t/24\\bigr)'
    );
  });

  it('a switch passes k·s·Q of its first input, s its on/off state', () => {
    const m = model(
      [
        node('tank', 'storage', 0, 'Tank'),
        node('sw', 'switch', 0, 'Valve', { params: { k: 0.5, threshold: 1 } }),
        node('bowl', 'sink', 0, 'Bowl'),
      ],
      [edge('in', 'tank', 'sw', 'linear', { k: 1 }), edge('out', 'sw', 'bowl', 'linear', { k: 1 })]
    );
    expect(rates(m, { tank: 4, bowl: 0 })).toEqual({ tank: -2, bowl: 2 });
    expect(rates(m, { tank: 1, bowl: 0 })).toEqual({ tank: 0, bowl: 0 });
    const tex = equationsLatex(modelEquations(m));
    expect(tex).toContain('s_{\\text{Valve}} k_{\\text{Valve}} Q_{\\text{Tank}}');
    expect(tex).toContain(
      's_{\\text{Valve}} &= \\begin{cases} 1 & Q_{\\text{Tank}} > \\theta_{\\text{Valve}}'
    );
  });

  it('stable, readable symbols: labels collide, ids break the tie', () => {
    const m = model(
      [
        node('a', 'storage', 0, 'Tank'),
        node('b', 'storage', 0, 'Tank'),
        node('c', 'sink', 0, 'x_1 & 50%'),
      ],
      [edge('f', 'a', 'c', 'linear', { k: 1 }), edge('g', 'b', 'c', 'linear', { k: 1 })]
    );
    const eq = modelEquations(m);
    const symbols = eq.balances.map((b) => b.symbol);
    expect(symbols).toEqual([
      'Q_{\\text{Tank (a)}}',
      'Q_{\\text{Tank (b)}}',
      'Q_{\\text{x\\_1 \\& 50\\%}}',
    ]);
    expect(modelEquations(m)).toEqual(eq);
  });

  it('lists what it cannot write yet instead of guessing', () => {
    const m = model(
      [
        node('a', 'storage', 1, 'A'),
        node('g', 'gain', 0, 'Amplifier'),
        node('b', 'storage', 0, 'B'),
      ],
      [edge('f', 'a', 'g', 'linear', { k: 1 }), edge('h', 'g', 'b', 'linear', { k: 1 })]
    );
    expect(modelEquations(m).unsupported).toEqual([
      'Amplifier (gain): its equations are not written yet',
    ]);
  });

  it('the parameter table lists every symbol with its value, unit and who set it', () => {
    const m = model(
      [
        node('mains', 'source', 6, 'Mains', { carrier: 'water' }),
        node('tank', 'storage', 0, 'Cistern', { carrier: 'water' }),
      ],
      [
        {
          ...edge('refill', 'mains', 'tank', 'subtract', { k: 0.02, control_node: 'tank' }),
          carrier: 'water',
        },
      ],
      {
        carriers: [{ id: 'water', unit: 'L' }],
        metadata: { schema_version: 4, name: 'Test', _time_unit: 's' },
        _provenance: { 'edge:refill:params.k': { by: 'calibration', at: '2026-12-01T00:00:00Z' } },
      }
    );
    const eq = modelEquations(m);
    expect(eq.parameters.map((p) => [p.symbol, p.value, p.unit, p.setBy])).toEqual([
      ['Q_{\\text{Mains}}', 6, 'L', 'assumption'],
      ['k_{\\text{refill}}', 0.02, '1/s', 'calibrated'],
    ]);
    const table = parameterTableLatex(eq);
    expect(table).toContain('\\begin{tabular}{llrll}');
    expect(table).toContain('\\toprule');
    expect(table).toContain(
      '$k_{\\text{refill}}$ & refill: Mains to Cistern & 0.02 & 1/s & calibrated \\\\'
    );
    expect(table).toContain('\\bottomrule');
  });

  it('every bundled example gets equations in standard LaTeX (amsmath and booktabs only)', () => {
    for (const ex of EXAMPLES) {
      const eq = modelEquations(ex.model);
      const tex = equationsLatex(eq) + parameterTableLatex(eq);
      expect(eq.balances.length, ex.id).toBeGreaterThan(0);
      expect(tex, ex.id).toMatch(/\\begin\{align\}/);
      // No command beyond LaTeX, amsmath and booktabs.
      const commands = new Set(tex.match(/\\[a-zA-Z]+/g));
      for (const c of commands)
        expect(
          [
            '\\begin',
            '\\end',
            '\\frac',
            '\\text',
            '\\label',
            '\\max',
            '\\bigl',
            '\\bigr',
            '\\sin',
            '\\exp',
            '\\pi',
            '\\theta',
            '\\varepsilon',
            '\\toprule',
            '\\midrule',
            '\\bottomrule',
            '\\lfloor',
            '\\rfloor',
            '\\le',
            '\\quad',
            '\\nonumber',
            '\\Delta',
            '\\times',
            '\\min',
          ],
          `${ex.id}: ${c}`
        ).toContain(c);
    }
  });

  it('writes every forcing waveform by the kernel schema’s formula', () => {
    const cfg = { t_start: 0, t_end: 10, dt: 0.1, method: 'rk4' as const };
    const cases: [Parameters<typeof forcingTex>[0], string][] = [
      [
        { waveform: 'step', t_on: 2, v0: 1, v1: 3 },
        '\\begin{cases} 1 & t < 2 \\\\ 3 & \\text{otherwise} \\end{cases}',
      ],
      [{ waveform: 'impulse', t_on: 2, area: 5 }, '5/\\Delta t & 2 \\le t < 2 + \\Delta t'],
      [{ waveform: 'ramp', t_on: 2, v0: 1, slope: 0.5 }, '1 + 0.5 (t - 2)'],
      [{ waveform: 'exponential', v0: 2, rate: -0.1 }, '2 \\exp\\bigl(-0.1 t\\bigr)'],
      [{ waveform: 'square', mean: 1, amplitude: 1, period: 4, duty: 0.25 }, '< 0.25'],
      [
        { waveform: 'sawtooth', mean: 0, amplitude: 2, period: 5, phase: 1 },
        '(t - 1)/5 - \\lfloor (t - 1)/5 \\rfloor',
      ],
      [{ waveform: 'jitter', mean: 3, amplitude: 1 }, '3 + 1 (2u - 1)'],
      [
        { waveform: 'table', times: [0, 5], values: [1, 2] },
        '\\text{linear through } (0, 1), (5, 2)',
      ],
      [
        {
          waveform: 'table',
          times: [0, 5, 8],
          values: [0, 1, 0],
          interpolation: 'step',
          extrapolation: 'cycle',
        },
        '0 & t < 5 \\\\ 1 & 5 \\le t < 8 \\\\ 0 & 8 \\le t \\end{cases} \\quad \\text{repeating every } 8',
      ],
      [{ waveform: 'table', times: [], values: [] }, '0'],
      [
        { waveform: 'sine', mean: 1, amplitude: 1, period: 2, min: 0, max: 1.5 },
        '\\min\\bigl(1.5, \\max\\bigl(0, 1 + 1',
      ],
    ];
    for (const [f, want] of cases) expect(forcingTex(f, cfg), f.waveform).toContain(want);
    expect(texNumber(1e-9)).toBe('1 \\times 10^{-9}');
  });

  it('a forced rate k(t), a ratio with its own floor, numerator and a limit by control', () => {
    const m = model(
      [node('a', 'storage', 0, 'A'), node('b', 'storage', 0, 'B'), node('n', 'storage', 0, 'N')],
      [
        {
          ...edge('f', 'a', 'b', 'linear', { k: 1 }),
          forcing: { waveform: 'step', t_on: 5, v0: 1, v1: 2 },
        },
        edge('r', 'a', 'b', 'ratio', {
          k: 1,
          control_node: 'b',
          numerator_node: 'n',
          threshold: 0.5,
        }),
      ]
    );
    expect(rates(m, { a: 3, b: 0.25, n: 2 }, 6)).toEqual({ a: -10, b: 10, n: 0 });
    const tex = equationsLatex(modelEquations(m));
    expect(tex).toContain('k_{\\text{f}}(t) &= \\begin{cases} 1 & t < 5');
    expect(tex).toContain('\\max(Q_{\\text{B}}, \\varepsilon_{\\text{f}})'.replace('f}})', 'r}})'));
  });

  it('a producer and a consumer have their own heat pathways', () => {
    const m = model(
      [
        node('sun', 'source', 10, 'Sun'),
        node('grass', 'producer', 2, 'Grass'),
        node('cow', 'consumer', 1, 'Cow'),
      ],
      [
        edge('p', 'sun', 'grass', 'linear', { k: 0.1 }),
        edge('g', 'grass', 'cow', 'linear', { k: 0.5 }),
      ]
    );
    const r = rates(m, { grass__body: 2, cow__body: 1 });
    expect(r.grass__body).toBeCloseTo(1 - 1 - 0.1);
    expect(r.cow__body).toBeCloseTo(1 - 0.1);
    expect(r.grass__heat).toBeCloseTo(0.1);
    expect(equationsLatex(modelEquations(m))).toContain('J_{\\text{Grass respiration}}');
  });

  it('a switch with an on/off pattern is on while its pattern is above one half', () => {
    const m = model(
      [
        node('tank', 'storage', 4, 'Tank'),
        node('sw', 'switch', 0, 'Valve', {
          params: { k: 0.5 },
          forcing: {
            waveform: 'table',
            times: [0, 1, 2],
            values: [0, 1, 0],
            interpolation: 'step',
          },
        }),
        node('bowl', 'sink', 0, 'Bowl'),
      ],
      [edge('in', 'tank', 'sw', 'linear', { k: 1 }), edge('out', 'sw', 'bowl', 'linear', { k: 1 })]
    );
    expect(rates(m, { tank: 4 }, 1.5).tank).toBe(-2);
    expect(rates(m, { tank: 4 }, 0.5).tank).toBe(0);
    expect(equationsLatex(modelEquations(m))).toContain(
      's_{\\text{Valve}}(t) &= \\begin{cases} 1 & p_{\\text{Valve}}(t) > 0.5'
    );
  });

  it('a storage with a hard ceiling refuses what comes above it; a switch with two flows out is listed', () => {
    const capped = model(
      [
        node('src', 'source', 5, 'Mains'),
        node('tank', 'storage', 0, 'Tank', {
          _capacity_kind: 'hard',
          visual: { x: 0, y: 0, label: 'Tank', capacity: 3 },
        }),
      ],
      [edge('fill', 'src', 'tank', 'constant', { k: 1 })]
    );
    const eq = modelEquations(capped);
    expect(eq.balances.map((b) => b.label)).toEqual(['Tank', 'Tank refused']);
    expect(equationsLatex(eq)).toContain('C_{\\text{Tank}}');
    const split = model(
      [
        node('a', 'storage', 1, 'A'),
        node('sw', 'switch', 0, 'Valve'),
        node('b', 'sink', 0, 'B'),
        node('c', 'sink', 0, 'C'),
      ],
      [
        edge('i', 'a', 'sw', 'linear', { k: 1 }),
        edge('o1', 'sw', 'b', 'linear', { k: 1 }),
        edge('o2', 'sw', 'c', 'linear', { k: 1 }),
      ]
    );
    expect(modelEquations(split).unsupported).toEqual([
      'Valve (switch): more than one flow out is not written yet',
    ]);
  });
});
