#!/usr/bin/env node
/**
 * The assistant's benchmark (issue #61). Runs every task in tests/bench/ and
 * writes a report; compares two reports in Markdown.
 *
 *   node scripts/bench.ts [--out report.json] [--label name]
 *       Replay mode: the recorded replies, on the pinned kernel. CI runs the
 *       same tasks in tests/kernel/bench.test.ts.
 *   node scripts/bench.ts --live [--out report.json] [--label name] [--against base.json]
 *       Live mode: a real provider. The key comes from the environment and is
 *       never written anywhere:
 *         BENCH_PROVIDER  anthropic | openai | gemini | openrouter | local (default local)
 *         BENCH_MODEL     the model id (required, except for local)
 *         BENCH_ENDPOINT  a base URL other than the provider's default
 *         BENCH_API_KEY   or ANTHROPIC_API_KEY / OPENAI_API_KEY / GEMINI_API_KEY / OPENROUTER_API_KEY
 *         BENCH_PRICE     USD per million tokens, "input,output", for the cost
 *       With --against, the comparison is written next to the report as .md.
 *   node scripts/bench.ts --compare a.json b.json [--md out.md]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import {
  compareReports,
  replayFetch,
  runTask,
  totalsOf,
  type BenchReport,
  type TaskScore,
} from '../src/assistant/bench.ts';
import { PROVIDERS, type ProviderConfig, type ProviderKind } from '../src/assistant/providers.ts';
import { GsskKernel, type GsskPin } from '../src/sim/gssk.ts';
import { kernelTools } from '../tests/bench/kernel-tools.ts';
import { BENCH_VERSION, TASKS } from '../tests/bench/tasks.ts';

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

if (flag('--compare')) {
  const i = args.indexOf('--compare');
  const [a, b] = [args[i + 1], args[i + 2]];
  if (!a || !b) throw new Error('--compare needs two report files.');
  const read = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as BenchReport;
  const md = compareReports(read(a), read(b));
  const out = opt('--md');
  if (out) writeFileSync(out, md);
  process.stdout.write(md);
  process.exit(0);
}

const live = flag('--live');
const env = process.env;
const kind = (live ? (env.BENCH_PROVIDER ?? 'local') : 'local') as ProviderKind;
const info = PROVIDERS.find((p) => p.kind === kind);
if (!info) throw new Error(`Unknown BENCH_PROVIDER “${kind}”.`);
const model = live ? (env.BENCH_MODEL ?? (kind === 'local' ? 'local' : undefined)) : 'replay';
if (!model) throw new Error('Set BENCH_MODEL to the model id to test.');
const cfg: ProviderConfig = { kind, endpoint: env.BENCH_ENDPOINT ?? info.endpoint, model };
const keyVar = {
  anthropic: 'ANTHROPIC_API_KEY',
  openai: 'OPENAI_API_KEY',
  gemini: 'GEMINI_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
  local: '',
}[kind];
const key = live ? env.BENCH_API_KEY || (keyVar ? env[keyVar] : undefined) || undefined : undefined;
if (live && kind !== 'local' && !key) throw new Error(`Set BENCH_API_KEY or ${keyVar}.`);
const price = env.BENCH_PRICE?.split(',').map(Number);

const root = new URL('../', import.meta.url);
const wasm = readFileSync(new URL('vendor/gssk/gssk.wasm', root));
const pin = JSON.parse(readFileSync(new URL('vendor/gssk/GSSK_PIN.json', root), 'utf8')) as GsskPin;
const kernel = await GsskKernel.load(
  wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength) as ArrayBuffer,
  pin
);

const tasks: TaskScore[] = [];
for (const task of TASKS) {
  const s = await runTask(task, {
    cfg,
    key,
    fetch: live ? fetch : replayFetch(task.replay),
    ...kernelTools(kernel),
    ...(price?.length === 2 && price.every(Number.isFinite)
      ? { price: { input: price[0]!, output: price[1]! } }
      : {}),
  });
  tasks.push(s);
  process.stderr.write(
    `${s.criteria.passed === s.criteria.total && !s.error ? 'pass' : 'FAIL'}  ${task.id}  ${s.criteria.passed}/${s.criteria.total}  distance ${s.structure.distance}  ${s.toolCalls} calls  ${s.wallMs} ms${s.error ? `  ${s.error}` : ''}\n`
  );
}
const report: BenchReport = {
  label: opt('--label') ?? `${live ? 'live' : 'replay'} v${BENCH_VERSION}`,
  mode: live ? 'live' : 'replay',
  provider: kind,
  model,
  at: new Date().toISOString(),
  tasks,
  totals: totalsOf(tasks),
};
const out = opt('--out') ?? `bench-${report.mode}.json`;
writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
process.stderr.write(`Solved ${report.totals.solved}/${report.totals.tasks}. Report: ${out}\n`);
const against = opt('--against');
if (against) {
  const md = compareReports(JSON.parse(readFileSync(against, 'utf8')) as BenchReport, report);
  writeFileSync(out.replace(/\.json$/, '') + '.md', md);
  process.stdout.write(md);
}
