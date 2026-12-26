/**
 * The model card (issue #65): one document that says what a model is, where
 * every number came from, how well it fits, and what it should and shouldn't
 * be used for. Built by app code from the model and its runs (NFR-HON-002):
 * nothing in it is written by the assistant except text the model already
 * marks as the assistant's. Pure and DOM-free; `render.ts` writes it as
 * Markdown and HTML, and the JSON form is this structure itself.
 */
import { evaluateAcceptance } from '../fit/acceptance.ts';
import type { CalibrationResult } from '../fit/calibrate.ts';
import { fitSeries, type FitStats } from '../fit/stats.ts';
import { kernelHash } from '../model/kernel-json.ts';
import { inputsOf, marksOf } from '../model/provenance.ts';
import { symbolFor } from '../model/catalogue.ts';
import type { Provenance, StudioModel } from '../model/types.ts';
import { observationsInModelUnits } from '../model/unit-checks.ts';
import { validate } from '../model/validate.ts';
import type { RunManifest, RunResult } from '../sim/run.ts';

export const CARD_VERSION = 1;

export interface CardAuthor {
  name: string;
  kind: 'person' | 'agent';
}

/** Who or what set an input, in words, and the mark it came from (if any). */
export interface CardProvenance {
  by: Provenance['by'] | 'unrecorded';
  text: string;
  mark?: Provenance;
}

export interface CardInput {
  /** The provenance key: `node:<id>:<field>` or `edge:<id>:<field>` (ADR 0016). */
  key: string;
  /** What it is, in words: "Reservoir: initial value". */
  name: string;
  value: unknown;
  unit?: string;
  provenance: CardProvenance;
}

export interface CardSymbol {
  id: string;
  label: string;
  symbol: string;
  carrier?: string;
  unit?: string;
}

export interface CardFlow {
  id: string;
  from: string;
  to: string;
  logic: string;
  carrier?: string;
}

export interface CardData {
  id: string;
  name: string;
  target: string | null;
  unit?: string;
  source?: string;
  n: number;
  period: [number, number] | null;
}

export interface CardFit extends FitStats {
  series: string;
  target: string;
}

export interface CardRun {
  manifest: RunManifest;
  solverConfident: boolean;
  fit: CardFit[];
}

/**
 * An active acceptance criterion (issue #58, ADR 0037) and its verdict on the
 * card's latest run. `citation` is the standard the criterion names as its
 * source; archiving (#69) requires one for every criterion.
 */
export interface CardCriterion {
  id: string;
  statement: string;
  setBy: string;
  citation?: string;
  result: 'pass' | 'fail' | 'not run';
}

export interface ModelCard {
  card_version: typeof CARD_VERSION;
  title: string;
  generated: string;
  purpose: { text: string; by: 'author' } | null;
  scope: {
    timeUnit?: string;
    t_start: number;
    t_end: number;
    dt: number;
    method: string;
    boundaries: string[];
  };
  symbols: CardSymbol[];
  flows: CardFlow[];
  inputs: CardInput[];
  data: CardData[];
  calibration: { inputs: CardInput[] };
  criteria: CardCriterion[];
  runs: CardRun[];
  limitations: { severity: string; code: string; message: string }[];
  assumedInputs: number;
  kernel: { version: string; sha256: string };
  modelHash: string;
  authors: CardAuthor[];
  licence?: string;
}

const FIELD: Record<string, string> = {
  value: 'initial value',
  capacity: 'capacity',
  forcing: 'forcing',
  'params.k': 'rate k',
  'params.C': 'capacity C',
  'params.threshold': 'threshold',
  'params.price': 'price',
  'params.k_production': 'production rate',
  'params.k_respiration': 'respiration rate',
  'params.k_metabolism': 'metabolism rate',
};

const fieldName = (f: string) => FIELD[f] ?? f.replace(/^params\./, '');

/** A mark in words. Every field of the mark is kept beside it in the JSON. */
export function describeProvenance(p: Provenance | undefined): CardProvenance {
  if (!p) {
    return {
      by: 'unrecorded',
      text: 'Not recorded: typed in the editor or the example before marks were kept.',
    };
  }
  const when = p.at ? ` on ${p.at.slice(0, 10)}` : '';
  let text: string;
  switch (p.by) {
    case 'user':
      text = `Set by a person${when}.`;
      break;
    case 'calibration':
      text = `Fitted by calibration against observations${when}${p.why ? `: ${p.why}` : ''}.`;
      break;
    case 'data': {
      const from = [p.source, p.series].filter(Boolean).join(', ');
      const got = p.retrieved ? `, retrieved ${p.retrieved}` : '';
      const hash = p.hash ? `, response SHA-256 ${p.hash.slice(0, 12)}…` : '';
      text = `Read from data${from ? ` (${from})` : ''}${got}${hash}${p.why ? `; ${p.why}` : ''}.`;
      break;
    }
    case 'device': {
      const which = [p.device?.name, p.device?.sensor].filter(Boolean).join(', ');
      text = `Measured by a device${which ? ` (${which})` : ''}${when}.`;
      break;
    }
    case 'example':
      text = `Synthetic example value, not a measurement${p.source ? `, after ${p.source}` : ''}.`;
      break;
    case 'assistant': {
      const who = [p.provider, p.model].filter(Boolean).join(' ');
      text = `Assumed by the assistant${who ? ` (${who})` : ''}${when}${p.why ? `: ${p.why}` : ''}. An assumption, not a result.`;
      break;
    }
  }
  return { by: p.by, text, mark: p };
}

function unitOf(m: StudioModel, carrier: string | undefined): string | undefined {
  const c = carrier ? m.carriers?.find((x) => x.id === carrier) : undefined;
  return c?._currency ?? c?._coin ?? c?.unit;
}

export interface CardOptions {
  runs?: readonly RunResult[];
  kernel: { version: string; sha256: string };
  generated: string;
  authors?: CardAuthor[];
  licence?: string;
  /** The last applied calibration, while it is still this model's (for identifiability criteria). */
  calibration?: Pick<CalibrationResult, 'params' | 'uncertainty'> | null;
}

const SET_BY: Record<Provenance['by'], string> = {
  user: 'the author',
  assistant: 'the assistant, approved by the author',
  calibration: 'calibration',
  data: 'a data source',
  example: 'an example',
  device: 'a device',
};

/**
 * The active criteria with their verdicts on the latest run of this model; a
 * criterion that can't be judged (no run, or n/a) is "not run". Inactive ones
 * (suggestions not yet approved) are left out: they are not the model's yet.
 */
function cardCriteria(
  m: StudioModel,
  run: RunResult | undefined,
  calibration: CardOptions['calibration']
): CardCriterion[] {
  const active = (m._acceptance ?? []).filter((c) => c.active);
  const verdicts = run
    ? new Map(evaluateAcceptance(m, run, calibration).results.map((r) => [r.id, r.verdict]))
    : new Map<string, string>();
  return active.map((c) => {
    const v = verdicts.get(c.id);
    return {
      id: c.id,
      statement: c.name,
      setBy: SET_BY[c.by.by],
      ...(c.by.source?.trim() ? { citation: c.by.source.trim() } : {}),
      result: v === 'pass' || v === 'fail' ? v : 'not run',
    };
  });
}

export async function modelCard(m: StudioModel, o: CardOptions): Promise<ModelCard> {
  const modelHash = await kernelHash(m);
  const label = (id: string) => m.nodes.find((n) => n.id === id)?.visual.label ?? id;
  const marks = marksOf(m);

  const symbols: CardSymbol[] = m.nodes.map((n) => {
    const unit = unitOf(m, n.carrier);
    return {
      id: n.id,
      label: n.visual.label ?? n.id,
      symbol: symbolFor(n.type).label,
      ...(n.carrier ? { carrier: n.carrier } : {}),
      ...(unit ? { unit } : {}),
    };
  });
  const flows: CardFlow[] = m.edges.map((e) => ({
    id: e.id,
    from: label(e.origin),
    to: label(e.target),
    logic: e.logic,
    ...(e.carrier ? { carrier: e.carrier } : {}),
  }));

  const inputs: CardInput[] = [...inputsOf(m)].map(([key, value]) => {
    const [kind, id, field] = [
      key.split(':')[0],
      key.split(':')[1]!,
      key.split(':').slice(2).join(':'),
    ];
    const who =
      kind === 'node'
        ? label(id)
        : `${id} (${label(m.edges.find((e) => e.id === id)?.origin ?? id)} → ${label(m.edges.find((e) => e.id === id)?.target ?? id)})`;
    const unit =
      kind === 'node' && (field === 'value' || field === 'capacity')
        ? unitOf(m, m.nodes.find((n) => n.id === id)?.carrier)
        : undefined;
    return {
      key,
      name: `${who}: ${fieldName(field)}`,
      value,
      ...(unit ? { unit } : {}),
      provenance: describeProvenance(marks[key]),
    };
  });

  const data: CardData[] = (m._observations ?? []).map((s) => {
    const finite = s.times.filter(Number.isFinite);
    return {
      id: s.id,
      name: s.name,
      target: s.target,
      ...(s.unit ? { unit: s.unit } : {}),
      ...(s.source ? { source: s.source } : {}),
      n: s.values.length,
      period: finite.length ? [Math.min(...finite), Math.max(...finite)] : null,
    };
  });

  const inModel = observationsInModelUnits(m);
  const current = (o.runs ?? []).filter((r) => r.manifest.modelHash === modelHash);
  const runs: CardRun[] = current.map((r) => ({
    manifest: r.manifest,
    solverConfident: r.diagnostics.solverConfident,
    fit: inModel.flatMap((s) => {
      if (!s.target) return [];
      const sim = s.target.startsWith('flow:')
        ? r.flows.find((f) => f.id === s.target!.slice(5))?.values
        : r.nodes.find((n) => n.id === s.target)?.values;
      return sim
        ? [{ series: s.id, target: s.target, ...fitSeries(r.times, sim, s.times, s.values) }]
        : [];
    }),
  }));

  const limitations = validate(m)
    .filter((i) => i.severity !== 'error' || i.blocks === 'fit')
    .map((i) => ({ severity: i.severity, code: i.code, message: i.message }));

  return {
    card_version: CARD_VERSION,
    title: m.metadata.name,
    generated: o.generated,
    purpose: m.metadata.description ? { text: m.metadata.description, by: 'author' } : null,
    scope: {
      ...(m.metadata._time_unit ? { timeUnit: m.metadata._time_unit } : {}),
      t_start: m.config.t_start,
      t_end: m.config.t_end,
      dt: m.config.dt,
      method: m.config.method,
      boundaries: m._diagram.boundaries.map((b) => b.label),
    },
    symbols,
    flows,
    inputs,
    data,
    calibration: { inputs: inputs.filter((i) => i.provenance.by === 'calibration') },
    criteria: cardCriteria(m, current.at(-1), o.calibration),
    runs,
    limitations,
    assumedInputs: inputs.filter((i) => i.provenance.by === 'assistant').length,
    kernel: o.kernel,
    modelHash,
    authors: o.authors ?? [],
    ...(o.licence ? { licence: o.licence } : {}),
  };
}
