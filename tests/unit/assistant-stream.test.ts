/**
 * Issue #57: the assistant's tool calls run as soon as their arguments are
 * complete in the stream, so its edits land while it is still writing the
 * next; each call that changed the draft is one entry of the turn's activity.
 */
import { describe, expect, it } from 'vitest';
import { runTurn, type Activity } from '../../src/assistant/conversation.ts';
import { STREAMED, type Gate } from '../../src/assistant/egress.ts';
import { streamReader, type ProviderConfig, type Turn } from '../../src/assistant/providers.ts';
import type { ToolContext } from '../../src/assistant/tools.ts';
import { emptyModel } from '../../src/model/types.ts';

const local: ProviderConfig = { kind: 'local', endpoint: 'http://127.0.0.1:8080', model: 'local' };
const claude: ProviderConfig = {
  kind: 'anthropic',
  endpoint: 'https://api.anthropic.com',
  model: 'claude-opus-5-5',
};

const storage = (label: string) => ({
  type: 'storage',
  label,
  x: null,
  y: null,
  value: null,
  capacity: null,
  carrier: null,
  why: null,
});

/** OpenAI-style events for one tool call, its arguments split in two pieces. */
const openaiCall = (index: number, id: string, name: string, args: unknown): string[] => {
  const json = JSON.stringify(args);
  const half = Math.floor(json.length / 2);
  return [
    { index, id, type: 'function', function: { name, arguments: json.slice(0, half) } },
    { index, function: { arguments: json.slice(half) } },
  ].map((d) => JSON.stringify({ choices: [{ delta: { tool_calls: [d] } }] }));
};
const finish = (reason: string) =>
  JSON.stringify({ choices: [{ delta: {}, finish_reason: reason }] });

describe('streamReader: completed tool calls (issue #57)', () => {
  it('OpenAI: a call is complete once the next index starts, and all are when the round ends', () => {
    const r = streamReader(local);
    const a = openaiCall(0, 'c0', 'add_symbol', storage('A'));
    const b = openaiCall(1, 'c1', 'add_symbol', storage('B'));
    r.push(a[0]!);
    r.push(a[1]!);
    // The first call's JSON may still grow: not complete yet.
    expect(r.completed()).toEqual([]);
    r.push(b[0]!);
    expect(r.completed().map((c) => [c.id, c.name, c.input.label])).toEqual([
      ['c0', 'add_symbol', 'A'],
    ]);
    r.push(b[1]!);
    expect(r.completed()).toHaveLength(1);
    r.push(finish('tool_calls'));
    expect(r.completed().map((c) => c.id)).toEqual(['c0', 'c1']);
    // The same calls, ids and inputs as the whole reply.
    expect(r.reply().calls).toEqual(r.completed());
  });

  it('Anthropic: a call is complete at its content block’s stop', () => {
    const r = streamReader(claude);
    const ev = (e: unknown) => r.push(JSON.stringify(e));
    ev({ type: 'message_start', message: { model: 'claude-opus-5-5' } });
    ev({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    ev({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'On it.' } });
    ev({ type: 'content_block_stop', index: 0 });
    ev({
      type: 'content_block_start',
      index: 1,
      content_block: { type: 'tool_use', id: 'tu1', name: 'add_symbol', input: {} },
    });
    ev({
      type: 'content_block_delta',
      index: 1,
      delta: { type: 'input_json_delta', partial_json: JSON.stringify(storage('A')) },
    });
    expect(r.completed()).toEqual([]);
    ev({ type: 'content_block_stop', index: 1 });
    expect(r.completed().map((c) => [c.id, c.input.label])).toEqual([['tu1', 'A']]);
    ev({
      type: 'content_block_start',
      index: 2,
      content_block: { type: 'tool_use', id: 'tu2', name: 'add_symbol', input: {} },
    });
    expect(r.completed()).toHaveLength(1);
    ev({
      type: 'content_block_delta',
      index: 2,
      delta: { type: 'input_json_delta', partial_json: JSON.stringify(storage('B')) },
    });
    ev({ type: 'content_block_stop', index: 2 });
    ev({ type: 'message_delta', delta: { stop_reason: 'tool_use' } });
    expect(r.completed().map((c) => c.id)).toEqual(['tu1', 'tu2']);
    expect(r.reply().calls).toEqual(r.completed());
  });
});

/**
 * A gate that streams each round's events one at a time, yielding between
 * them, and records how many symbols the draft held when each event arrived.
 */
function heldGate(rounds: string[][], ctx: ToolContext, seen: number[]): Gate {
  return {
    log: [],
    async send(_cfg, _key, _req, _purpose, onEvent) {
      for (const data of rounds.shift() ?? []) {
        seen.push(ctx.draft.nodes.length);
        onEvent?.(data);
        // Let the tools run, as a browser would between network chunks.
        for (let i = 0; i < 5; i++) await Promise.resolve();
        await new Promise((r) => setTimeout(r, 0));
      }
      return STREAMED;
    },
  };
}

describe('runTurn runs each call as it completes (issue #57)', () => {
  it('the first symbol is on the draft before the third call’s arguments arrive', async () => {
    const ctx: ToolContext = {
      draft: emptyModel(),
      steps: [],
      author: { provider: 'local', model: 'local' },
    };
    const a = openaiCall(0, 'c0', 'add_symbol', storage('A'));
    const b = openaiCall(1, 'c1', 'add_symbol', storage('B'));
    const c = openaiCall(2, 'c2', 'add_symbol', storage('C'));
    const seen: number[] = [];
    const gate = heldGate(
      [
        [...a, ...b, ...c, finish('tool_calls'), '[DONE]'],
        [JSON.stringify({ choices: [{ delta: { content: 'Done.' }, finish_reason: 'stop' }] })],
      ],
      ctx,
      seen
    );
    const drafts: number[] = [];
    const activity: Activity[] = [];
    const history: Turn[] = [];
    const out = await runTurn({
      cfg: local,
      key: undefined,
      gate,
      history,
      userText: 'Three stores',
      ctx,
      onText: () => {},
      onDraft: (d) => drafts.push(d.nodes.length),
      onActivity: (e) => activity.push(e),
    });
    // Events: A in two pieces (0, 1), B (2, 3), C (4, 5). B's start completes A, and C's
    // start completes B: A is on the draft before any of C's arguments arrive.
    expect(seen[2]).toBe(0);
    expect(seen[3]).toBe(1);
    expect(seen[4]).toBe(1);
    expect(seen[5]).toBe(2);
    expect(out.text).toBe('Done.');
    expect(ctx.draft.nodes.map((n) => n.visual.label)).toEqual(['A', 'B', 'C']);
    expect(drafts.slice(0, 3)).toEqual([1, 2, 3]);
    // Results go back together, in order, in one message.
    const tool = history.find((t) => t.role === 'tool') as {
      results: { id: string }[];
    };
    expect(tool.results.map((r) => r.id)).toEqual(['c0', 'c1', 'c2']);
    // One activity entry per call that changed the draft (symbols with no flow stay put).
    expect(activity.map((e) => e.lines)).toEqual([
      ['Add storage “A”'],
      ['Add storage “B”'],
      ['Add storage “C”'],
    ]);
    expect(activity[1]!.touched.added).toEqual([ctx.draft.nodes[1]!.id]);
    expect(activity[1]!.before.nodes).toHaveLength(1);
    expect(activity[1]!.after.nodes).toHaveLength(2);
  });

  it('a failed call does not stop the ones after it, and is sent back marked', async () => {
    const ctx: ToolContext = {
      draft: emptyModel(),
      steps: [],
      author: { provider: 'local', model: 'local' },
    };
    const bad = openaiCall(0, 'c0', 'remove', { kind: 'node', id: 'nothing_here' });
    const good = openaiCall(1, 'c1', 'add_symbol', storage('A'));
    const gate = heldGate(
      [
        [...bad, ...good, finish('tool_calls')],
        [JSON.stringify({ choices: [{ delta: { content: 'Ok.' }, finish_reason: 'stop' }] })],
      ],
      ctx,
      []
    );
    const history: Turn[] = [];
    await runTurn({
      cfg: local,
      key: undefined,
      gate,
      history,
      userText: 'Go',
      ctx,
      onText: () => {},
    });
    const tool = history.find((t) => t.role === 'tool') as {
      results: { id: string; isError?: boolean }[];
    };
    expect(tool.results.map((r) => [r.id, !!r.isError])).toEqual([
      ['c0', true],
      ['c1', false],
    ]);
    expect(ctx.draft.nodes).toHaveLength(1);
  });

  it('a reply that did not stream still runs its calls, after it arrives', async () => {
    const ctx: ToolContext = {
      draft: emptyModel(),
      steps: [],
      author: { provider: 'local', model: 'local' },
    };
    const replies = [
      {
        model: 'local',
        choices: [
          {
            message: {
              content: null,
              tool_calls: [
                {
                  id: 'c0',
                  type: 'function',
                  function: { name: 'add_symbol', arguments: JSON.stringify(storage('A')) },
                },
              ],
            },
            finish_reason: 'tool_calls',
          },
        ],
      },
      { model: 'local', choices: [{ message: { content: 'Done.' }, finish_reason: 'stop' }] },
    ];
    const gate: Gate = { log: [], send: async () => replies.shift() };
    const activity: Activity[] = [];
    await runTurn({
      cfg: local,
      key: undefined,
      gate,
      history: [],
      userText: 'One',
      ctx,
      onText: () => {},
      onActivity: (e) => activity.push(e),
    });
    expect(ctx.draft.nodes).toHaveLength(1);
    expect(activity[0]!.tool).toBe('add_symbol');
  });
});
