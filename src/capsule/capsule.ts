/**
 * The model capsule (issue #95, ADR 0034, SPEC §9.2): one folder, or a zip of
 * it, holding a model, its data, its runs and their results, so that articles,
 * worksheets and reports all read the same thing and a reader can re-run it.
 *
 *   capsule.json             index: id, title, licence, kernel, runs, every file's SHA-256
 *   model.gssk.json          the model (FR-IO-001)
 *   model.energese.ts        its code, provenance only (FR-SDK-007)
 *   data/<series>.csv        each observed series
 *   runs/<run-id>.json       a run's manifest (FR-SIM-003), diagnostics and sampled results
 *   figures/<run-id>-levels.svg, and any other figure (the diagram)
 *   tables/<run-id>-fit.csv  fit statistics against the observations (FR-FIT-001)
 *
 * Pure and DOM-free: files are a `Map` of path to bytes, written to a zip or
 * a folder elsewhere. Reading checks every file against its hash, and the
 * model against its kernel hash, and names whatever does not match.
 */
import { fitSeries } from '../fit/stats.ts';
import { publishedModel } from '../model/document.ts';
import { parseModel, serialiseModel } from '../model/io.ts';
import { canonicalJson, kernelHash } from '../model/kernel-json.ts';
import type { ObservationSeries, StudioModel } from '../model/types.ts';
import { observationsInModelUnits } from '../model/unit-checks.ts';
import type { RunManifest, RunResult } from '../sim/run.ts';
import { levelsChartSvg } from './figure.ts';

export const CAPSULE_FORMAT = 'gssk-capsule';
export const CAPSULE_VERSION = 1;
export const CAPSULE_FILE = 'capsule.json';
export const MODEL_FILE = 'model.gssk.json';
export const ENERGESE_FILE = 'model.energese.ts';
export const SCHEMA_URL = 'https://sholtomaud.github.io/gssk-studio/schemas/capsule-v1.schema.json';

export type CapsuleFiles = Map<string, Uint8Array>;

export const FILE_ROLES = [
  'model',
  'energese',
  'data',
  'run',
  'figure',
  'table',
  'calibration',
  'card',
] as const;
export type FileRole = (typeof FILE_ROLES)[number];

export interface CapsuleAuthor {
  name: string;
  kind: 'person' | 'agent';
  orcid?: string;
}

export interface CapsuleFileEntry {
  path: string;
  role: FileRole;
  sha256: string;
  bytes: number;
  media_type: string;
}

export interface CapsuleRunEntry {
  id: string;
  file: string;
  model_hash: string;
  method: string;
  t_start: number;
  t_end: number;
  dt: number;
  seed: string;
  figures: string[];
  tables: string[];
}

/** capsule.json, as `public/schemas/capsule-v1.schema.json` describes it. */
export interface CapsuleManifest {
  $schema: string;
  format: typeof CAPSULE_FORMAT;
  capsule_version: typeof CAPSULE_VERSION;
  id: string;
  title: string;
  description?: string;
  licence: string;
  created: string;
  authors?: CapsuleAuthor[];
  generator: { name: string; version: string; commit?: string };
  kernel: { version: string; sha256: string };
  model: { file: typeof MODEL_FILE; hash: string };
  runs: CapsuleRunEntry[];
  files: CapsuleFileEntry[];
}

/** A file the caller adds as it is: the diagram as SVG or PNG, a model card. */
export interface ExtraFile {
  path: string;
  bytes: Uint8Array;
  role?: FileRole;
}

export interface CapsuleInput {
  /** A UUID, kept across re-exports so the capsule stays the same capsule. */
  id: string;
  title: string;
  description?: string;
  /** SPDX identifier, e.g. CC-BY-4.0. */
  licence: string;
  /** ISO 8601. */
  created: string;
  authors?: CapsuleAuthor[];
  generator: { name: string; version: string; commit?: string };
  kernel: { version: string; sha256: string };
  model: StudioModel;
  /** The model as Energese code, kept as provenance. */
  energese?: string;
  /** Runs of this model; a run of any other model is refused. */
  runs: readonly RunResult[];
  /** Other figures (the diagram), under `figures/`. */
  figures?: readonly ExtraFile[];
}

export interface CapsuleRead {
  manifest: CapsuleManifest;
  model: StudioModel;
  /** What the model import changed (ADR 0006). */
  notes: string[];
  energese?: string;
  runs: RunResult[];
  /** Figures that are not a run's own (those are drawn again from the run). */
  figures: ExtraFile[];
}

export class CapsuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CapsuleError';
  }
}

const enc = new TextEncoder();
const dec = new TextDecoder();

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as BufferSource);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** A run's id: `run-` and twelve hex digits of the SHA-256 of its canonical manifest. */
export async function runId(manifest: RunManifest): Promise<string> {
  return `run-${(await sha256(enc.encode(canonicalJson(manifest)))).slice(0, 12)}`;
}

const MEDIA: Record<string, string> = {
  json: 'application/json',
  ts: 'text/typescript',
  csv: 'text/csv',
  svg: 'image/svg+xml',
  png: 'image/png',
  md: 'text/markdown',
  html: 'text/html',
  txt: 'text/plain',
};

export function mediaType(path: string): string {
  return MEDIA[path.slice(path.lastIndexOf('.') + 1).toLowerCase()] ?? 'application/octet-stream';
}

/** A relative path that stays inside the capsule: no `..`, `.`, empty or absolute parts. */
export function isSafePath(path: string): boolean {
  if (!path || path.startsWith('/') || path.includes('\\')) return false;
  return path.split('/').every((p) => p !== '' && p !== '.' && p !== '..');
}

/** A file-name-safe form of an id. */
function safeName(id: string): string {
  return id.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '_') || 'series';
}

// ---- runs ---------------------------------------------------------------------

const NONFINITE = ['NaN', 'Infinity', '-Infinity'];

/** A number as JSON keeps it: finite doubles exactly; NaN and ±Infinity as strings. */
function jsonNumber(v: number): number | string {
  return Number.isFinite(v) ? v : String(v);
}

function fromJsonNumber(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && NONFINITE.includes(v)) return Number(v);
  throw new CapsuleError(`A run file holds ${JSON.stringify(v)} where a number belongs.`);
}

const arr = (a: ArrayLike<number>) => Array.from(a, jsonNumber);
const f64 = (a: unknown) => {
  if (!Array.isArray(a)) throw new CapsuleError('A run file is missing a series.');
  return Float64Array.from(a, fromJsonNumber);
};

/**
 * A run as a file: its manifest, diagnostics and every sampled series. JSON
 * writes a double as the shortest text that reads back as the same double,
 * so the results survive exactly.
 */
export function runFileText(r: RunResult): string {
  const doc = {
    manifest: r.manifest,
    diagnostics: r.diagnostics,
    elapsedMs: r.elapsedMs,
    times: arr(r.times),
    nodes: r.nodes.map((n) => ({ ...n, values: arr(n.values) })),
    flows: r.flows.map((f) => ({ ...f, values: arr(f.values), total: arr(f.total) })),
    final: Object.fromEntries(Object.entries(r.final).map(([k, v]) => [k, jsonNumber(v)])),
    ...(r.refused ? { refused: r.refused.map((x) => ({ id: x.id, values: arr(x.values) })) } : {}),
  };
  return `${JSON.stringify(doc)}\n`;
}

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseRun(text: string): RunResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new CapsuleError(`A run file is not JSON: ${(e as Error).message}`);
  }
  if (!isObj(raw) || !isObj(raw.manifest) || !isObj(raw.diagnostics)) {
    throw new CapsuleError('A run file has no manifest.');
  }
  const nodes = Array.isArray(raw.nodes) ? raw.nodes.filter(isObj) : [];
  const flows = Array.isArray(raw.flows) ? raw.flows.filter(isObj) : [];
  const final = isObj(raw.final) ? raw.final : {};
  const run: RunResult = {
    manifest: raw.manifest as unknown as RunManifest,
    diagnostics: raw.diagnostics as unknown as RunResult['diagnostics'],
    elapsedMs: typeof raw.elapsedMs === 'number' ? raw.elapsedMs : 0,
    times: f64(raw.times),
    nodes: nodes.map((n) => ({
      ...(n as unknown as RunResult['nodes'][0]),
      values: f64(n.values),
    })),
    flows: flows.map((f) => ({
      ...(f as unknown as RunResult['flows'][0]),
      values: f64(f.values),
      total: f64(f.total),
    })),
    final: Object.fromEntries(Object.entries(final).map(([k, v]) => [k, fromJsonNumber(v)])),
  };
  if (Array.isArray(raw.refused)) {
    run.refused = raw.refused
      .filter(isObj)
      .map((x) => ({ id: String(x.id), values: f64(x.values) }));
  }
  return run;
}

// ---- data and tables ------------------------------------------------------------

function csvCell(s: string): string {
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** An observed series as CSV: `time` and the series, its unit in the heading. */
export function dataCsv(o: ObservationSeries): string {
  const head = o.unit ? `${o.name} [${o.unit}]` : o.name;
  const rows = o.times.map((t, i) => `${t},${o.values[i] ?? ''}`);
  return `time,${csvCell(head)}\n${rows.join('\n')}\n`;
}

/** The run's values for an observation target: a node id, or `flow:<edge id>`. */
function seriesFor(r: RunResult, target: string): Float64Array | undefined {
  if (target.startsWith('flow:')) return r.flows.find((f) => f.id === target.slice(5))?.values;
  return r.nodes.find((n) => n.id === target)?.values;
}

/**
 * Fit statistics (FR-FIT-001) of a run against each observed series mapped to
 * something it ran, in the model's units, as CSV; null if none is mapped.
 */
export function fitTableCsv(m: StudioModel, r: RunResult): string | null {
  const rows: string[] = [];
  for (const o of observationsInModelUnits(m)) {
    if (!o.target) continue;
    const sim = seriesFor(r, o.target);
    if (!sim) continue;
    const s = fitSeries(r.times, sim, o.times, o.values);
    const cells = [o.id, o.target, s.n, s.excluded, s.rmse, s.mae, s.bias, s.r2, s.nse, s.kge];
    rows.push(cells.map((c) => csvCell(String(c))).join(','));
  }
  if (!rows.length) return null;
  return `series,target,n,excluded,rmse,mae,bias,r2,nse,kge\n${rows.join('\n')}\n`;
}

// ---- build --------------------------------------------------------------------

/**
 * Lay out a capsule. Every run must be of this model (its manifest's model
 * hash is the model's kernel hash), so a stale run is never filed under it.
 */
export async function buildCapsule(input: CapsuleInput): Promise<CapsuleFiles> {
  const { model } = input;
  const modelHash = await kernelHash(model);
  const files: { path: string; role: FileRole; bytes: Uint8Array }[] = [];
  const add = (path: string, role: FileRole, content: string | Uint8Array) => {
    if (!isSafePath(path)) throw new CapsuleError(`“${path}” would escape the capsule folder.`);
    if (files.some((f) => f.path === path)) throw new CapsuleError(`“${path}” is listed twice.`);
    files.push({ path, role, bytes: typeof content === 'string' ? enc.encode(content) : content });
  };

  add(MODEL_FILE, 'model', serialiseModel(publishedModel(model)));
  if (input.energese !== undefined) add(ENERGESE_FILE, 'energese', input.energese);
  for (const o of model._observations ?? []) add(`data/${safeName(o.id)}.csv`, 'data', dataCsv(o));

  const runs: CapsuleRunEntry[] = [];
  for (const r of input.runs) {
    if (r.manifest.modelHash !== modelHash) {
      throw new CapsuleError(
        'A run is of another model (its model hash differs): run the model again before exporting.'
      );
    }
    const id = await runId(r.manifest);
    if (runs.some((x) => x.id === id)) continue;
    const file = `runs/${id}.json`;
    add(file, 'run', runFileText(r));
    const figure = `figures/${id}-levels.svg`;
    add(figure, 'figure', levelsChartSvg(r, model.metadata._time_unit));
    const tables: string[] = [];
    const fit = fitTableCsv(model, r);
    if (fit !== null) {
      tables.push(`tables/${id}-fit.csv`);
      add(tables[0]!, 'table', fit);
    }
    const m = r.manifest;
    runs.push({
      id,
      file,
      model_hash: m.modelHash,
      method: m.method,
      t_start: m.t_start,
      t_end: m.t_end,
      dt: m.dt,
      seed: m.seed,
      figures: [figure],
      tables,
    });
  }
  for (const f of input.figures ?? []) add(f.path, f.role ?? 'figure', f.bytes);

  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const entries: CapsuleFileEntry[] = [];
  for (const f of files) {
    entries.push({
      path: f.path,
      role: f.role,
      sha256: await sha256(f.bytes),
      bytes: f.bytes.length,
      media_type: mediaType(f.path),
    });
  }
  const manifest: CapsuleManifest = {
    $schema: SCHEMA_URL,
    format: CAPSULE_FORMAT,
    capsule_version: CAPSULE_VERSION,
    id: input.id,
    title: input.title,
    ...(input.description ? { description: input.description } : {}),
    licence: input.licence,
    created: input.created,
    ...(input.authors?.length ? { authors: input.authors } : {}),
    generator: input.generator,
    kernel: input.kernel,
    model: { file: MODEL_FILE, hash: modelHash },
    runs,
    files: entries,
  };
  const out: CapsuleFiles = new Map([
    [CAPSULE_FILE, enc.encode(`${JSON.stringify(manifest, null, 2)}\n`)],
  ]);
  for (const f of files) out.set(f.path, f.bytes);
  return out;
}

// ---- read ---------------------------------------------------------------------

function parseManifest(bytes: Uint8Array | undefined): CapsuleManifest {
  if (!bytes) throw new CapsuleError(`Not a capsule: there is no ${CAPSULE_FILE}.`);
  let raw: unknown;
  try {
    raw = JSON.parse(dec.decode(bytes));
  } catch (e) {
    throw new CapsuleError(`${CAPSULE_FILE} is not JSON: ${(e as Error).message}`);
  }
  if (!isObj(raw) || raw.format !== CAPSULE_FORMAT) {
    throw new CapsuleError(`Not a capsule: ${CAPSULE_FILE} is not a GSSK capsule index.`);
  }
  if (raw.capsule_version !== CAPSULE_VERSION) {
    throw new CapsuleError(
      `This capsule is version ${String(raw.capsule_version)}; this app reads version ${CAPSULE_VERSION}.`
    );
  }
  if (!Array.isArray(raw.files) || !Array.isArray(raw.runs) || !isObj(raw.model)) {
    throw new CapsuleError(`${CAPSULE_FILE} has no file list.`);
  }
  for (const f of raw.files) {
    if (!isObj(f) || typeof f.path !== 'string' || typeof f.sha256 !== 'string') {
      throw new CapsuleError(`${CAPSULE_FILE} lists a file without a path and SHA-256.`);
    }
  }
  return raw as unknown as CapsuleManifest;
}

/**
 * Read a capsule: every listed file must be there and match its SHA-256, the
 * model must have the kernel hash recorded, and every run must be of it.
 * Anything else is refused, naming the file.
 */
export async function readCapsule(files: CapsuleFiles): Promise<CapsuleRead> {
  const manifest = parseManifest(files.get(CAPSULE_FILE));
  const listed = new Map<string, CapsuleFileEntry>();
  for (const f of manifest.files) {
    if (!isSafePath(f.path)) {
      throw new CapsuleError(`${CAPSULE_FILE} lists “${f.path}”, which would escape the capsule.`);
    }
    const bytes = files.get(f.path);
    if (!bytes) throw new CapsuleError(`${f.path} is listed in ${CAPSULE_FILE} but missing.`);
    if ((await sha256(bytes)) !== f.sha256) {
      throw new CapsuleError(`${f.path} does not match its SHA-256 in ${CAPSULE_FILE}.`);
    }
    listed.set(f.path, f);
  }
  const text = (path: string) => {
    const b = listed.has(path) ? files.get(path) : undefined;
    if (!b) throw new CapsuleError(`${path} is not listed in ${CAPSULE_FILE}.`);
    return dec.decode(b);
  };

  const { model, notes } = parseModel(text(MODEL_FILE));
  const hash = await kernelHash(model);
  if (hash !== manifest.model.hash) {
    throw new CapsuleError(
      `${MODEL_FILE} has model hash ${hash.slice(0, 12)}…, not the ${String(manifest.model.hash).slice(0, 12)}… recorded.`
    );
  }
  const runs: RunResult[] = [];
  const runFigures = new Set<string>();
  for (const r of manifest.runs) {
    const run = parseRun(text(r.file));
    if (run.manifest.modelHash !== hash) {
      throw new CapsuleError(`${r.file} is a run of another model (its model hash differs).`);
    }
    runs.push(run);
    for (const p of r.figures ?? []) runFigures.add(p);
  }
  const figures: ExtraFile[] = manifest.files
    .filter((f) => f.role === 'figure' && !runFigures.has(f.path))
    .map((f) => ({ path: f.path, bytes: files.get(f.path)!, role: f.role }));
  return {
    manifest,
    model,
    notes,
    ...(listed.has(ENERGESE_FILE) ? { energese: text(ENERGESE_FILE) } : {}),
    runs,
    figures,
  };
}

/** A zip's files, with a single top folder (as the export writes) taken off the paths. */
export function stripTopFolder(files: CapsuleFiles): CapsuleFiles {
  const tops = new Set([...files.keys()].map((p) => (p.includes('/') ? p.split('/')[0] : '')));
  const [top] = tops;
  if (tops.size !== 1 || !top || files.has(CAPSULE_FILE)) return files;
  return new Map([...files].map(([p, b]) => [p.slice(top.length + 1), b]));
}

/** Whether bytes start like a zip file (`PK\x03\x04`). */
export function isZip(bytes: Uint8Array): boolean {
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
}
