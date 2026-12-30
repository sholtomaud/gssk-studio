/**
 * Keys for data sources (issue #51, ADR 0031, ADR 0040): held in memory for the
 * page only, never stored (the studio shares its origin with other apps); each
 * attached only to its own source's requests, by the data gate, never seen by
 * an adapter, and never shown, logged or kept in provenance. Every response is
 * synthetic.
 */
import { describe, expect, it } from 'vitest';
import type { Consent, PendingCall } from '../../src/assistant/egress.ts';
import { createDataGate, DataEgressRefused } from '../../src/data/egress.ts';
import { createKeyRing, keyHint } from '../../src/data/keys.ts';
import { SOURCES } from '../../src/data/registry.ts';
import { LOCAL_SERVER } from '../../src/data/sources/local-server.ts';
import type { SourceDescriptor } from '../../src/data/types.ts';

const SECRET = 'sk-live-abcdef123456';

const headerSource: SourceDescriptor = {
  ...LOCAL_SERVER,
  id: 'keyed-header',
  name: 'Keyed (header)',
  needsKey: true,
  key: { in: 'header', name: 'x-api-key', label: 'API key', required: true },
};
const querySource: SourceDescriptor = {
  ...LOCAL_SERVER,
  id: 'keyed-query',
  name: 'Keyed (query)',
  needsKey: true,
  key: { in: 'query', name: 'token', label: 'API key', required: true },
};
const bearerSource: SourceDescriptor = {
  ...LOCAL_SERVER,
  id: 'keyed-bearer',
  name: 'Keyed (bearer)',
  needsKey: false,
  key: {
    in: 'header',
    name: 'authorization',
    prefix: 'Bearer ',
    label: 'Access token',
    required: false,
  },
};

function setup(keys: Record<string, string>) {
  const ring = createKeyRing();
  for (const [id, k] of Object.entries(keys)) ring.set(id, k);
  const seen: { url: string; headers: Record<string, string> }[] = [];
  const asked: PendingCall[] = [];
  const gate = createDataGate({
    isEnabled: () => true,
    consent: async (call): Promise<Consent> => {
      asked.push(call);
      return 'send';
    },
    keyFor: (id) => ring.get(id),
    fetch: (async (url: string, init?: RequestInit) => {
      seen.push({ url, headers: { ...(init?.headers as Record<string, string>) } });
      return new Response(`{"echo":"ok"}`, { status: 200 });
    }) as unknown as typeof fetch,
    now: () => '2026-12-23T00:00:00.000Z',
  });
  return { ring, gate, seen, asked };
}

describe('the key ring', () => {
  it('holds, hints, replaces, removes and forgets keys, trimmed', () => {
    const ring = createKeyRing();
    expect(ring.has('a')).toBe(false);
    ring.set('a', `  ${SECRET} `);
    expect(ring.get('a')).toBe(SECRET);
    expect(ring.hint('a')).toBe('…3456');
    ring.set('a', 'other-key-9999');
    expect(ring.hint('a')).toBe('…9999');
    ring.set('b', 'xyz');
    expect(ring.held()).toEqual(['a', 'b']);
    ring.set('b', '   ');
    expect(ring.has('b')).toBe(false);
    ring.delete('a');
    expect(ring.held()).toEqual([]);
    ring.set('a', SECRET);
    ring.set('c', SECRET);
    ring.forgetAll();
    expect(ring.held()).toEqual([]);
    expect(ring.hint('a')).toBeUndefined();
  });

  it('never shows more than the last 4 characters, and nothing of a short key', () => {
    expect(keyHint(SECRET)).toBe('…3456');
    expect(keyHint('abcdefg')).toBe('…');
    expect(keyHint('')).toBe('…');
  });

  it('does not reveal its keys when serialised or printed', () => {
    const ring = createKeyRing();
    ring.set('a', SECRET);
    expect(JSON.stringify(ring)).not.toContain(SECRET);
    expect(String(ring)).not.toContain(SECRET);
  });
});

describe('the data gate attaches a key only to its own source', () => {
  it('sends a header key to its source, and shows only its name and hint', async () => {
    const { gate, seen, asked } = setup({ 'keyed-header': SECRET });
    const res = await gate.get(headerSource, 'http://localhost:8765/search?q=x', 'Search');
    expect(seen[0]!.headers['x-api-key']).toBe(SECRET);
    expect(asked[0]!.body).toContain('your API key in the x-api-key header (…3456)');
    expect(JSON.stringify(asked)).not.toContain(SECRET);
    expect(JSON.stringify(gate.log)).not.toContain(SECRET);
    expect(res.url).not.toContain(SECRET);
  });

  it('sends a query key in the URL it fetches, redacted everywhere it is shown', async () => {
    const { gate, seen, asked } = setup({ 'keyed-query': SECRET });
    const res = await gate.get(querySource, 'http://localhost:8765/search?q=x', 'Search');
    expect(new URL(seen[0]!.url).searchParams.get('token')).toBe(SECRET);
    expect(asked[0]!.url).toBe('http://localhost:8765/search?q=x&token=%E2%80%A6');
    expect(JSON.stringify(asked)).not.toContain(SECRET);
    expect(gate.log[0]!.url).not.toContain(SECRET);
    expect(res.url).not.toContain(SECRET);
  });

  it('adds a prefix, such as Bearer, and sends nothing when an optional key is not held', async () => {
    const held = setup({ 'keyed-bearer': SECRET });
    await held.gate.get(bearerSource, 'http://localhost:8765/search?q=x', 'Search');
    expect(held.seen[0]!.headers.authorization).toBe(`Bearer ${SECRET}`);
    const none = setup({});
    await none.gate.get(bearerSource, 'http://localhost:8765/search?q=x', 'Search');
    expect(none.seen[0]!.headers.authorization).toBeUndefined();
    expect(none.asked[0]!.body).not.toContain('Access token');
  });

  it('refuses a source that needs a key until one is held, sending nothing', async () => {
    const { gate, seen, asked } = setup({});
    await expect(
      gate.get(headerSource, 'http://localhost:8765/search?q=x', 'Search')
    ).rejects.toThrow(DataEgressRefused);
    await expect(
      gate.get(headerSource, 'http://localhost:8765/search?q=x', 'Search')
    ).rejects.toThrow('Keyed (header) needs your API key: add it in Settings → Data sources');
    expect(seen).toEqual([]);
    expect(asked).toEqual([]);
  });

  it("never sends one source's key with another source's request", async () => {
    const { gate, seen } = setup({ 'keyed-header': SECRET });
    await gate.get(LOCAL_SERVER, 'http://localhost:8765/search?q=x', 'Search');
    expect(JSON.stringify(seen)).not.toContain(SECRET);
  });

  it('never sends a key to an origin outside its source', async () => {
    const { gate, seen } = setup({ 'keyed-header': SECRET });
    await expect(
      gate.get(headerSource, 'https://example.com/search?q=x', 'Search')
    ).rejects.toThrow(DataEgressRefused);
    expect(seen).toEqual([]);
  });

  it('keeps a key that the response echoes out of nothing it returns but the text', async () => {
    const { gate } = setup({ 'keyed-query': SECRET });
    const res = await gate.get(querySource, 'http://localhost:8765/search?q=x', 'Search');
    expect(JSON.stringify({ ...res, text: '' })).not.toContain(SECRET);
  });
});

describe('the registry', () => {
  it('says a source needs a key exactly when its key is required', () => {
    for (const s of SOURCES) expect(s.needsKey).toBe(!!s.key?.required);
  });

  it('lets the local data server take an optional access token', () => {
    expect(LOCAL_SERVER.key).toMatchObject({
      in: 'header',
      name: 'authorization',
      required: false,
    });
  });
});
