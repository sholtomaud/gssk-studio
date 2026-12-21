/**
 * Issue #61: the assistant's benchmark. Criteria, the structural distance to
 * a reference model, token counts and the comparison report are DOM-free.
 */
import { describe, expect, it } from 'vitest';
import {
  compareReports,
  evaluateCriteria,
  replayFetch,
  structuralDistance,
  totalsOf,
  usageOf,
  type BenchReport,
  type TaskScore,
} from '../../src/assistant/bench.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';

const node = (id: string, type: string, label = id) => ({
  id,
  type: type as StudioModel['nodes'][number]['type'],
  value: 1,
  visual: { x: 0, y: 0, label },
});
const edge = (id: string, origin: string, target: string) => ({
  id,
  origin,
  target,
  logic: 'linear' as const,
  params: { k: 0.1 },
});

function tank(withLoss: boolean): StudioModel {
  const m = emptyModel();
  m.nodes.push(node('rain', 'source', 'Rain'), node('tank', 'storage', 'Water tank'));
  m.edges.push(edge('in', 'rain', 'tank'));
  if (withLoss) {
    m.nodes.push(node('tank_loss', 'sink', 'Heat sink'));
    m.edges.push(edge('leak', 'tank', 'tank_loss'));
  }
  return m;
}

describe('acceptance criteria (issue #61, until #58)', () => {
  it('checks symbols, flows, losses and the app’s own checks', () => {
    const results = evaluateCriteria(tank(false), [
      { kind: 'no-errors' },
      { kind: 'symbol', ref: { type: 'storage', label: 'water tank' } },
      { kind: 'symbol', ref: { type: 'consumer' } },
      { kind: 'flow', from: { type: 'source' }, to: { label: 'Water Tank' } },
      { kind: 'storages-lose' },
    ]);
    expect(results.map((r) => r.pass)).toEqual([true, true, false, true, false]);
    expect(results[4]!.detail).toContain('tank');
    expect(evaluateCriteria(tank(true), [{ kind: 'storages-lose' }])[0]!.pass).toBe(true);
  });

  it('a fit criterion needs a fit, and passes at or above its NSE', () => {
    const m = tank(true);
    const c = [{ kind: 'fit' as const, observation: 'gauge', minNse: 0.9 }];
    expect(evaluateCriteria(m, c)[0]).toMatchObject({ pass: false, detail: 'No fit available.' });
    expect(evaluateCriteria(m, c, () => 0.95)[0]!.pass).toBe(true);
    expect(evaluateCriteria(m, c, () => 0.5)[0]!.pass).toBe(false);
  });

  it('paid: every transaction has its money flow, and there is one', () => {
    const m = tank(true);
    expect(evaluateCriteria(m, [{ kind: 'paid' }])[0]!.pass).toBe(false);
  });
});

describe('structural distance to the reference', () => {
  it('matches symbols by type and label, flows by their matched ends', () => {
    const ref = tank(true);
    const got = tank(false);
    // A differently named but same-type symbol still matches by type.
    got.nodes[1]!.visual.label = 'Cistern';
    got.nodes.push(node('extra', 'consumer'));
    const d = structuralDistance(ref, got);
    expect(d.symbols).toEqual({ matched: 2, missing: 1, extra: 1 });
    expect(d.flows).toEqual({ matched: 1, missing: 1, extra: 0 });
    expect(d.distance).toBe(3);
    expect(structuralDistance(ref, tank(true)).distance).toBe(0);
  });
});

describe('tokens, replay and the comparison report', () => {
  it('reads usage from Anthropic and OpenAI-style replies', () => {
    expect(usageOf({ usage: { input_tokens: 10, output_tokens: 3 } })).toEqual({
      input: 10,
      output: 3,
    });
    expect(usageOf({ usage: { prompt_tokens: 7, completion_tokens: 2 } })).toEqual({
      input: 7,
      output: 2,
    });
    expect(usageOf({})).toEqual({ input: 0, output: 0 });
  });

  it('replays recorded replies in order, then a plain answer', async () => {
    const f = replayFetch([{ a: 1 }, { b: 2 }]);
    const next = async () => (await f('http://127.0.0.1:8080/v1/chat/completions', {})).json();
    expect(await next()).toEqual({ a: 1 });
    expect(await next()).toEqual({ b: 2 });
    expect(await next()).toMatchObject({ choices: [{ finish_reason: 'stop' }] });
  });

  const score = (id: string, passed: number, distance: number, tokens: number): TaskScore => ({
    id,
    title: id,
    criteria: { passed, total: 3, failed: [] },
    structure: {
      symbols: { matched: 0, missing: 0, extra: 0 },
      flows: { matched: 0, missing: 0, extra: 0 },
      distance,
    },
    steps: 2,
    toolCalls: 3,
    toolErrors: 0,
    refusals: 0,
    tokens: { input: tokens, output: 0 },
    costUsd: null,
    wallMs: 5,
    stop: 'end',
  });

  it('totals a run and compares two, task by task', () => {
    const a: BenchReport = {
      label: 'before',
      mode: 'replay',
      provider: 'local',
      model: 'replay',
      at: '2026-12-21T00:00:00Z',
      tasks: [score('t1', 3, 0, 100), score('t2', 1, 4, 50)],
      totals: totalsOf([score('t1', 3, 0, 100), score('t2', 1, 4, 50)]),
    };
    expect(a.totals).toMatchObject({ tasks: 2, criteriaPassed: 4, criteriaTotal: 6, solved: 1 });
    const b: BenchReport = {
      ...a,
      label: 'after',
      tasks: [score('t1', 3, 0, 80), score('t2', 3, 0, 60)],
      totals: totalsOf([score('t1', 3, 0, 80), score('t2', 3, 0, 60)]),
    };
    const md = compareReports(a, b);
    expect(md).toContain('| t2 | 1/3 → 3/3 | 4 → 0 |');
    expect(md).toContain('Solved: 1/2 → 2/2');
  });
});
