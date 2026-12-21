/**
 * The assistant's benchmark (issue #61): a fixed set of modelling tasks it is
 * scored against, so a change to the system prompt, the tools or the LLM is
 * measured before it ships. DOM-free: the tasks live in `tests/bench/`,
 * replay mode runs in the kernel tests (CI), live mode in `scripts/bench.ts`.
 *
 * A task's acceptance criteria are a small fixed set until #58 defines the
 * app's own; each is checked by app code, never by the LLM (NFR-HON-002).
 */
import { runTurn } from './conversation.ts';
import { createGate } from './egress.ts';
import type { ProviderConfig, Turn } from './providers.ts';
import { losslessStorages, unpaidTransactions, type ToolContext } from './tools.ts';
import { hasErrors, validate } from '../model/validate.ts';
import type { StudioModel } from '../model/types.ts';

/** A symbol by type, label (any case), or both. */
export interface SymbolRef {
  type?: string;
  label?: string;
}

export type Criterion =
  /** The app's checks report no errors. */
  | { kind: 'no-errors' }
  /** At least `min` (default 1) symbols match. */
  | { kind: 'symbol'; ref: SymbolRef; min?: number }
  /** A flow runs from a matching symbol to another. */
  | { kind: 'flow'; from: SymbolRef; to: SymbolRef }
  /** Every storage of energy or materials drains to a heat sink. */
  | { kind: 'storages-lose' }
  /** There is a transaction, and every transaction has its money flow. */
  | { kind: 'paid' }
  /** The run fits an observation series with at least this Nash–Sutcliffe efficiency. */
  | { kind: 'fit'; observation: string; minNse: number };

export interface CriterionResult {
  criterion: Criterion;
  pass: boolean;
  detail: string;
}

const norm = (s: string | undefined) => (s ?? '').trim().toLowerCase();

function matches(m: StudioModel, ref: SymbolRef): string[] {
  return m.nodes
    .filter(
      (n) =>
        (!ref.type || n.type === ref.type) &&
        (!ref.label || norm(n.visual.label ?? n.id) === norm(ref.label))
    )
    .map((n) => n.id);
}

const refText = (r: SymbolRef) =>
  [r.type, r.label ? `“${r.label}”` : ''].filter(Boolean).join(' ') || 'any symbol';

export function describeCriterion(c: Criterion): string {
  switch (c.kind) {
    case 'no-errors':
      return 'The app’s checks report no errors';
    case 'symbol':
      return `${c.min && c.min > 1 ? `At least ${c.min} × ` : 'A '}${refText(c.ref)}`;
    case 'flow':
      return `A flow from ${refText(c.from)} to ${refText(c.to)}`;
    case 'storages-lose':
      return 'Every storage drains to a heat sink';
    case 'paid':
      return 'Every transaction has its money flow';
    case 'fit':
      return `Fits ${c.observation} with NSE ≥ ${c.minNse}`;
  }
}

/**
 * Check a model against criteria. `nse` gives the run's fit to an
 * observation series (the kernel's run), or undefined when there is none.
 */
export function evaluateCriteria(
  m: StudioModel,
  criteria: readonly Criterion[],
  nse?: (m: StudioModel, observation: string) => number | undefined
): CriterionResult[] {
  return criteria.map((criterion) => {
    const r = (pass: boolean, detail: string): CriterionResult => ({ criterion, pass, detail });
    switch (criterion.kind) {
      case 'no-errors': {
        const errors = validate(m).filter((i) => i.severity === 'error');
        return r(!hasErrors(errors), errors.map((e) => e.message).join('; ') || 'No errors.');
      }
      case 'symbol': {
        const n = matches(m, criterion.ref).length;
        return r(n >= (criterion.min ?? 1), `${n} found.`);
      }
      case 'flow': {
        const from = new Set(matches(m, criterion.from));
        const to = new Set(matches(m, criterion.to));
        const e = m.edges.find((x) => from.has(x.origin) && to.has(x.target));
        return r(!!e, e ? `${e.id}.` : 'No such flow.');
      }
      case 'storages-lose': {
        const lossless = losslessStorages(m);
        return r(
          lossless.length === 0,
          lossless.length ? `No loss: ${lossless.join(', ')}.` : 'All lose.'
        );
      }
      case 'paid': {
        const marked = m.edges.filter((e) => e.visual?.transaction).length;
        const unpaid = unpaidTransactions(m);
        return r(
          marked > 0 && unpaid.length === 0,
          marked === 0
            ? 'No transaction.'
            : unpaid.length
              ? `Unpaid: ${unpaid.join(', ')}.`
              : 'All paid.'
        );
      }
      case 'fit': {
        const v = nse?.(m, criterion.observation);
        if (v === undefined) return r(false, 'No fit available.');
        return r(Number.isFinite(v) && v >= criterion.minNse, `NSE ${v.toFixed(3)}.`);
      }
    }
  });
}

export interface Counts {
  matched: number;
  missing: number;
  extra: number;
}

export interface StructuralDistance {
  symbols: Counts;
  flows: Counts;
  /** Missing plus extra symbols and flows: 0 is the reference's structure. */
  distance: number;
}

/**
 * How far a model's structure is from the reference: symbols matched by type
 * and label first, then by type alone; flows matched by their matched ends.
 * Layout, values and ids are ignored.
 */
export function structuralDistance(reference: StudioModel, got: StudioModel): StructuralDistance {
  const pair = new Map<string, string>();
  const free = new Set(got.nodes.map((n) => n.id));
  const pass = (sameLabel: boolean) => {
    for (const r of reference.nodes) {
      if (pair.has(r.id)) continue;
      const g = got.nodes.find(
        (n) =>
          free.has(n.id) &&
          n.type === r.type &&
          (!sameLabel || norm(n.visual.label ?? n.id) === norm(r.visual.label ?? r.id))
      );
      if (g) {
        pair.set(r.id, g.id);
        free.delete(g.id);
      }
    }
  };
  pass(true);
  pass(false);
  const symbols: Counts = {
    matched: pair.size,
    missing: reference.nodes.length - pair.size,
    extra: free.size,
  };
  const unused = new Set(got.edges.map((e) => e.id));
  let matched = 0;
  for (const e of reference.edges) {
    const from = pair.get(e.origin);
    const to = pair.get(e.target);
    const g = got.edges.find((x) => unused.has(x.id) && x.origin === from && x.target === to);
    if (g) {
      matched++;
      unused.delete(g.id);
    }
  }
  const flows: Counts = { matched, missing: reference.edges.length - matched, extra: unused.size };
  return {
    symbols,
    flows,
    distance: symbols.missing + symbols.extra + flows.missing + flows.extra,
  };
}

// ---- running a task -----------------------------------------------------------

export interface BenchTask {
  id: string;
  title: string;
  /** What the person asks, as they would type it. */
  request: string;
  /** The model the request is made on (synthetic, NFR-PRIV-002). */
  start: () => StudioModel;
  /** A model that meets the request, for the structural distance. */
  reference: () => StudioModel;
  criteria: Criterion[];
  /** Recorded replies (OpenAI chat-completions JSON) for replay mode, in order. */
  replay: unknown[];
}

export interface Tokens {
  input: number;
  output: number;
}

export interface TaskScore {
  id: string;
  title: string;
  criteria: { passed: number; total: number; failed: string[] };
  structure: StructuralDistance;
  /** Lines on the turn's card. */
  steps: number;
  toolCalls: number;
  toolErrors: number;
  refusals: number;
  tokens: Tokens;
  /** From the token counts and a price per million tokens, when one is given. */
  costUsd: number | null;
  wallMs: number;
  stop: string;
  /** The turn failed: what went wrong. */
  error?: string;
}

export interface BenchReport {
  label: string;
  mode: 'replay' | 'live';
  provider: string;
  model: string;
  at: string;
  tasks: TaskScore[];
  totals: ReturnType<typeof totalsOf>;
}

/** Token counts in a reply: Anthropic's or OpenAI's names. */
export function usageOf(json: unknown): Tokens {
  const u = ((json ?? {}) as { usage?: Record<string, unknown> }).usage ?? {};
  const n = (...keys: string[]) => {
    for (const k of keys) if (typeof u[k] === 'number') return u[k] as number;
    return 0;
  };
  return {
    input: n('input_tokens', 'prompt_tokens'),
    output: n('output_tokens', 'completion_tokens'),
  };
}

const PLAIN = {
  model: 'replay',
  choices: [{ message: { content: 'Done.' }, finish_reason: 'stop' }],
};

/** A fetch that answers with recorded replies in order, then a plain answer (replay mode). */
export function replayFetch(replies: readonly unknown[]): typeof fetch {
  const queue = [...replies];
  return (async () =>
    new Response(JSON.stringify(queue.shift() ?? PLAIN), {
      headers: { 'content-type': 'application/json' },
    })) as unknown as typeof fetch;
}

export interface RunOptions {
  cfg: ProviderConfig;
  key: string | undefined;
  /** The network (live) or the recording (replay). */
  fetch: typeof fetch;
  /** Run and calibrate on the kernel, as the app does. */
  tools: Pick<ToolContext, 'run' | 'calibrate' | 'runEnergese'>;
  /** The run's NSE against an observation series, for `fit` criteria. */
  nse?: (m: StudioModel, observation: string) => number | undefined;
  /** USD per million input and output tokens, for the cost. */
  price?: { input: number; output: number };
  now?: () => number;
}

/** Run one task as one turn of the assistant, without streaming, and score it. */
export async function runTask(task: BenchTask, o: RunOptions): Promise<TaskScore> {
  const now = o.now ?? (() => performance.now());
  const tokens: Tokens = { input: 0, output: 0 };
  // Every reply passes through here, so its token counts are added up.
  const counted = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const res = await o.fetch(input, init);
    try {
      const u = usageOf(await res.clone().json());
      tokens.input += u.input;
      tokens.output += u.output;
    } catch {
      // Not JSON: nothing to count.
    }
    return res;
  }) as typeof fetch;
  const gate = createGate({ fetch: counted, consent: async () => 'send-always' });
  const ctx: ToolContext = {
    draft: task.start(),
    steps: [],
    author: { provider: o.cfg.kind, model: o.cfg.model },
    ...o.tools,
    now: () => '2026-01-01T00:00:00.000Z',
  };
  const history: Turn[] = [];
  let toolCalls = 0;
  let stop = 'error';
  let error: string | undefined;
  const t0 = now();
  try {
    const out = await runTurn({
      cfg: o.cfg,
      key: o.key,
      gate,
      history,
      userText: task.request,
      ctx,
      onStep: () => toolCalls++,
    });
    stop = out.stop;
  } catch (err) {
    error = err instanceof Error ? err.message : String(err);
  }
  const wallMs = Math.round(now() - t0);
  const toolErrors = history
    .flatMap((t) => (t.role === 'tool' ? t.results : []))
    .filter((r) => r.isError).length;
  const results = evaluateCriteria(ctx.draft, task.criteria, o.nse);
  return {
    id: task.id,
    title: task.title,
    criteria: {
      passed: results.filter((r) => r.pass).length,
      total: results.length,
      failed: results
        .filter((r) => !r.pass)
        .map((r) => `${describeCriterion(r.criterion)}: ${r.detail}`),
    },
    structure: structuralDistance(task.reference(), ctx.draft),
    steps: ctx.steps.length,
    toolCalls,
    toolErrors,
    refusals: stop === 'refusal' ? 1 : 0,
    tokens,
    costUsd: o.price ? (tokens.input * o.price.input + tokens.output * o.price.output) / 1e6 : null,
    wallMs,
    stop,
    ...(error ? { error } : {}),
  };
}

export function totalsOf(tasks: readonly TaskScore[]) {
  const sum = (f: (t: TaskScore) => number) => tasks.reduce((a, t) => a + f(t), 0);
  return {
    tasks: tasks.length,
    /** Tasks whose every criterion passed. */
    solved: tasks.filter((t) => t.criteria.passed === t.criteria.total && !t.error).length,
    criteriaPassed: sum((t) => t.criteria.passed),
    criteriaTotal: sum((t) => t.criteria.total),
    distance: sum((t) => t.structure.distance),
    toolCalls: sum((t) => t.toolCalls),
    toolErrors: sum((t) => t.toolErrors),
    refusals: sum((t) => t.refusals),
    tokens: { input: sum((t) => t.tokens.input), output: sum((t) => t.tokens.output) },
    costUsd: tasks.every((t) => t.costUsd !== null) ? sum((t) => t.costUsd ?? 0) : null,
    wallMs: sum((t) => t.wallMs),
  };
}

/** Two runs side by side, task by task, in Markdown (run a → run b). */
export function compareReports(a: BenchReport, b: BenchReport): string {
  const ta = a.totals;
  const tb = b.totals;
  const arrow = (x: unknown, y: unknown) => `${String(x)} → ${String(y)}`;
  const lines = [
    `# Assistant benchmark: ${a.label} → ${b.label}`,
    '',
    `- ${a.label}: ${a.mode}, ${a.provider} ${a.model}, ${a.at}`,
    `- ${b.label}: ${b.mode}, ${b.provider} ${b.model}, ${b.at}`,
    '',
    `Solved: ${ta.solved}/${ta.tasks} → ${tb.solved}/${tb.tasks}. Criteria: ${arrow(`${ta.criteriaPassed}/${ta.criteriaTotal}`, `${tb.criteriaPassed}/${tb.criteriaTotal}`)}. Structural distance: ${arrow(ta.distance, tb.distance)}. Tool calls: ${arrow(ta.toolCalls, tb.toolCalls)} (errors ${arrow(ta.toolErrors, tb.toolErrors)}). Tokens in/out: ${arrow(`${ta.tokens.input}/${ta.tokens.output}`, `${tb.tokens.input}/${tb.tokens.output}`)}.${ta.costUsd !== null || tb.costUsd !== null ? ` Cost (USD): ${arrow(ta.costUsd?.toFixed(4) ?? '–', tb.costUsd?.toFixed(4) ?? '–')}.` : ''}`,
    '',
    '| Task | Criteria | Distance | Tool calls | Tool errors | Tokens in/out | Time (ms) |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];
  const ids = [...new Set([...a.tasks, ...b.tasks].map((t) => t.id))];
  for (const id of ids) {
    const x = a.tasks.find((t) => t.id === id);
    const y = b.tasks.find((t) => t.id === id);
    const c = (t?: TaskScore) => (t ? `${t.criteria.passed}/${t.criteria.total}` : '–');
    const f = (t: TaskScore | undefined, g: (t: TaskScore) => unknown) => (t ? String(g(t)) : '–');
    lines.push(
      `| ${id} | ${arrow(c(x), c(y))} | ${arrow(
        f(x, (t) => t.structure.distance),
        f(y, (t) => t.structure.distance)
      )} | ${arrow(
        f(x, (t) => t.toolCalls),
        f(y, (t) => t.toolCalls)
      )} | ${arrow(
        f(x, (t) => t.toolErrors),
        f(y, (t) => t.toolErrors)
      )} | ${arrow(
        f(x, (t) => `${t.tokens.input}/${t.tokens.output}`),
        f(y, (t) => `${t.tokens.input}/${t.tokens.output}`)
      )} | ${arrow(
        f(x, (t) => t.wallMs),
        f(y, (t) => t.wallMs)
      )} |`
    );
  }
  const failed = b.tasks.filter((t) => t.criteria.failed.length || t.error);
  if (failed.length) {
    lines.push('', `## Still failing in ${b.label}`, '');
    for (const t of failed)
      lines.push(
        `- **${t.id}**: ${[...(t.error ? [t.error] : []), ...t.criteria.failed].join('; ')}`
      );
  }
  return `${lines.join('\n')}\n`;
}
