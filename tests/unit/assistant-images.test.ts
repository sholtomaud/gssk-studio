import { describe, expect, it } from 'vitest';
import { runTurn } from '../../src/assistant/conversation.ts';
import {
  createGate,
  imagesIn,
  redactImages,
  type PendingCall,
} from '../../src/assistant/egress.ts';
import {
  chatRequest,
  type ProviderConfig,
  type Turn,
  type TurnImage,
} from '../../src/assistant/providers.ts';
import type { ToolContext } from '../../src/assistant/tools.ts';
import { emptyModel } from '../../src/model/types.ts';
import { photoBuildPrompt } from '../../src/validate/prompt.ts';
import type { PhotoCase } from '../../src/validate/photos.ts';

const local: ProviderConfig = { kind: 'local', endpoint: 'http://127.0.0.1:8080', model: 'local' };
const claude: ProviderConfig = {
  kind: 'anthropic',
  endpoint: 'https://api.anthropic.com',
  model: 'claude-opus-5-5',
};
const gemini: ProviderConfig = {
  kind: 'gemini',
  endpoint: 'https://generativelanguage.googleapis.com',
  model: 'gemini-3.8-flash',
};

// "hello" in base64: small enough to read in a test.
const img: TurnImage = { mediaType: 'image/jpeg', data: 'aGVsbG8=', name: 'fig2-6-diagram.jpg' };
const withImage: Turn[] = [{ role: 'user', text: 'Build this', images: [img] }];

describe('images in a message to the assistant (FR-VAL-011, ADR 0054)', () => {
  it('sends Claude image blocks before the text', () => {
    const body = chatRequest(claude, { system: 'S', turns: withImage, tools: [] }).body;
    expect((body.messages as unknown[])[0]).toEqual({
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'aGVsbG8=' } },
        { type: 'text', text: 'Build this' },
      ],
    });
  });

  it('sends OpenAI-compatible servers image_url parts as data URLs (local, Gemini)', () => {
    for (const cfg of [local, gemini]) {
      const msgs = chatRequest(cfg, { system: 'S', turns: withImage, tools: [] }).body
        .messages as unknown[];
      expect(msgs[1]).toEqual({
        role: 'user',
        content: [
          { type: 'text', text: 'Build this' },
          { type: 'image_url', image_url: { url: 'data:image/jpeg;base64,aGVsbG8=' } },
        ],
      });
    }
  });

  it('leaves a message without images as plain text', () => {
    const turns: Turn[] = [{ role: 'user', text: 'Hi', images: [] }];
    const a = chatRequest(claude, { system: 'S', turns, tools: [] }).body.messages as unknown[];
    expect(a[0]).toEqual({ role: 'user', content: 'Hi' });
    const o = chatRequest(local, { system: 'S', turns, tools: [] }).body.messages as unknown[];
    expect(o[1]).toEqual({ role: 'user', content: 'Hi' });
  });

  it('finds the images in a request body, whichever the provider', () => {
    for (const cfg of [claude, local]) {
      const body = chatRequest(cfg, { system: 'S', turns: withImage, tools: [] }).body;
      expect(imagesIn(body)).toEqual([{ mediaType: 'image/jpeg', data: 'aGVsbG8=' }]);
    }
  });

  it('shows the person a placeholder for each image instead of its base64', () => {
    const body = chatRequest(claude, { system: 'S', turns: withImage, tools: [] }).body;
    const shown = JSON.stringify(redactImages(body));
    expect(shown).not.toContain('aGVsbG8=');
    expect(shown).toContain('[image 1: JPEG, 5 bytes, shown above]');
    // The body itself is untouched: that is what is sent.
    expect(JSON.stringify(body)).toContain('aGVsbG8=');
    const o = JSON.stringify(
      redactImages(chatRequest(local, { system: 'S', turns: withImage, tools: [] }).body)
    );
    expect(o).toContain('[image 1: JPEG, 5 bytes, shown above]');
  });

  it('asks with each image as a thumbnail, its size and SHA-256, and sends the real body', async () => {
    const asked: PendingCall[] = [];
    const sent: string[] = [];
    const gate = createGate({
      fetch: (async (_url: string, init: RequestInit) => {
        sent.push(String(init.body));
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }) as unknown as typeof fetch,
      consent: async (c) => (asked.push(c), 'send'),
    });
    const req = chatRequest(claude, { system: 'S', turns: withImage, tools: [] });
    await gate.send(claude, 'k', req);
    expect(asked[0]!.images).toEqual([
      {
        src: 'data:image/jpeg;base64,aGVsbG8=',
        label: 'Image 1: JPEG, 5 bytes',
        // sha256("hello")
        sha256: '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
      },
    ]);
    expect(asked[0]!.body).not.toContain('aGVsbG8=');
    expect(sent[0]).toContain('aGVsbG8=');
  });

  it('a turn carries its images in the person’s message, once', async () => {
    const bodies: Record<string, unknown>[] = [];
    const gate = createGate({
      fetch: (async (_url: string, init: RequestInit) => {
        bodies.push(JSON.parse(String(init.body)) as Record<string, unknown>);
        return new Response(
          JSON.stringify({
            model: 'local',
            choices: [{ message: { content: 'A pond.' }, finish_reason: 'stop' }],
          }),
          { status: 200 }
        );
      }) as unknown as typeof fetch,
      consent: async () => 'send',
    });
    const history: Turn[] = [];
    const ctx: ToolContext = {
      draft: emptyModel(),
      steps: [],
      author: { provider: 'local', model: 'local' },
    };
    await runTurn({
      cfg: local,
      key: undefined,
      gate,
      history,
      userText: 'Build it',
      images: [img],
      ctx,
    });
    const user = (bodies[0]!.messages as { role: string; content: unknown }[])[1]!;
    expect(Array.isArray(user.content)).toBe(true);
    expect(JSON.stringify(user.content)).toContain('data:image/jpeg;base64,aGVsbG8=');
    expect(history[0]).toMatchObject({ role: 'user', images: [img] });
  });
});

describe('the prompt for building from photos', () => {
  const c: PhotoCase = {
    id: 'c',
    title: 'Pond',
    source: 'Odum and Odum (2000), Modeling for All Scales',
    figure: 'Fig. 2.6',
    page: '32',
    createdAt: '',
    photos: [
      {
        id: 'a',
        name: 'd.jpg',
        role: 'diagram',
        type: 'image/jpeg',
        width: 1,
        height: 1,
        bytes: 1,
        sha256: '',
        addedAt: '',
      },
      {
        id: 'b',
        name: 'l.jpg',
        role: 'listing',
        type: 'image/jpeg',
        width: 1,
        height: 1,
        bytes: 1,
        sha256: '',
        addedAt: '',
      },
      {
        id: 'p',
        name: 'p.jpg',
        role: 'plot',
        type: 'image/jpeg',
        width: 1,
        height: 1,
        bytes: 1,
        sha256: '',
        addedAt: '',
      },
    ],
  };
  const p = photoBuildPrompt(c);

  it('names the source and what each image shows, in order', () => {
    expect(p).toContain('Odum and Odum (2000), Modeling for All Scales, Fig. 2.6, p. 32');
    expect(p).toMatch(/Image 1: the energy diagram \(d\.jpg\)/);
    expect(p).toMatch(/Image 2: the program listing or coefficients \(l\.jpg\)/);
    expect(p).toMatch(/Image 3: the plot of results \(p\.jpg\)/);
  });

  it('asks for a faithful transcription, with where each number was read', () => {
    expect(p).toMatch(/transcribe/i);
    expect(p).toMatch(/odum_reference/);
    expect(p).toMatch(/"why"/);
    expect(p).toMatch(/do not run|never.*result/i);
  });

  it('says what to do with a plot: leave it for comparison, not as the model’s numbers', () => {
    expect(p).toMatch(/plot/i);
    expect(p).toMatch(/run length|time span/i);
  });
});
