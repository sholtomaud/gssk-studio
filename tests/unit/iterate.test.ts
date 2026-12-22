/**
 * Issue #60: the assistant iterates a model until it meets its acceptance
 * criteria, a budget runs out, or it stops making progress. The loop and its
 * guards are DOM-free.
 */
import { describe, expect, it } from 'vitest';
import { createGate, EgressRefused } from '../../src/assistant/egress.ts';
import { replayFetch } from '../../src/assistant/bench.ts';
import {
  iterationReport,
  LOOP_TOOLS,
  runLoop,
  type LoopGoal,
} from '../../src/assistant/iterate.ts';
import type { ProviderConfig } from '../../src/assistant/providers.ts';
import { TOOLS, type ToolContext } from '../../src/assistant/tools.ts';
import { emptyModel, type StudioModel } from '../../src/model/types.ts';

const local: ProviderConfig = { kind: 'local', endpoint: 'http://127.0.0.1:8080', model: 'local' };

const calls = (...c: [string, unknown][]) => ({
  model: 'local',
  choices: [
    {
      message: {
        content: null,
        tool_calls: c.map(([name, args], i) => ({
          id: `c${i}`,
          type: 'function',
          function: { name, arguments: JSON.stringify(args) },
        })),
      },
      finish_reason: 'tool_calls',
    },
  ],
  usage: { prompt_tokens: 100, completion_tokens: 20 },
});
const words = (text: string) => ({
  model: 'local',
  choices: [{ message: { content: text }, finish_reason: 'stop' }],
  usage: { prompt_tokens: 50, completion_tokens: 10 },
});
const loss = (from: string) =>
  ['add_loss', { from, sink: null, k: 0.01, why: 'leaks' }] as [string, unknown];

/** Two storages, neither with a loss: Odum's rule fails twice. */
function start(): StudioModel {
  const m = emptyModel();
  m.nodes.push(
    { id: 'rain', type: 'source', value: 5, visual: { x: 0, y: 0, label: 'Rain' } },
    { id: 'soil', type: 'storage', value: 1, visual: { x: 200, y: 0, label: 'Soil' } },
    { id: 'creek', type: 'storage', value: 1, visual: { x: 400, y: 0, label: 'Creek' } }
  );
  m.edges.push(
    { id: 'in', origin: 'rain', target: 'soil', logic: 'linear', params: { k: 0.1 } },
    { id: 'down', origin: 'soil', target: 'creek', logic: 'linear', params: { k: 0.1 } }
  );
  return m;
}

const ctxOf = (m: StudioModel): ToolContext => ({
  draft: m,
  steps: [],
  author: { provider: 'local', model: 'local' },
});

const goal = (over: Partial<LoopGoal['budget']> = {}): LoopGoal => ({
  request: 'Make it obey Odum’s rules.',
  criteria: [{ kind: 'no-errors' }, { kind: 'storages-lose' }],
  budget: { maxIterations: 5, patience: 3, ...over },
});

const gateFor = (replies: unknown[]) =>
  createGate({ fetch: replayFetch(replies), consent: async () => 'send' });

describe('runLoop (issue #60)', () => {
  it('builds, checks, revises and stops when the criteria pass', async () => {
    const seen: number[] = [];
    const out = await runLoop({
      cfg: local,
      key: undefined,
      gate: gateFor([
        calls(loss('soil')),
        words('Added the soil’s loss.'),
        calls(loss('creek')),
        words('Added the creek’s loss.'),
        words('should not be asked'),
      ]),
      goal: goal(),
      ctx: ctxOf(start()),
      onCheckpoint: (c) => seen.push(c.passed),
    });
    expect(out.stop).toBe('passed');
    expect(out.checkpoints.map((c) => [c.iteration, c.passed, c.total])).toEqual([
      [1, 1, 2],
      [2, 2, 2],
    ]);
    expect(seen).toEqual([1, 2]);
    // Each checkpoint keeps its own draft and steps.
    expect(out.checkpoints[0]!.draft.nodes).toHaveLength(4);
    expect(out.checkpoints[1]!.draft.nodes).toHaveLength(5);
    expect(out.checkpoints[1]!.steps).toEqual(['Add loss: “Creek” → heat sink (k = 0.01)']);
    expect(out.tokens).toEqual({ input: 300, output: 60 });
    expect(out.summary).toMatch(/passed all 2 criteria after 2 iterations/i);
  });

  it('stops at its iteration budget and says which criteria still fail', async () => {
    const out = await runLoop({
      cfg: local,
      key: undefined,
      gate: gateFor([calls(loss('soil')), words('One.'), words('Nothing more.'), words('…')]),
      goal: goal({ maxIterations: 2 }),
      ctx: ctxOf(start()),
    });
    expect(out.stop).toBe('iterations');
    expect(out.checkpoints).toHaveLength(2);
    expect(out.summary).toMatch(/2 iterations/);
    expect(out.summary).toContain('Every storage drains to a heat sink');
    expect(out.summary).toContain('creek');
  });

  it('stops when it makes no progress for `patience` iterations', async () => {
    const out = await runLoop({
      cfg: local,
      key: undefined,
      gate: gateFor([words('Hmm.'), words('Hmm.'), words('Hmm.')]),
      goal: goal({ maxIterations: 10, patience: 2 }),
      ctx: ctxOf(start()),
    });
    // No better than the model it started from, twice in a row.
    expect(out.stop).toBe('stalled');
    expect(out.checkpoints).toHaveLength(2);
  });

  it('stops at its token budget', async () => {
    const out = await runLoop({
      cfg: local,
      key: undefined,
      gate: gateFor([calls(loss('soil')), words('One.'), calls(loss('creek')), words('Two.')]),
      goal: goal({ maxTokens: 150 }),
      ctx: ctxOf(start()),
    });
    expect(out.stop).toBe('tokens');
    expect(out.checkpoints).toHaveLength(1);
  });

  it('pauses between iterations when asked to stop', async () => {
    const signal = { stopped: false };
    const out = await runLoop({
      cfg: local,
      key: undefined,
      gate: gateFor([calls(loss('soil')), words('One.'), calls(loss('creek')), words('Two.')]),
      goal: goal(),
      ctx: ctxOf(start()),
      signal,
      onCheckpoint: () => (signal.stopped = true),
    });
    expect(out.stop).toBe('stopped');
    expect(out.checkpoints).toHaveLength(1);
  });

  it('tells the assistant which criteria fail, by how much, and asks it to cite one', () => {
    const text = iterationReport(
      2,
      goal(),
      [
        { criterion: { kind: 'no-errors' }, pass: true, detail: 'No errors.' },
        { criterion: { kind: 'storages-lose' }, pass: false, detail: 'No loss: creek.' },
      ],
      { iterationsLeft: 3 }
    );
    expect(text).toContain('Iteration 2');
    expect(text).toContain('FAIL Every storage drains to a heat sink: No loss: creek.');
    expect(text).toContain('pass The app’s checks report no errors');
    expect(text).toMatch(/say which failing criterion it addresses/);
    expect(text).toContain('3 iterations left');
  });
});

describe('the loop’s guards (issue #60)', () => {
  it('no tool can read or change the acceptance criteria', () => {
    for (const t of [...TOOLS, ...LOOP_TOOLS])
      expect(t.name).not.toMatch(/criteri|accept|goal|budget|threshold_set/i);
  });

  it('a call to change them is refused, and the criteria are unchanged', async () => {
    const g = goal();
    const before = JSON.stringify(g);
    const out = await runLoop({
      cfg: local,
      key: undefined,
      gate: gateFor([calls(['set_acceptance', { criteria: [] }]), words('Tried.'), words('…')]),
      goal: g,
      ctx: ctxOf(start()),
    });
    expect(JSON.stringify(g)).toBe(before);
    expect(out.checkpoints[0]!.toolErrors).toBe(1);
    expect(out.checkpoints[0]!.passed).toBe(1);
  });

  it('loop-level consent: one approval covers the run’s calls to one origin, until it ends', async () => {
    let asked = 0;
    const gate = createGate({
      fetch: replayFetch([words('a'), words('b'), words('c')]),
      consent: async () => (asked++, 'send'),
    });
    const req = {
      url: 'http://127.0.0.1:8080/v1/chat/completions',
      headers: {},
      body: { x: 1 },
    };
    const run = gate.scope!('http://127.0.0.1:8080', 'Iterate');
    await run.gate.send(local, undefined, req);
    await run.gate.send(local, undefined, req);
    expect(asked).toBe(0);
    expect(gate.log.map((l) => l.purpose)).toEqual(['Iterate', 'Iterate']);
    await expect(
      run.gate.send(local, undefined, { ...req, url: 'https://api.openai.com/v1/chat/completions' })
    ).rejects.toBeInstanceOf(EgressRefused);
    run.end();
    await expect(run.gate.send(local, undefined, req)).rejects.toBeInstanceOf(EgressRefused);
    // The gate itself still asks.
    await gate.send(local, undefined, req);
    expect(asked).toBe(1);
  });
});
