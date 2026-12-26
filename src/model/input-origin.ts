/**
 * Where a symbol's numbers come from (#73, FR-PROV-001): a fixed value, a
 * forcing function, real data, a calibration, or an example pattern. One
 * answer per symbol, read from its forcing and its provenance marks, so the
 * canvas, the inspector and the model's inputs table all say the same thing.
 *
 * Sources and constants always have an answer (they are where inputs come
 * in). Any other symbol has one only when something is bound to data, so the
 * data mark is the one badge a bound symbol shows (#52).
 */
import { describeForcing, canForceNode, WAVEFORM_INFO } from './forcing.ts';
import { marksFor } from './provenance.ts';
import type { ModelNode, Provenance, StudioModel } from './types.ts';

export type InputKind = 'fixed' | 'forcing' | 'data' | 'calibrated' | 'example';

export interface InputOrigin {
  kind: InputKind;
  /** A word for it: "Fixed value", "Forcing function", "Real data"… */
  label: string;
  /** Which and from where, in a sentence: the tooltip and the inspector line. */
  detail: string;
}

export const INPUT_KIND_LABEL: Readonly<Record<InputKind, string>> = {
  fixed: 'Fixed value',
  forcing: 'Forcing function',
  data: 'Real data',
  calibrated: 'Calibrated',
  example: 'Example data',
};

/** Whether a symbol is one of the model's inputs: what comes in from outside or is held fixed. */
export function isInputSymbol(type: ModelNode['type']): boolean {
  // A switch takes a forcing too, but as its on/off pattern (ADR 0023): it is not an input.
  return canForceNode(type) && type !== 'switch';
}

const fieldName = (f: string) => (f === 'value' ? 'value' : f.replace(/^params\./, ''));

/** An ISO time as "2026-12-10 06:30 UTC"; anything else as written. */
function shortTime(iso: string): string {
  const d = new Date(iso);
  return /^\d{4}-\d\d-\d\dT/.test(iso) && !Number.isNaN(d.getTime())
    ? `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`
    : iso;
}

function dataDetail(field: string, p: Provenance): string {
  if (p.device) {
    const d = p.device;
    const when = p.at ? `, read ${shortTime(p.at)}` : '';
    return `${fieldName(field)}: ${d.quantity} from device ${d.name} (firmware ${d.firmware}, ${d.method})${when}`;
  }
  const from = [p.series, p.source].filter(Boolean).join(' from ') || 'a data source';
  const when = p.retrieved ? `, retrieved ${shortTime(p.retrieved)}` : '';
  return `${fieldName(field)}: ${from}${when}${p.why ? `, ${p.why}` : ''}`;
}

function forcingDetail(n: ModelNode): string {
  const f = n.forcing!;
  const info = WAVEFORM_INFO[f.waveform];
  const d = describeForcing(f);
  // describeForcing leads with the waveform's name in lower case; lead with its label.
  return info && d.startsWith(f.waveform) ? `${info.label}${d.slice(f.waveform.length)}` : d;
}

/**
 * The origin of a symbol's inputs, most telling first: data, then
 * calibration, then an example, then a forcing, then a fixed value.
 * Undefined for a symbol that is not an input and is not bound to data.
 */
export function inputOrigin(m: StudioModel, n: ModelNode): InputOrigin | undefined {
  const marks = marksFor(m, 'node', n.id);
  const by = (b: Provenance['by']) => marks.filter((x) => x.mark.by === b);
  const make = (kind: InputKind, detail: string): InputOrigin => ({
    kind,
    label: INPUT_KIND_LABEL[kind],
    detail,
  });

  const data = [...by('data'), ...by('device')];
  if (data.length) return make('data', data.map((x) => dataDetail(x.field, x.mark)).join('; '));
  if (!isInputSymbol(n.type)) return undefined;

  const fitted = by('calibration');
  if (fitted.length)
    return make(
      'calibrated',
      fitted
        .map((x) => `${fieldName(x.field)} fitted${x.mark.why ? `: ${x.mark.why}` : ''}`)
        .join('; ')
    );
  const example = by('example');
  if (example.length)
    return make(
      'example',
      `${example.map((x) => (x.mark.source ? `after ${x.mark.source}` : fieldName(x.field))).join('; ')}. Synthetic, not a measurement`
    );
  if (n.forcing) return make('forcing', forcingDetail(n));
  return make('fixed', `held at ${+n.value.toPrecision(6)}`);
}

/** One line for a tooltip: "Forcing function: Sine 10 ± 2, period 12". */
export function describeOrigin(o: InputOrigin): string {
  return `${o.label}: ${o.detail}`;
}
