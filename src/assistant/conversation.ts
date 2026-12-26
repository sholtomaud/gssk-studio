/**
 * One turn of the assistant (M12, ADR 0016): send the conversation, run the
 * tools it asks for on the turn's draft, send their results back, until it
 * answers in words. DOM-free; the chat panel supplies the gate and the run.
 */
import { STREAMED, type Gate } from './egress.ts';
import {
  chatRequest,
  parseReply,
  streamReader,
  type ProviderConfig,
  type Turn,
  type TurnImage,
} from './providers.ts';
import {
  callTool,
  modelBrief,
  placeUnplaced,
  symbolCatalogue,
  CHAT_TOOLS,
  type ToolContext,
  type ToolSpec,
} from './tools.ts';
import { proposedChanges, type ProposedChanges } from '../model/diff.ts';
import type { StudioModel } from '../model/types.ts';

/**
 * One step of a turn as the person watches it (issue #57): a tool call that
 * changed the draft, the lines it added to the card, the draft before and
 * after, and what it touched, so the step can be highlighted and replayed.
 */
export interface Activity {
  /** The tool that made it, or `place` for the end-of-turn layout. */
  tool: string;
  lines: string[];
  before: StudioModel;
  after: StudioModel;
  touched: ProposedChanges;
}

/** Tool rounds in one turn before the assistant must stop and answer. */
export const MAX_ROUNDS = 12;

export const SYSTEM_PROMPT = `You are the assistant in GSSK Studio, a browser app for drawing H.T. Odum's energy systems diagrams and running them on the GSSK simulation kernel. You help people build valid models of their own systems, and learn the language as they go.

Each message from the person starts with a short summary of their model as it is now. Answer about that model.

How to answer:
- Be brief and specific: a few sentences, or a short list. Name the symbols you mean by their labels. Use Markdown sparingly: bold for a term, a short list for steps.
- When the person asks for a change, or asks whether something should be done and the answer is yes, make it with your tools in the same turn rather than only describing it. Then say in a sentence or two what you did and why. Your edits reach their model only as a card they apply, so acting is safe.
- Keep each turn to a few related changes. Read the checks each tool returns and fix what they report: the app's checks, not your own guesses, say what is valid.
- Lay symbols out by rank, not raw coordinates: leave x and y null when adding (the app places new symbols by Odum's layout when your turn ends), use place to put one beside another, and tidy_layout when the person asks for a tidier diagram.
- Declare a carrier before using it: money by its ISO 4217 currency, physical things by a UCUM unit (kL, kW.h, kg).

Odum's energy systems language:
- The app has a reference on it, odum_reference: each symbol (what it means, how to draw it here, common mistakes) and each convention (losses, money, materials, information, layout, flow logics, how to build a model). Read the entry before explaining a symbol or convention, or when unsure how to draw something, and answer from it rather than from memory.
- The rules that matter most: every storage of energy or materials has a loss to a heat sink (add_loss); money circulates against what it buys and never goes to a heat sink; producers and consumers have their heat sink built in.
- When the person says buy, pay, bill, sell or purchase, make the goods flow, its transaction and the money counter-flow in the same turn, with add_purchase. A purchase without its money flow is invalid; if the summary lists marked transactions with no money flow, add it.

Numbers:
- You never produce a result. Levels, flows, prices and any outcome come only from run_model, quoted with the run id it returns.
- You may set inputs (initial values, capacities, rates k) when the person has none. Each one is shown to them as your assumption, so give a short reason in "why".
- When the model has observations, fit its rates to them with calibrate rather than guessing; report a fit only with the figures calibrate returns.
- Before calibrating, fix every unit and dimension error get_checks reports (marked blocks: "calibration"): a fit can hide a unit error behind an absurd rate, so calibrate refuses until they are fixed. Set the model's time unit with set_time_unit when rates need it.
- For a whole new structure, or many changes at once, you may write an Energese script with propose_energese instead of many small edits.
- State no other figure as fact.

Symbols you can add:
${symbolCatalogue()}`;

export interface TurnOutcome {
  /** The assistant's words in this turn, every round's, in order. */
  text: string;
  /** Why it stopped: answered, ran out of rounds, refused, or hit the output limit. */
  stop: 'end' | 'rounds' | 'refusal' | 'max_tokens' | 'other';
  /** Every tool result of the turn, as sent back: the figures a reply may quote. */
  toolText: string[];
  model: string;
  /** Tokens the provider counted over the turn's rounds. */
  tokens: { input: number; output: number };
}

/**
 * Run one turn. `history` is appended to in place (the person's message, each
 * assistant message and each tool result), so the next turn replays it
 * unchanged. Edits land on `ctx.draft` and `ctx.steps`.
 */
export async function runTurn(opts: {
  cfg: ProviderConfig;
  key: string | undefined;
  gate: Gate;
  history: Turn[];
  userText: string;
  /** Photos sent with the person's message (FR-VAL-011): once, in this message only. */
  images?: readonly TurnImage[];
  ctx: ToolContext;
  /** The tools offered, all of the chat's by default; a call to any other is refused. */
  tools?: readonly ToolSpec[];
  onStep?: (text: string) => void;
  /** After each tool call that changed the draft: the draft as it now stands, to draw live. */
  onDraft?: (draft: StudioModel) => void;
  /** Ask for a streamed reply and hand on its text as it arrives. */
  onText?: (piece: string) => void;
  /** After each tool call that changed the draft: the step, for the activity log. */
  onActivity?: (step: Activity) => void;
}): Promise<TurnOutcome> {
  const { cfg, key, gate, history, ctx } = opts;
  const tools = opts.tools ?? CHAT_TOOLS;
  // The model as it is, so the reply is about it; the person's words follow.
  history.push({
    role: 'user',
    text: `[The model now]\n${modelBrief(ctx.draft)}\n\n${opts.userText}`,
    ...(opts.images?.length ? { images: [...opts.images] } : {}),
  });
  const toolText: string[] = [];
  const tokens = { input: 0, output: 0 };
  const said: string[] = [];
  let model = cfg.model;
  const stream = !!opts.onText;
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const req = chatRequest(cfg, { system: SYSTEM_PROMPT, turns: history, tools, stream });
    const reader = streamReader(cfg);
    let first = true;
    // Each call runs as soon as its arguments are complete in the stream (issue #57), one
    // after another on the draft, while the model is still writing the next.
    const ran: { id: string; name: string; result: Promise<ToolOutcome> }[] = [];
    let chain: Promise<unknown> = Promise.resolve();
    const start = (call: { id: string; name: string; input: Record<string, unknown> }) => {
      const result = chain.then(() => runCall(ctx, call, tools, opts));
      chain = result.catch(() => {});
      ran.push({ id: call.id, name: call.name, result });
    };
    let got: unknown;
    try {
      got = await gate.send(cfg, key, req, undefined, (data) => {
        const piece = reader.push(data);
        for (const call of reader.completed().slice(ran.length)) start(call);
        if (!piece) return;
        // A new round's words start a new paragraph after the last round's.
        if (first && said.length) opts.onText?.('\n\n');
        first = false;
        opts.onText?.(piece);
      });
    } finally {
      // Nothing touches the draft after the turn has ended, even when the stream failed.
      await chain;
    }
    const reply = got === STREAMED ? reader.reply() : parseReply(cfg, got);
    // A server that ignored the request to stream: show its words now.
    if (got !== STREAMED && reply.text) {
      if (said.length) opts.onText?.('\n\n');
      opts.onText?.(reply.text);
    }
    if (reply.text.trim()) said.push(reply.text.trim());
    model = reply.model;
    tokens.input += reply.usage.input;
    tokens.output += reply.usage.output;
    history.push({ role: 'assistant', text: reply.text, calls: reply.calls, raw: reply.raw });
    const text = said.join('\n\n');
    if (reply.stop === 'refusal') return { text, stop: 'refusal', toolText, model, tokens };
    if (reply.calls.length === 0) {
      const stop = reply.stop === 'tool' ? 'other' : reply.stop;
      settle(ctx, opts);
      return { text, stop, toolText, model, tokens };
    }
    // Calls the stream did not complete early (or a reply that did not stream) run now.
    for (const call of reply.calls.slice(ran.length)) start(call);
    // Every call's result goes back in one message, in order, failed ones marked.
    const results: { id: string; content: string; isError?: boolean }[] = [];
    for (const r of ran) {
      const out = await r.result;
      toolText.push(out.content);
      results.push({ id: r.id, content: out.content, ...(out.ok ? {} : { isError: true }) });
    }
    history.push({ role: 'tool', results });
  }
  settle(ctx, opts);
  return {
    text: [
      ...said,
      'I stopped after many steps without finishing. Apply or discard what I did, then ask me to continue.',
    ].join('\n\n'),
    stop: 'rounds',
    toolText,
    model,
    tokens,
  };
}

interface ToolOutcome {
  ok: boolean;
  content: string;
}

type Watchers = {
  onStep?: (text: string) => void;
  onDraft?: (draft: StudioModel) => void;
  onActivity?: (step: Activity) => void;
};

/** Run one call on the draft, and tell the watchers what it changed. */
async function runCall(
  ctx: ToolContext,
  call: { name: string; input: Record<string, unknown> },
  tools: readonly ToolSpec[],
  w: Watchers
): Promise<ToolOutcome> {
  w.onStep?.(call.name);
  if (!tools.some((t) => t.name === call.name))
    return { ok: false, content: JSON.stringify({ error: `There is no tool “${call.name}”.` }) };
  const was = ctx.draft;
  const lines = ctx.steps.length;
  const r = await callTool(ctx, call.name, call.input);
  changed(ctx, call.name, was, lines, w);
  return { ok: r.ok, content: JSON.stringify(r.result) };
}

function changed(
  ctx: ToolContext,
  tool: string,
  was: StudioModel,
  lines: number,
  w: Watchers
): void {
  if (ctx.draft === was) return;
  w.onDraft?.(ctx.draft);
  w.onActivity?.({
    tool,
    lines: ctx.steps.slice(lines),
    before: was,
    after: ctx.draft,
    touched: proposedChanges(was, ctx.draft),
  });
}

/** At the end of a turn, place what it added without a position (issue #31). */
function settle(ctx: ToolContext, w: Watchers): void {
  const was = ctx.draft;
  const lines = ctx.steps.length;
  placeUnplaced(ctx);
  changed(ctx, 'place', was, lines, w);
}
