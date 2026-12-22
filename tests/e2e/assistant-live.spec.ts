/**
 * Issue #57: the assistant's edits stream onto the canvas as they arrive,
 * each kind of change looks different, an activity log follows the turn,
 * and the turn's states can be replayed before Apply.
 */
import { expect, test, type Page } from './fixtures.ts';

const LOCAL = 'http://127.0.0.1:8080/v1/chat/completions';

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

const sse = (events: unknown[]) =>
  events.map((e) => `data: ${typeof e === 'string' ? e : JSON.stringify(e)}\n\n`).join('');

/** One tool call's two stream events, its arguments split in half. */
const callEvents = (index: number, name: string, args: unknown) => {
  const json = JSON.stringify(args);
  const half = Math.floor(json.length / 2);
  return [
    {
      choices: [
        {
          delta: {
            tool_calls: [
              {
                index,
                id: `c${index}`,
                type: 'function',
                function: { name, arguments: json.slice(0, half) },
              },
            ],
          },
        },
      ],
    },
    {
      choices: [{ delta: { tool_calls: [{ index, function: { arguments: json.slice(half) } }] } }],
    },
  ];
};
const finish = (reason: string) => ({ choices: [{ delta: {}, finish_reason: reason }] });
const say = (text: string) => ({ choices: [{ delta: { content: text }, finish_reason: 'stop' }] });

/**
 * A local model whose streamed replies come in parts: a part after the first
 * waits in the page until the test calls `window.__release()`. The browser's
 * fetch is answered from inside the page, so the stream really is held open.
 */
async function heldModel(page: Page, rounds: string[][]): Promise<void> {
  await page.addInitScript(
    ({ url, rounds }) => {
      const w = window as unknown as { __release: () => void; __waiting: (() => void)[] };
      w.__waiting = [];
      w.__release = () => w.__waiting.shift()?.();
      const real = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const href =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (href !== url) return real(input, init);
        const parts = rounds.shift() ?? ['data: [DONE]\n\n'];
        const enc = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(c) {
            for (let i = 0; i < parts.length; i++) {
              if (i > 0) await new Promise<void>((r) => w.__waiting.push(r));
              c.enqueue(enc.encode(parts[i]!));
            }
            c.close();
          },
        });
        return new Response(body, { headers: { 'content-type': 'text/event-stream' } });
      };
    },
    { url: LOCAL, rounds }
  );
}

async function openAssistant(page: Page): Promise<void> {
  await page.goto('settings');
  await page.locator('settings-page select[name="active"]').selectOption('local');
  await page.goto('./');
  await page.getByRole('button', { name: 'New model' }).click();
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await expect(page.locator('assistant-panel .using')).toContainText('Using Local model');
}

async function ask(page: Page, text: string): Promise<void> {
  await page.locator('assistant-panel textarea').fill(text);
  await page.locator('assistant-panel textarea').press('Enter');
  await page
    .locator('consent-dialog dialog.consent')
    .getByRole('button', { name: 'Send without asking until I reload' })
    .click();
}

const [a0, a1] = callEvents(0, 'add_symbol', storage('Alpha'));
const [b0, b1] = callEvents(1, 'add_symbol', storage('Beta'));
const [g0, g1] = callEvents(2, 'add_symbol', storage('Gamma'));

test('each call lands on the canvas while the reply is still streaming (#57)', async ({ page }) => {
  await heldModel(page, [
    // Held after the third call's first piece: Alpha and Beta are complete, Gamma is not.
    [sse([a0, a1, b0, b1, g0]), sse([g1, finish('tool_calls'), '[DONE]'])],
    [sse([say('Added three stores.'), '[DONE]'])],
  ]);
  await openAssistant(page);
  await ask(page, 'Three stores');

  // Mid-stream: Alpha is drawn before Gamma's arguments have arrived.
  await expect(page.locator('[data-node="alpha"]')).toBeVisible();
  await expect(page.locator('[data-node="gamma"]')).toHaveCount(0);
  // The activity log follows the turn, one line per step.
  const activity = page.getByRole('log', { name: 'What the assistant is doing' });
  await expect(activity.getByRole('listitem').first()).toHaveText('Add storage “Alpha”');

  await page.evaluate(() => (window as unknown as { __release: () => void }).__release());
  const card = page.locator('assistant-panel .card');
  await expect(card.locator('li')).toHaveText([
    'Add storage “Alpha”',
    'Add storage “Beta”',
    'Add storage “Gamma”',
  ]);
  await expect(page.locator('diagram-canvas [data-node].proposed')).toHaveCount(3);
  await card.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(3);
});

test('additions, changes and removals look different; reduced motion stops the animation (#57)', async ({
  page,
}) => {
  await heldModel(page, [
    [sse([a0, a1, b0, b1, finish('tool_calls'), '[DONE]'])],
    [sse([say('Added two.'), '[DONE]'])],
    [
      sse([
        ...callEvents(0, 'remove', { kind: 'node', id: 'alpha' }),
        ...callEvents(1, 'set_values', {
          kind: 'node',
          id: 'beta',
          value: 7,
          capacity: null,
          k: null,
          threshold: null,
          why: 'a guess',
        }),
        finish('tool_calls'),
        '[DONE]',
      ]),
    ],
    [sse([say('Removed one, set the other.'), '[DONE]'])],
  ]);
  await openAssistant(page);
  await ask(page, 'Two stores');
  const card = page.locator('assistant-panel .card').last();
  await expect(card.locator('li')).toHaveCount(2);
  // The newest step's addition grows in, picked out from the rest.
  await expect(page.locator('[data-node="beta"].just-added')).toHaveCount(1);
  const anim = (sel: string) =>
    page
      .locator(sel)
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
  expect(await anim('[data-node="beta"].just-added')).not.toBe('none');
  await card.getByRole('button', { name: 'Apply' }).click();

  await page.locator('assistant-panel textarea').fill('Drop Alpha, fill Beta');
  await page.locator('assistant-panel textarea').press('Enter');
  const next = page.locator('assistant-panel .card').last();
  await expect(next.locator('li')).toHaveCount(2);
  // Removed: a struck-through ghost where it was. Changed: pulsed.
  await expect(page.locator('diagram-canvas [data-ghost="alpha"].removed')).toBeVisible();
  await expect(page.locator('[data-node="alpha"]')).toHaveCount(0);
  await expect(page.locator('[data-node="beta"].just-changed')).toHaveCount(1);
  expect(await anim('[data-node="beta"].just-changed .halo')).not.toBe('none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await anim('[data-node="beta"].just-changed .halo')).toBe('none');
  expect(await anim('[data-ghost="alpha"]')).toBe('none');
});

test('the activity log highlights what a step touched, and replay steps through the draft (#57)', async ({
  page,
}) => {
  await heldModel(page, [
    [sse([a0, a1, b0, b1, g0, g1, finish('tool_calls'), '[DONE]'])],
    [sse([say('Added three.'), '[DONE]'])],
  ]);
  await openAssistant(page);
  await ask(page, 'Three stores');
  const card = page.locator('assistant-panel .card');
  await expect(card.locator('li')).toHaveCount(3);

  // A step in the log picks out what it touched.
  const beta = card.getByRole('button', { name: 'Add storage “Beta”' });
  await beta.click();
  await expect(beta).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('diagram-canvas [data-node].highlight')).toHaveCount(1);
  await expect(page.locator('[data-node="beta"].highlight')).toHaveCount(1);
  await beta.click();
  await expect(page.locator('diagram-canvas [data-node].highlight')).toHaveCount(0);

  // Replay: the draft as it stood after each step, without changing it.
  const back = card.getByRole('button', { name: 'Step back' });
  const forward = card.getByRole('button', { name: 'Step forward' });
  await back.click();
  await expect(card.locator('.replay output')).toHaveText('Step 2 of 3');
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(2);
  await back.click();
  await expect(card.locator('.replay output')).toHaveText('Step 1 of 3');
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(1);
  await expect(back).toBeDisabled();
  await forward.click();
  await forward.click();
  await expect(card.locator('.replay output')).toHaveText('Step 3 of 3');
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(3);
  // Replay looked; Apply still takes the whole draft.
  await back.click();
  await back.click();
  await card.getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('diagram-canvas [data-node]')).toHaveCount(3);
  await expect(page.locator('diagram-canvas .previewing')).toHaveCount(0);
});
