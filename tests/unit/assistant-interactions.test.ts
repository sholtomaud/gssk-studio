import { describe, expect, it } from 'vitest';
import { callTool, type ToolContext } from '../../src/assistant/tools.ts';
import { emptyModel } from '../../src/model/types.ts';

const AT = '2026-12-21T00:00:00.000Z';
const context = (): ToolContext => ({
  draft: emptyModel(),
  steps: [],
  author: { provider: 'local', model: 'test-model' },
  now: () => AT,
});

async function ok(ctx: ToolContext, name: string, args: Record<string, unknown>) {
  const r = await callTool(ctx, name, args);
  expect(r.ok, JSON.stringify(r.result)).toBe(true);
  return r.result as Record<string, unknown>;
}

/** Carriers described physically, and three symbols carrying them. */
async function setUp(input: 'sunlight' | 'bricks') {
  const ctx = context();
  for (const [id, unit] of [
    ['sunlight', 'J'],
    ['bricks', 'kg'],
    ['water', 'kg'],
    ['vapour', 'kg'],
  ] as const)
    await ok(ctx, 'add_carrier', { id, label: id, unit, currency: null });
  await ok(ctx, 'describe_carrier', {
    id: 'sunlight',
    energy_form: 'radiant',
    phase: null,
    species: null,
    role: 'donor',
  });
  await ok(ctx, 'describe_carrier', {
    id: 'bricks',
    energy_form: 'none',
    phase: 'solid',
    species: null,
    role: 'ingredient',
  });
  await ok(ctx, 'describe_carrier', {
    id: 'water',
    energy_form: 'none',
    phase: 'liquid',
    species: 'H2O',
    role: 'ingredient',
  });
  await ok(ctx, 'describe_carrier', {
    id: 'vapour',
    energy_form: null,
    phase: 'gas',
    species: 'H2O',
    role: null,
  });
  for (const [type, label, carrier] of [
    [input === 'sunlight' ? 'source' : 'storage', input, input],
    ['storage', 'Water', 'water'],
    ['storage', 'Vapour', 'vapour'],
  ] as const)
    await ok(ctx, 'add_symbol', {
      type,
      label,
      x: null,
      y: null,
      value: 1,
      capacity: null,
      carrier,
      why: null,
    });
  return ctx;
}

const interaction = (input: string, mechanism: string | null) => ({
  input,
  controls: [{ node: 'water', used: true }],
  product: 'vapour',
  op: 'product',
  k: null,
  heat_k: null,
  label: 'Evaporation',
  mechanism,
  citation: mechanism ? 'Odum and Odum 2000' : null,
  why: null,
});

describe('the assistant checks an interaction before adding it (issue #75)', () => {
  it('adds sun + water → vapour by radiative absorption', async () => {
    const ctx = await setUp('sunlight');
    const r = await ok(ctx, 'add_interaction', interaction('sunlight', 'radiative'));
    const checked = await ok(ctx, 'check_interaction', { process: r.process as string });
    const results = checked.results as { check: string; status: string }[];
    expect(results.filter((x) => x.status === 'fail')).toEqual([]);
    expect(results.find((x) => x.check === 'mechanism')!.status).toBe('pass');
  });

  it('refuses bricks + water → vapour and names the reason', async () => {
    const ctx = await setUp('bricks');
    const before = ctx.draft;
    const r = await callTool(ctx, 'add_interaction', interaction('bricks', null));
    expect(r.ok).toBe(false);
    expect((r.result as { error: string }).error).toMatch(/no energy donor/i);
    expect(ctx.draft).toBe(before);
  });

  it('refuses evaporation by mechanical work', async () => {
    const ctx = await setUp('sunlight');
    const r = await callTool(ctx, 'add_interaction', interaction('sunlight', 'mechanical'));
    expect(r.ok).toBe(false);
    expect((r.result as { error: string }).error).toMatch(/heat or radiation/);
  });

  it('writes a balance with set_mechanism, and the checker decides', async () => {
    const ctx = await setUp('sunlight');
    const { process } = await ok(ctx, 'add_interaction', interaction('sunlight', null));
    const bad = await ok(ctx, 'set_mechanism', {
      process,
      mechanism: 'radiative',
      citation: 'Odum and Odum 2000',
      balance: JSON.stringify({ mass: { in: { H2O: 10 }, out: { H2O: 7 } } }),
    });
    const results = bad.results as { check: string; status: string }[];
    expect(results.find((x) => x.check === 'mass')!.status).toBe('fail');
    const refused = await callTool(ctx, 'set_mechanism', {
      process,
      mechanism: 'radiative',
      citation: null,
      balance: '{not json',
    });
    expect(refused.ok).toBe(false);
  });

  it('refuses a carrier formula it can’t read', async () => {
    const ctx = await setUp('sunlight');
    const r = await callTool(ctx, 'describe_carrier', {
      id: 'water',
      energy_form: null,
      phase: null,
      species: 'water',
      role: null,
    });
    expect(r.ok).toBe(false);
  });
});
