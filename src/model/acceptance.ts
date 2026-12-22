/**
 * Acceptance criteria in the model document (#58, ADR 0037): reading them
 * from a file, and the edits the panel and the assistant make. Operations
 * return a new model and never mutate their input.
 */
import { isProvenanceBy } from './provenance.ts';
import {
  cloneModel,
  type AcceptanceCriterion,
  type AcceptanceStatistic,
  type Provenance,
  type StudioModel,
} from './types.ts';

const STATS: readonly AcceptanceStatistic[] = [
  'nse',
  'kge',
  'r2',
  'rmse',
  'mae',
  'pbias',
  'abs-pbias',
];
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined);
const pair = (v: unknown): [number, number] | undefined =>
  Array.isArray(v) && v.length === 2 && num(v[0]) !== undefined && num(v[1]) !== undefined
    ? [v[0] as number, v[1] as number]
    : undefined;

/** One criterion from a file, or undefined if it is malformed. */
export function parseCriterion(raw: unknown): AcceptanceCriterion | undefined {
  if (!isObj(raw)) return undefined;
  const id = str(raw.id);
  const name = str(raw.name);
  const rb = isObj(raw.by) ? raw.by : {};
  if (!id || !name || !isProvenanceBy(rb.by) || !str(rb.at)) return undefined;
  const by: Provenance = { by: rb.by, at: rb.at as string };
  for (const f of ['provider', 'model', 'why', 'source'] as const)
    if (str(rb[f])) by[f] = rb[f] as string;
  // An assistant's criterion is never active as read: only the person's approval makes it so.
  const active = raw.active === true && by.by !== 'assistant';
  const head = { id, name, active, by };
  switch (raw.kind) {
    case 'fit':
    case 'validation': {
      const obsId = str(raw.obsId);
      const stat = raw.statistic as AcceptanceStatistic;
      const threshold = num(raw.threshold);
      const op = raw.op === '>=' || raw.op === '<=' ? raw.op : undefined;
      const holdoutFrom = num(raw.holdoutFrom);
      if (!obsId || !STATS.includes(stat) || threshold === undefined || !op) return undefined;
      if (raw.kind === 'validation') {
        if (holdoutFrom === undefined) return undefined;
        return { ...head, kind: 'validation', obsId, statistic: stat, op, threshold, holdoutFrom };
      }
      return {
        ...head,
        kind: 'fit',
        obsId,
        statistic: stat,
        op,
        threshold,
        ...(holdoutFrom !== undefined ? { holdoutFrom } : {}),
      };
    }
    case 'bounds': {
      const target = str(raw.target);
      const min = num(raw.min);
      const max = num(raw.max);
      if (!target || (min === undefined && max === undefined)) return undefined;
      return {
        ...head,
        kind: 'bounds',
        target,
        ...(min !== undefined ? { min } : {}),
        ...(max !== undefined ? { max } : {}),
      };
    }
    case 'balance': {
      const tolerance = num(raw.tolerance);
      return tolerance !== undefined && tolerance >= 0
        ? { ...head, kind: 'balance', tolerance }
        : undefined;
    }
    case 'steady': {
      const target = str(raw.target);
      const from = num(raw.from);
      const tolerance = num(raw.tolerance);
      return target && from !== undefined && tolerance !== undefined
        ? { ...head, kind: 'steady', target, from, tolerance }
        : undefined;
    }
    case 'peak': {
      const target = str(raw.target);
      const window = pair(raw.window);
      return target && window ? { ...head, kind: 'peak', target, window } : undefined;
    }
    case 'period': {
      const target = str(raw.target);
      const range = pair(raw.range);
      return target && range ? { ...head, kind: 'period', target, range } : undefined;
    }
    case 'parsimony': {
      const maxParams = num(raw.maxParams);
      return maxParams !== undefined ? { ...head, kind: 'parsimony', maxParams } : undefined;
    }
    case 'identifiability': {
      const maxCorrelation = num(raw.maxCorrelation);
      const maxRelSe = num(raw.maxRelSe);
      if (maxCorrelation === undefined && maxRelSe === undefined) return undefined;
      return {
        ...head,
        kind: 'identifiability',
        ...(maxCorrelation !== undefined ? { maxCorrelation } : {}),
        ...(maxRelSe !== undefined ? { maxRelSe } : {}),
      };
    }
    default:
      return undefined;
  }
}

export function parseAcceptance(raw: unknown, notes: string[]): AcceptanceCriterion[] {
  if (!Array.isArray(raw)) return [];
  const out: AcceptanceCriterion[] = [];
  const ids = new Set<string>();
  for (const r of raw) {
    const c = parseCriterion(r);
    if (!c || ids.has(c.id)) {
      notes.push(
        `An acceptance criterion (“${isObj(r) ? String(r.name ?? r.id) : '?'}”) was malformed and left out.`
      );
      continue;
    }
    ids.add(c.id);
    out.push(c);
  }
  return out;
}

function withList(
  m: StudioModel,
  f: (list: AcceptanceCriterion[]) => AcceptanceCriterion[]
): StudioModel {
  const next = cloneModel(m);
  const list = f([...(m._acceptance ?? [])].map((c) => structuredClone(c)));
  if (list.length) next._acceptance = list;
  else delete next._acceptance;
  return next;
}

/** Add criteria (ids made unique). One the assistant adds is always inactive (NFR-HON-002). */
export function addCriteria(m: StudioModel, add: readonly AcceptanceCriterion[]): StudioModel {
  return withList(m, (list) => {
    const taken = new Set(list.map((c) => c.id));
    for (const c of add) {
      let id = c.id;
      for (let i = 2; taken.has(id); i++) id = `${c.id}-${i}`;
      taken.add(id);
      list.push({ ...structuredClone(c), id, active: c.by.by === 'assistant' ? false : c.active });
    }
    return list;
  });
}

/** The person approves a criterion: it becomes active and theirs, keeping its source. */
export function approveCriterion(m: StudioModel, id: string, at: string): StudioModel {
  return withList(m, (list) =>
    list.map((c) =>
      c.id === id
        ? {
            ...c,
            active: true,
            by: {
              by: 'user',
              at,
              ...(c.by.source ? { source: c.by.source } : {}),
              why:
                c.by.by === 'assistant'
                  ? `Proposed by the assistant${c.by.why ? `: ${c.by.why}` : ''}; approved`
                  : 'Approved',
            },
          }
        : c
    )
  );
}

export function setCriterionActive(m: StudioModel, id: string, active: boolean): StudioModel {
  return withList(m, (list) =>
    list.map((c) => (c.id === id ? { ...c, active: active && c.by.by !== 'assistant' } : c))
  );
}

export function removeCriterion(m: StudioModel, id: string): StudioModel {
  return withList(m, (list) => list.filter((c) => c.id !== id));
}
