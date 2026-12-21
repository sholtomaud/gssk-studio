/**
 * The results panel's Metrics view (issue #67, FR-MET-001): the model's
 * metrics computed on the current run, each with its formula, inputs and
 * source, and a form to define another. Edits go out as a new model; the
 * studio keeps history.
 */
import {
  METRIC_KINDS,
  METRICS,
  PARAM_DEFAULTS,
  PARAM_LABELS,
  type MetricKind,
} from '../../../metrics/catalogue.ts';
import { addMetric, evaluateMetrics, removeMetric } from '../../../metrics/evaluate.ts';
import type { RunResult } from '../../../sim/run.ts';
import type { MetricDefinition, StudioModel } from '../../../model/types.ts';
import { el, formatNumber, iconButton } from '../../ui.ts';

export type MetricEdit = (model: StudioModel, label: string) => void;

function shown(value: number, unit: string): string {
  if (unit === '%') return `${formatNumber(value * 100)} %`;
  if (unit === 'periods') return `${formatNumber(value)} periods`;
  return formatNumber(value);
}

/** The run's series a metric can read: levels, and what each flow moved. */
function seriesChoices(r: RunResult): { id: string; label: string }[] {
  return [
    ...r.nodes.map((n) => ({ id: n.id, label: n.label })),
    ...r.flows.map((f) => ({ id: `flow:${f.id}`, label: `${f.id} (moved)` })),
  ];
}

function select(name: string, label: string, choices: { id: string; label: string }[]) {
  const s = el('select', { name });
  s.append(el('option', { value: '', text: '—' }));
  for (const c of choices) s.append(el('option', { value: c.id, text: c.label }));
  return { select: s, row: el('label', {}, `${label} `, s) };
}

export function metricsView(
  model: StudioModel | null,
  r: RunResult,
  period: number,
  edit: MetricEdit
): HTMLElement {
  const root = el('div', { class: 'metrics table-wrap' });
  if (!model) return root;
  const values = evaluateMetrics(model, r);
  if (values.length) {
    const head = el(
      'tr',
      {},
      ...['Metric', 'Value', 'Formula', 'Inputs', 'Source', ''].map((h) => el('th', { text: h }))
    );
    const rows = values.map((v) => {
      const del = iconButton('trash', `Remove ${v.label}`);
      del.onclick = () => edit(removeMetric(model, v.id), `Remove metric ${v.label}`);
      return el(
        'tr',
        { 'data-metric': v.id },
        el('td', { text: v.label }),
        el('td', {
          class: v.value === undefined ? 'num problem' : 'num',
          text: v.value === undefined ? (v.problem ?? '—') : shown(v.value, v.unit),
        }),
        el('td', { text: v.formula }),
        el('td', { text: v.inputs }),
        el('td', { text: v.source }),
        el('td', {}, del)
      );
    });
    root.append(
      el('table', { class: 'fit metrics-table' }, el('thead', {}, head), el('tbody', {}, ...rows))
    );
  } else {
    root.append(
      el('p', {
        class: 'fit-note',
        text: 'No metrics yet. Define one below: it is kept with the model and computed after every run.',
      })
    );
  }
  root.append(addForm(model, r, period, edit));
  root.append(
    el('p', {
      class: 'fit-note',
      text: 'Computed by the studio from this run’s series, never by the assistant. A storage is read as its value at each period’s end; a flow as what it moved in each period. Emergy indices take the totals over the run of series already in solar emjoules (emergy accounting is issue #35).',
    })
  );
  return root;
}

function addForm(model: StudioModel, r: RunResult, period: number, edit: MetricEdit): HTMLElement {
  const kind = el('select', { name: 'metric-kind' });
  const groups = new Map<string, HTMLOptGroupElement>();
  for (const k of METRIC_KINDS) {
    const g = METRICS[k].group;
    if (!groups.has(g)) groups.set(g, el('optgroup', { label: g }));
    groups.get(g)!.append(el('option', { value: k, text: METRICS[k].label }));
  }
  kind.append(...groups.values());
  const choices = seriesChoices(r);
  const target = select('metric-target', 'Series', choices);
  const bench = select('metric-benchmark', 'Benchmark', choices);
  const emergy = {
    renewable: select('metric-r', 'R (renewable)', choices),
    nonRenewable: select('metric-n', 'N (non-renewable)', choices),
    purchased: select('metric-f', 'F (purchased)', choices),
  };
  const periodIn = el('input', {
    type: 'number',
    name: 'metric-period',
    min: '0',
    step: 'any',
    value: String(period),
  });
  const periodRow = el('label', {}, 'Period ', periodIn);
  const params = el('span', { class: 'metric-params' });
  const inputs = new Map<string, HTMLInputElement>();
  const sync = () => {
    const info = METRICS[kind.value as MetricKind];
    const em = info.input === 'emergy';
    target.row.hidden = em;
    periodRow.hidden = em;
    bench.row.hidden = info.input !== 'values+benchmark';
    for (const e of Object.values(emergy)) e.row.hidden = !em;
    inputs.clear();
    params.replaceChildren(
      ...info.params.map((p) => {
        const i = el('input', {
          type: 'number',
          step: 'any',
          name: `metric-${p}`,
          value: String(PARAM_DEFAULTS[p]),
        });
        inputs.set(p, i);
        return el('label', {}, `${PARAM_LABELS[p]} `, i);
      })
    );
  };
  kind.onchange = sync;
  sync();
  const add = el('button', { type: 'button', class: 'calibrate' }, 'Add metric');
  add.onclick = () => {
    const k = kind.value as MetricKind;
    const info = METRICS[k];
    const d: Omit<MetricDefinition, 'id'> = { metric: k, period: Number(periodIn.value) || period };
    if (info.input === 'emergy') {
      d.emergy = {};
      for (const [p, s] of Object.entries(emergy))
        if (s.select.value) d.emergy[p as keyof typeof emergy] = s.select.value;
    } else if (target.select.value) d.target = target.select.value;
    if (info.input === 'values+benchmark' && bench.select.value) d.benchmark = bench.select.value;
    const ps: Record<string, number> = {};
    for (const [p, i] of inputs) if (Number.isFinite(i.valueAsNumber)) ps[p] = i.valueAsNumber;
    if (Object.keys(ps).length) d.params = ps;
    edit(addMetric(model, d).model, `Add metric ${info.label}`);
  };
  return el(
    'form',
    { class: 'metric-form', 'aria-label': 'Define a metric' },
    el('label', {}, 'Metric ', kind),
    target.row,
    bench.row,
    ...Object.values(emergy).map((e) => e.row),
    periodRow,
    params,
    add
  );
}
