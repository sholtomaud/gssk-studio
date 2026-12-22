/**
 * The model's own acceptance criteria (#58) in the iterate loop (#60): the
 * chat may propose them, but a loop can neither see nor change them.
 */
import { describe, expect, it } from 'vitest';
import { replayFetch } from '../../src/assistant/bench.ts';
import { createGate } from '../../src/assistant/egress.ts';
import { LOOP_TOOLS, runLoop } from '../../src/assistant/iterate.ts';
import type { ProviderConfig } from '../../src/assistant/providers.ts';
import { ACCEPTANCE_TOOLS } from '../../src/assistant/tools.ts';
import { emptyModel } from '../../src/model/types.ts';

const local: ProviderConfig = { kind: 'local', endpoint: 'http://127.0.0.1:8080', model: 'local' };

describe('acceptance criteria in the iterate loop', () => {
  it('are in none of its tools', () => {
    const names = LOOP_TOOLS.map((t) => t.name);
    for (const t of ACCEPTANCE_TOOLS) expect(names).not.toContain(t.name);
  });

  it('cannot be proposed even by naming the tool', async () => {
    const propose = {
      model: 'local',
      choices: [
        {
          message: {
            content: null,
            tool_calls: [
              {
                id: 'c0',
                type: 'function',
                function: {
                  name: 'propose_acceptance',
                  arguments: JSON.stringify({
                    criteria: [{ kind: 'balance', name: 'Balance', tolerance: 1 }],
                  }),
                },
              },
            ],
          },
          finish_reason: 'tool_calls',
        },
      ],
      usage: { prompt_tokens: 1, completion_tokens: 1 },
    };
    const done = {
      model: 'local',
      choices: [{ message: { content: 'Tried.' }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 1, completion_tokens: 1 },
    };
    const ctx = {
      draft: emptyModel(),
      steps: [] as string[],
      author: { provider: 'local', model: 'local' },
    };
    const out = await runLoop({
      cfg: local,
      key: undefined,
      gate: createGate({ fetch: replayFetch([propose, done]), consent: async () => 'send' }),
      goal: {
        request: 'Balance it.',
        criteria: [{ kind: 'no-errors' }],
        budget: { maxIterations: 1, patience: 1 },
      },
      ctx,
    });
    expect(out.checkpoints[0]!.toolErrors).toBe(1);
    expect(ctx.draft._acceptance).toBeUndefined();
  });
});
