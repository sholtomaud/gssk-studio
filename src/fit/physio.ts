/**
 * Importing a data export into the building blocks a model has placed
 * (issue #46): a physio export's CSV, with its provenance sidecar. Each
 * column is mapped by the placed blocks' measures (issue #44): a column a
 * block reads as a driver (`node:<id>:forcing`) becomes that symbol's
 * forcing, a table of the column; every other column becomes an observation
 * series to fit against. Every series says where it came from.
 *
 * Everything stays in the browser: nothing here touches the network
 * (NFR-PRIV-003), and the repository's own examples are synthetic
 * (NFR-PRIV-002).
 */
import { groupsOf } from '../model/groups.ts';
import { cloneModel, type Forcing, type StudioModel } from '../model/types.ts';
import { observationsFromCsv } from './observations.ts';

/** What a data export says about itself, from its `.provenance.json` sidecar. */
export interface Sidecar {
  /** Who produced the export: an app, a device, a lab. */
  source: string;
  /** When it was exported, ISO 8601. */
  exportedAt?: string;
  /** True when the data are synthetic, not anyone's measurements. */
  synthetic?: boolean;
  /** Per column: its unit and what it is. */
  columns?: Record<string, { unit?: string; description?: string }>;
}

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);

export function parseSidecar(text: string): Sidecar {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new Error(`Not JSON: ${(e as Error).message}`);
  }
  if (!isObj(raw) || !str(raw.source))
    throw new Error('This is not a provenance sidecar: it names no "source".');
  const out: Sidecar = { source: str(raw.source)! };
  const at = str(raw.exported_at) ?? str(raw.exportedAt);
  if (at) out.exportedAt = at;
  if (raw.synthetic === true) out.synthetic = true;
  if (isObj(raw.columns)) {
    const cols: NonNullable<Sidecar['columns']> = {};
    for (const [k, v] of Object.entries(raw.columns)) {
      if (!isObj(v)) continue;
      cols[k] = {
        ...(str(v.unit) ? { unit: str(v.unit) } : {}),
        ...(str(v.description) ? { description: str(v.description) } : {}),
      };
    }
    out.columns = cols;
  }
  return out;
}

/** Is a file's text a provenance sidecar rather than a CSV? */
export function isSidecar(name: string, text: string): boolean {
  if (!/\.json$/i.test(name)) return false;
  try {
    parseSidecar(text);
    return true;
  } catch {
    return false;
  }
}

/** Every measure of every placed block, by column heading. */
export function placedMeasures(
  m: StudioModel
): Map<string, { target: string; unit?: string; block: string }> {
  const out = new Map<string, { target: string; unit?: string; block: string }>();
  for (const g of groupsOf(m))
    for (const x of g._block?.measures ?? [])
      if (!out.has(x.column))
        out.set(x.column, {
          target: x.target,
          ...(x.unit ? { unit: x.unit } : {}),
          block: g.label,
        });
  return out;
}

/**
 * Import an export's CSV (time first, then one column per measure) into a
 * model with placed blocks. Returns a new model; `notes` lists the columns
 * no measure reads, which keep the CSV import's own guess at a target.
 */
export function importMeasures(
  m: StudioModel,
  csv: string,
  fileName: string,
  sidecar: Sidecar | null
): { model: StudioModel; notes: string[] } {
  const source = sidecar
    ? `${sidecar.source}${sidecar.synthetic ? ' (synthetic)' : ''} · ${fileName}`
    : fileName;
  const next = cloneModel(m);
  const measures = placedMeasures(m);
  const notes: string[] = [];
  const series = observationsFromCsv(csv, next, source);
  const kept = [];
  for (const s of series) {
    const meta = sidecar?.columns?.[s.name];
    const unit = s.unit ?? meta?.unit;
    const measure = measures.get(s.name);
    const drives = measure && /^node:([^:]+):forcing$/.exec(measure.target);
    const node = drives ? next.nodes.find((n) => n.id === drives[1]) : undefined;
    if (node) {
      const forcing: Forcing = {
        waveform: 'table',
        times: [...s.times],
        values: [...s.values],
        interpolation: 'step',
        extrapolation: 'hold',
      };
      node.forcing = forcing;
      next._provenance = {
        ...next._provenance,
        [`node:${node.id}:forcing`]: {
          by: 'data',
          at: new Date().toISOString(),
          source,
          series: s.name,
          ...(sidecar?.exportedAt ? { retrieved: sidecar.exportedAt } : {}),
        },
      };
      continue;
    }
    if (measure) s.target = measure.target;
    else notes.push(`${s.name}: no measure of a placed block reads it; choose a target.`);
    kept.push({ ...s, ...(unit ? { unit } : {}) });
  }
  if (kept.length) next._observations = [...(next._observations ?? []), ...kept];
  return { model: next, notes };
}
