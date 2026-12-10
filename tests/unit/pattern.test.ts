import { describe, expect, it } from 'vitest';
import { exampleById } from '../../src/model/examples/index.ts';
import { forcingProblems } from '../../src/model/forcing.ts';
import { normaliseModel, serialiseModel } from '../../src/model/io.ts';
import { toKernelModel } from '../../src/model/kernel-json.ts';
import {
  PATTERN_EXAMPLES,
  PATTERN_WAVEFORMS,
  defaultPattern,
  describePattern,
  onOffTable,
  patternEdgeId,
  patternNodeId,
  patternOn,
} from '../../src/model/pattern.ts';
import { switchState } from '../../src/model/switch.ts';
import { cloneModel, DEFAULT_CONFIG, type StudioModel } from '../../src/model/types.ts';
import { validate } from '../../src/model/validate.ts';

const cfg = DEFAULT_CONFIG;
const V = { x: 0, y: 0 };

function model(): StudioModel {
  return {
    metadata: { schema_version: 4, name: 'Pattern' },
    config: { t_start: 0, t_end: 24, dt: 0.05, method: 'rk4' },
    nodes: [
      { id: 'grid', type: 'source', value: 1, visual: V },
      {
        id: 'sw',
        type: 'switch',
        value: 0,
        params: { k: 0.5, threshold: 3 },
        forcing: { waveform: 'square', mean: 0.5, amplitude: 0.5, period: 4, duty: 0.25 },
        visual: V,
      },
      { id: 'out', type: 'storage', value: 0, visual: V },
    ],
    edges: [
      { id: 'draw', origin: 'grid', target: 'sw', logic: 'linear', params: { k: 1 } },
      { id: 'pass', origin: 'sw', target: 'out', logic: 'linear', params: { k: 1 } },
    ],
    _diagram: { boundaries: [] },
  };
}

describe('switch patterns (ADR 0021)', () => {
  it('offers a step, a square and a table, each valid and on part of the run', () => {
    expect([...PATTERN_WAVEFORMS]).toEqual(['step', 'square', 'table']);
    for (const w of PATTERN_WAVEFORMS) {
      const f = defaultPattern(w, cfg);
      expect(forcingProblems(f), w).toEqual([]);
      const ts = Array.from({ length: 101 }, (_, i) => i);
      const on = ts.filter((t) => patternOn(f, t, cfg));
      expect(on.length, w).toBeGreaterThan(0);
      expect(on.length, w).toBeLessThan(ts.length);
    }
  });

  it('a square pattern is on for its duty share of each period, delayed by its phase', () => {
    const f = {
      waveform: 'square' as const,
      mean: 0.5,
      amplitude: 0.5,
      period: 10,
      duty: 0.3,
      phase: 2,
    };
    expect(patternOn(f, 1.9, cfg)).toBe(false);
    expect(patternOn(f, 2, cfg)).toBe(true);
    expect(patternOn(f, 4.9, cfg)).toBe(true);
    expect(patternOn(f, 5, cfg)).toBe(false);
    expect(patternOn(f, 12.5, cfg)).toBe(true);
  });

  it('builds a repeating table from on/off intervals', () => {
    const f = onOffTable(24, [
      [6, 8],
      [18, 22],
    ]);
    expect(f).toEqual({
      waveform: 'table',
      times: [0, 6, 8, 18, 22, 24],
      values: [0, 1, 0, 1, 0, 0],
      interpolation: 'step',
      extrapolation: 'cycle',
    });
    expect(patternOn(f, 7, cfg)).toBe(true);
    expect(patternOn(f, 24 + 7, cfg)).toBe(true);
    expect(patternOn(f, 12, cfg)).toBe(false);
    expect(onOffTable(10, [[0, 4]]).values).toEqual([1, 0, 1]);
  });

  it('has the four example patterns, each valid, marked as an example and cited', () => {
    expect(PATTERN_EXAMPLES.map((x) => x.id)).toEqual(['light', 'fridge', 'smelter', 'water']);
    for (const x of PATTERN_EXAMPLES) {
      expect(forcingProblems(x.forcing), x.id).toEqual([]);
      expect(x.description, x.id).toMatch(/^Example, synthetic, in hours/);
      expect(x.source.url, x.id).toMatch(/^https:\/\//);
      expect(x.source.title.length, x.id).toBeGreaterThan(10);
      const week = Array.from({ length: 7 * 24 * 4 }, (_, i) => i / 4);
      const on = week.filter((t) => patternOn(x.forcing, t, cfg)).length / week.length;
      expect(on, x.id).toBeGreaterThan(0);
      expect(on, x.id).toBeLessThan(1);
    }
    // The light is on in the evening, off in the afternoon, every day.
    const light = PATTERN_EXAMPLES[0]!.forcing;
    expect(patternOn(light, 48 + 20, cfg)).toBe(true);
    expect(patternOn(light, 48 + 14, cfg)).toBe(false);
    // More water runs at the weekend than on a weekday.
    const water = PATTERN_EXAMPLES[3]!.forcing;
    const hoursOn = (day: number) =>
      Array.from({ length: 96 }, (_, i) => day * 24 + i / 4).filter((t) => patternOn(water, t, cfg))
        .length / 4;
    expect(hoursOn(1)).toBe(2.5);
    expect(hoursOn(5)).toBe(5);
  });

  it('describes a pattern in on/off terms', () => {
    expect(describePattern({ waveform: 'step', t_on: 5, v0: 0, v1: 1 })).toBe('on from t 5');
    expect(describePattern({ waveform: 'step', t_on: 5, v0: 1, v1: 0 })).toBe('off from t 5');
    expect(describePattern(PATTERN_EXAMPLES[1]!.forcing)).toBe('on for 35% of every 0.75');
  });

  it('sets the switch by its pattern at the playback time, whatever its sensor reads', () => {
    const m = model();
    const levels = new Map([['grid', 1]]);
    expect(switchState(m, 'sw', levels, 0.5)).toEqual({
      on: true,
      sensor: 'sw',
      level: 1,
      threshold: 0.5,
      pattern: true,
    });
    expect(switchState(m, 'sw', levels, 2)?.on).toBe(false);
    expect(switchState(m, 'sw', levels)).toBeUndefined();
    delete m.nodes[1]!.forcing;
    expect(switchState(m, 'sw', levels)?.on).toBe(false); // 1 ≤ threshold 3
  });

  it('goes to the kernel as a hidden forced constant wired in as the sensor', () => {
    const m = model();
    const k = toKernelModel(m);
    const sw = k.nodes.find((n) => n.id === 'sw')!;
    expect(sw).toEqual({ id: 'sw', type: 'switch', value: 0, params: { k: 0.5, threshold: 0.5 } });
    expect(k.nodes.find((n) => n.id === patternNodeId('sw'))).toEqual({
      id: 'sw__pattern',
      type: 'constant',
      value: 0,
      forcing: m.nodes[1]!.forcing,
    });
    expect(k.edges.map((e) => e.id)).toEqual(['draw', patternEdgeId('sw'), 'pass']);
    expect(k.edges[1]).toEqual({
      id: 'sw__pattern_in',
      origin: 'sw__pattern',
      target: 'sw',
      logic: 'linear',
      params: { k: 1 },
    });
    // The studio model is untouched.
    expect(m.nodes).toHaveLength(3);
  });

  it('sends a switch with no flow in as drawn', () => {
    const m = model();
    m.edges = m.edges.filter((e) => e.id !== 'draw');
    const k = toKernelModel(m);
    expect(k.nodes).toHaveLength(3);
    expect(k.nodes[1]).toMatchObject({ forcing: m.nodes[1]!.forcing });
  });

  it('is a valid model, and a pattern beside a sensor is flagged', () => {
    const m = model();
    expect(validate(m)).toEqual([]);
    m.nodes.push({ id: 'level', type: 'storage', value: 1, visual: V });
    m.edges.splice(1, 0, {
      id: 'sense',
      origin: 'level',
      target: 'sw',
      logic: 'linear',
      params: { k: 1 },
    });
    expect(validate(m).map((i) => i.code)).toContain('pattern-sensor');
  });

  it('round-trips through a file', () => {
    const ex = exampleById('fridge')!.model;
    const back = normaliseModel(JSON.parse(serialiseModel(ex)));
    expect(back.model).toEqual(cloneModel(ex));
  });

  it('opens with two example models that switch on a pattern', () => {
    for (const id of ['fridge', 'water-week']) {
      const m = exampleById(id)!.model;
      expect(
        m.nodes.some((n) => n.type === 'switch' && n.forcing),
        id
      ).toBe(true);
      expect(validate(m), id).toEqual([]);
    }
  });
});
