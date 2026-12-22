/**
 * Checking a building block on the pinned kernel (ADR 0017): how far it has
 * earned trust. The library's CI runs this on every block; the studio can run
 * it on a block file too. Each level needs the ones before it:
 *
 * 1. structural: the model checks find no error;
 * 2. runs: it runs to the end, twice, to the same numbers;
 * 3. fitted: every test reproduces its observations within its fitness.
 *
 * `reviewed` is a person's sign-off in a merged review; no run can earn it.
 */
import { blockModel, unsourcedInputs, type Block, type BlockTest } from '../model/blocks.ts';
import { setParam } from '../fit/parameters.ts';
import { fitSeries, type FitStats } from '../fit/stats.ts';
import { validate, type Issue } from '../model/validate.ts';
import type { StudioModel, TrustLevel } from '../model/types.ts';
import type { GsskKernel } from './gssk.ts';
import { runModel, type RunResult } from './run.ts';

export interface TestReport {
  id: string;
  pass: boolean;
  /** Per observation series: its target and the fit, or why it could not be compared. */
  series: { target: string; stats?: FitStats; error?: string }[];
  error?: string;
}

export interface BlockReport {
  trust: Exclude<TrustLevel, 'reviewed'>;
  kernel: { version: string; sha256: string };
  /** The model checks' errors, when it is not even structural. */
  errors: Issue[];
  /** Why it stopped short of `runs`, if it did. */
  runProblem?: string;
  tests: TestReport[];
  /** Inputs with no source: the library refuses a block with any (ADR 0017). */
  unsourced: string[];
}

/** The block's model with a test's settings applied. */
export function testModel(b: Block, t: BlockTest): StudioModel {
  const m = blockModel(b);
  m.config = { ...m.config, ...t.config };
  for (const [k, v] of Object.entries(t.set ?? {})) setParam(m, k, v);
  for (const [k, f] of Object.entries(t.forcing ?? {})) {
    const [kind, id] = k.split(':');
    const target =
      kind === 'node' ? m.nodes.find((n) => n.id === id) : m.edges.find((e) => e.id === id);
    if (target) target.forcing = structuredClone(f);
  }
  return m;
}

function seriesOf(r: RunResult, target: string): Float64Array | undefined {
  if (target.startsWith('flow:')) return r.flows.find((f) => f.id === target.slice(5))?.values;
  return r.nodes.find((n) => n.id === target)?.values;
}

function passes(t: BlockTest, s: FitStats): boolean {
  const v = s[t.fitness.stat];
  if (!Number.isFinite(v) || s.n === 0) return false;
  if (t.fitness.min !== undefined && v < t.fitness.min) return false;
  if (t.fitness.max !== undefined && v > t.fitness.max) return false;
  return true;
}

async function runTest(kernel: GsskKernel, b: Block, t: BlockTest): Promise<TestReport> {
  let r: RunResult;
  try {
    r = await runModel(kernel, testModel(b, t));
  } catch (e) {
    return { id: t.id, pass: false, series: [], error: (e as Error).message };
  }
  if (r.diagnostics.blowUp)
    return { id: t.id, pass: false, series: [], error: `Blew up at t = ${r.diagnostics.blowUp.t}` };
  const series = t.observations.map((o) => {
    const values = seriesOf(r, o.target);
    if (!values) return { target: o.target, error: `Nothing in the run is “${o.target}”.` };
    return { target: o.target, stats: fitSeries(r.times, values, o.times, o.values) };
  });
  const pass =
    series.length > 0 && series.every((s) => s.stats !== undefined && passes(t, s.stats));
  return { id: t.id, pass, series };
}

const same = (a: RunResult, b: RunResult) =>
  a.manifest.modelHash === b.manifest.modelHash &&
  a.nodes.length === b.nodes.length &&
  a.nodes.every((n, i) => {
    const o = b.nodes[i]!.values;
    return n.values.length === o.length && n.values.every((v, j) => Object.is(v, o[j]));
  });

export async function checkBlock(kernel: GsskKernel, b: Block): Promise<BlockReport> {
  const report: BlockReport = {
    trust: 'unchecked',
    kernel: { version: kernel.info.version, sha256: kernel.info.sha256 },
    errors: [],
    tests: [],
    unsourced: unsourcedInputs(b),
  };
  const m = blockModel(b);
  report.errors = validate(m).filter((i) => i.severity === 'error');
  if (report.errors.length) return report;
  report.trust = 'structural';
  try {
    const [a, c] = [await runModel(kernel, m), await runModel(kernel, m)];
    if (a.diagnostics.blowUp) report.runProblem = `Blew up at t = ${a.diagnostics.blowUp.t}`;
    else if (!same(a, c)) report.runProblem = 'Two runs gave different numbers.';
  } catch (e) {
    report.runProblem = (e as Error).message;
  }
  if (report.runProblem) return report;
  report.trust = 'runs';
  for (const t of b.tests ?? []) report.tests.push(await runTest(kernel, b, t));
  if (report.tests.length && report.tests.every((t) => t.pass)) report.trust = 'fitted';
  return report;
}
