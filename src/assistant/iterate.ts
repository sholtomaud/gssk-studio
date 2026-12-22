/**
 * The assistant iterates a model until it meets its acceptance criteria
 * (issue #60, ADR 0044): build → check → calibrate → simulate → test against
 * the criteria → diagnose → revise, until they pass, a budget runs out, it
 * stops making progress, or the person stops it.
 *
 * One orchestrator, one conversation: each iteration is one turn of the
 * assistant, on a draft that carries over. Deterministic app code checks the
 * criteria (NFR-HON-002); the LLM only reads the report and chooses the next
 * edit. The criteria live outside the model and outside the tool set, so the
 * orchestrator can neither read them back as editable nor change them.
 * Every iteration is a checkpoint the person can step through, compare and
 * roll back to. DOM-free.
 */
import { runTurn, type Activity } from './conversation.ts';
import type { Gate } from './egress.ts';
import type { ProviderConfig, Tokens, Turn } from './providers.ts';
import { TOOLS, type ToolContext } from './tools.ts';
import {
  describeCriterion,
  evaluateCriteria,
  type Criterion,
  type CriterionResult,
} from './bench.ts';
import { fitSeries } from '../fit/stats.ts';
import { observationsInModelUnits } from '../model/unit-checks.ts';
import type { StudioModel } from '../model/types.ts';

/**
 * A run's NSE against each observation series, in the model's units, as
 * calibration compares them: the `fit` criterion's figure, from the kernel's
 * run (NFR-HON-001), never from the LLM.
 */
export function nseFromRun(
  m: StudioModel,
  run: {
    times: ArrayLike<number>;
    nodes: { id: string; values: ArrayLike<number> }[];
    flows: { id: string; values: ArrayLike<number> }[];
  }
): Map<string, number> {
  const out = new Map<string, number>();
  for (const o of observationsInModelUnits(m)) {
    if (!o.target) continue;
    const series = o.target.startsWith('flow:')
      ? run.flows.find((f) => f.id === o.target!.slice(5))
      : run.nodes.find((n) => n.id === o.target);
    if (series) out.set(o.id, fitSeries(run.times, series.values, o.times, o.values).nse);
  }
  return out;
}

/** The tools the orchestrator gets: the assistant's own, none that touch the criteria. */
export const LOOP_TOOLS = TOOLS;

export interface LoopBudget {
  /** Iterations (assistant turns) at most. */
  maxIterations: number;
  /** Stop after this many iterations in a row with no improvement. */
  patience: number;
  /** Tokens (input and output, as the provider counts them) at most. */
  maxTokens?: number;
  /** Wall time at most, in milliseconds. */
  maxWallMs?: number;
}

/** What the person approved once (ADR 0044): the goal, its criteria and the budget. */
export interface LoopGoal {
  request: string;
  /** Interim criteria (src/assistant/bench.ts) until #58 defines the app's own. */
  criteria: readonly Criterion[];
  budget: LoopBudget;
}

export interface Checkpoint {
  iteration: number;
  /** The draft after this iteration. */
  draft: StudioModel;
  /** This iteration's card lines. */
  steps: string[];
  activity: Activity[];
  results: CriterionResult[];
  passed: number;
  total: number;
  /** For comparing iterations: criteria passed, then the fits' NSE. */
  score: number;
  toolErrors: number;
  tokens: Tokens;
  /** The assistant's words in this iteration. */
  text: string;
}

export type LoopStop =
  'passed' | 'iterations' | 'tokens' | 'time' | 'stalled' | 'stopped' | 'refusal' | 'error';

export interface LoopOutcome {
  stop: LoopStop;
  checkpoints: Checkpoint[];
  tokens: Tokens;
  /** One or two sentences for the person: how it ended and what still fails. */
  summary: string;
  error?: string;
}

/** Criteria passed count most; a fit's NSE (clipped to −1…1) breaks ties. */
export function scoreOf(results: readonly CriterionResult[]): number {
  const fits = results.filter((r) => r.criterion.kind === 'fit' && r.value !== undefined);
  const nse = fits.length
    ? fits.reduce((a, r) => a + Math.max(-1, Math.min(1, r.value ?? -1)), 0) / fits.length
    : 0;
  return results.filter((r) => r.pass).length + 0.1 * nse;
}

const line = (r: CriterionResult) =>
  `${r.pass ? 'pass' : 'FAIL'} ${describeCriterion(r.criterion)}: ${r.detail}`;

/** What the orchestrator is told after an iteration: which criteria fail and by how much. */
export function iterationReport(
  iteration: number,
  goal: LoopGoal,
  results: readonly CriterionResult[],
  left: { iterationsLeft: number }
): string {
  const failing = results.filter((r) => !r.pass);
  return [
    `[Iteration ${iteration} report, from the app's own checks]`,
    ...results.map(line),
    '',
    failing.length
      ? `${failing.length} of ${results.length} criteria still fail. Diagnose why from the model, the checks and any calibration, then make one structural change or calibration that addresses a failing criterion, and say which failing criterion it addresses. Fit rates with calibrate rather than guessing them. You cannot change the criteria or the budget.`
      : 'Every criterion passes.',
    `${left.iterationsLeft} iterations left. Goal: ${goal.request}`,
  ].join('\n');
}

function opening(goal: LoopGoal): string {
  return [
    goal.request,
    '',
    '[You are working on your own, in view, until the model meets these acceptance criteria, which the person set and only they can change. After each of your turns the app checks them and tells you which fail.]',
    ...goal.criteria.map((c) => `- ${describeCriterion(c)}`),
    `Budget: at most ${goal.budget.maxIterations} iterations${goal.budget.maxTokens ? ` and ${goal.budget.maxTokens} tokens` : ''}; the loop stops after ${goal.budget.patience} iterations without improvement.`,
  ].join('\n');
}

export async function runLoop(opts: {
  cfg: ProviderConfig;
  key: string | undefined;
  /** The approved run's gate (Gate.scope), so it does not ask before every call. */
  gate: Gate;
  goal: LoopGoal;
  /** Its draft is the model the loop starts from; it carries the edits across iterations. */
  ctx: ToolContext;
  /** A run's NSE against an observation series, for `fit` criteria (the app's kernel). */
  nse?: (m: StudioModel) => Promise<(m: StudioModel, observation: string) => number | undefined>;
  /** Checked between iterations: Pause or Stop. */
  signal?: { stopped: boolean };
  history?: Turn[];
  onCheckpoint?: (c: Checkpoint) => void;
  onDraft?: (draft: StudioModel) => void;
  onActivity?: (step: Activity) => void;
  onStep?: (name: string) => void;
  now?: () => number;
}): Promise<LoopOutcome> {
  const { goal, ctx } = opts;
  const now = opts.now ?? (() => Date.now());
  const t0 = now();
  const history = opts.history ?? [];
  const tokens: Tokens = { input: 0, output: 0 };
  const checkpoints: Checkpoint[] = [];
  const evaluate = async (m: StudioModel) =>
    evaluateCriteria(m, goal.criteria, opts.nse ? await opts.nse(m) : undefined);
  let best = scoreOf(await evaluate(ctx.draft));
  let stale = 0;
  let last: CriterionResult[] = [];
  const end = (stop: LoopStop, error?: string): LoopOutcome => {
    const n = checkpoints.length;
    const failing = last.filter((r) => !r.pass).map(line);
    const why = {
      passed: '',
      iterations: ' (the iteration budget)',
      tokens: ' (the token budget)',
      time: ' (the time budget)',
      stalled: ` (no improvement in ${goal.budget.patience} iterations)`,
      stopped: ' (stopped by you)',
      refusal: ' (the model declined)',
      error: '',
    }[stop];
    const summary =
      stop === 'passed'
        ? `Passed all ${last.length} criteria after ${n} iteration${n === 1 ? '' : 's'}.`
        : `Stopped after ${n} iteration${n === 1 ? '' : 's'}${why}${error ? `: ${error}` : ''}.${failing.length ? ` Still failing: ${failing.join('; ')}` : ''}`;
    return { stop, checkpoints, tokens, summary, ...(error ? { error } : {}) };
  };
  for (let i = 1; i <= goal.budget.maxIterations; i++) {
    const userText =
      i === 1
        ? opening(goal)
        : iterationReport(i - 1, goal, last, {
            iterationsLeft: goal.budget.maxIterations - i + 1,
          });
    const steps: string[] = [];
    const activity: Activity[] = [];
    ctx.steps = steps;
    const turnStart = history.length;
    let text = '';
    let turnTokens: Tokens = { input: 0, output: 0 };
    let stop: string;
    try {
      const out = await runTurn({
        cfg: opts.cfg,
        key: opts.key,
        gate: opts.gate,
        history,
        userText,
        ctx,
        tools: LOOP_TOOLS,
        ...(opts.onStep ? { onStep: opts.onStep } : {}),
        ...(opts.onDraft ? { onDraft: opts.onDraft } : {}),
        onActivity: (a) => {
          activity.push(a);
          opts.onActivity?.(a);
        },
      });
      text = out.text;
      turnTokens = out.tokens;
      stop = out.stop;
    } catch (err) {
      return end('error', err instanceof Error ? err.message : String(err));
    }
    tokens.input += turnTokens.input;
    tokens.output += turnTokens.output;
    last = await evaluate(ctx.draft);
    const score = scoreOf(last);
    const c: Checkpoint = {
      iteration: i,
      draft: ctx.draft,
      steps,
      activity,
      results: last,
      passed: last.filter((r) => r.pass).length,
      total: last.length,
      score,
      toolErrors: history
        .slice(turnStart)
        .flatMap((t) => (t.role === 'tool' ? t.results : []))
        .filter((r) => r.isError).length,
      tokens: turnTokens,
      text,
    };
    checkpoints.push(c);
    opts.onCheckpoint?.(c);
    if (c.passed === c.total) return end('passed');
    if (stop === 'refusal') return end('refusal');
    if (score > best + 1e-9) {
      best = score;
      stale = 0;
    } else stale++;
    if (stale >= goal.budget.patience) return end('stalled');
    if (
      goal.budget.maxTokens !== undefined &&
      tokens.input + tokens.output >= goal.budget.maxTokens
    )
      return end('tokens');
    if (goal.budget.maxWallMs !== undefined && now() - t0 >= goal.budget.maxWallMs)
      return end('time');
    if (opts.signal?.stopped) return end('stopped');
  }
  return end('iterations');
}
