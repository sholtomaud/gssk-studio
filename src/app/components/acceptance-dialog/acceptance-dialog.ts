/**
 * <acceptance-dialog>: when the model is good enough (#58, ADR 0037). Lists
 * the model's acceptance criteria with pass, fail or not applicable against
 * the current run (and the last applied calibration), each with the figure it
 * comes from; adds, removes, switches criteria on and off, and approves ones
 * that were suggested or proposed by the assistant. Edits are proposed to the
 * studio as new models (`onChange`); nothing here owns the model.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import {
  evaluateAcceptance,
  suggestedCriteria,
  type AcceptanceReport,
  type RunLike,
} from '../../../fit/acceptance.ts';
import type { CalibrationResult } from '../../../fit/calibrate.ts';
import {
  addCriteria,
  approveCriterion,
  removeCriterion,
  setCriterionActive,
} from '../../../model/acceptance.ts';
import type {
  AcceptanceCriterion,
  AcceptanceStatistic,
  StudioModel,
} from '../../../model/types.ts';
import { el, iconButton } from '../../ui.ts';
import style from './acceptance-dialog.css?raw';

const KINDS: Record<AcceptanceCriterion['kind'], string> = {
  fit: 'Fit statistic',
  validation: 'Validation (held-out data)',
  bounds: 'Stays within bounds',
  balance: 'Storage balance',
  steady: 'Reaches a steady state',
  peak: 'Peaks in a window',
  period: 'Oscillation period',
  parsimony: 'At most N fitted values',
  identifiability: 'Identifiable values',
};

const STATS: Record<AcceptanceStatistic, string> = {
  nse: 'NSE',
  kge: 'KGE',
  r2: 'r²',
  rmse: 'RMSE',
  mae: 'MAE',
  pbias: 'PBIAS (%)',
  'abs-pbias': '|PBIAS| (%)',
};

export class AcceptanceDialog extends BaseComponent {
  private dialog!: HTMLDialogElement;
  private body!: HTMLElement;
  private model: StudioModel | null = null;
  private run: RunLike | null = null;
  private calibration: CalibrationResult | null = null;
  /** Called with the edited model and an undo label. */
  onChange: ((model: StudioModel, label: string) => void) | null = null;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.dialog) return;
    this.body = el('div', { class: 'wrap' });
    this.dialog = el('dialog', { 'aria-label': 'Acceptance criteria' }, this.body);
    this.append(this.dialog);
  }

  open(model: StudioModel, run: RunLike | null, calibration: CalibrationResult | null): void {
    this.update(model, run, calibration);
    if (!this.dialog.open) this.dialog.showModal();
  }

  /** Re-evaluate after an edit, a run or a calibration (called by the studio while open). */
  update(model: StudioModel, run: RunLike | null, calibration: CalibrationResult | null): void {
    this.model = model;
    this.run = run;
    this.calibration = calibration;
    if (this.dialog) this.render();
  }

  get isOpen(): boolean {
    return this.dialog?.open ?? false;
  }

  private change(next: StudioModel, label: string): void {
    this.onChange?.(next, label);
  }

  private render(): void {
    const m = this.model;
    if (!m) return;
    const close = iconButton('x', 'Close');
    close.onclick = () => this.dialog.close();
    const report: AcceptanceReport | null = this.run
      ? evaluateAcceptance(m, this.run, this.calibration)
      : null;
    const criteria = m._acceptance ?? [];
    const active = criteria.filter((c) => c.active).length;
    const lede = !criteria.length
      ? 'No criteria yet. Write down when this model is good enough: a fit to data, a hold-out check, bounds, balance, a behaviour.'
      : !report
        ? 'Run the model to evaluate the criteria.'
        : report.accepted
          ? `Accepted: all ${active} active criteria pass.`
          : `${report.passed} of ${active} active criteria pass${report.failed ? `, ${report.failed} fail` : ''}${report.notApplicable ? `, ${report.notApplicable} cannot be evaluated` : ''}.`;
    const rows = criteria.map((c) => {
      const r = report?.results.find((x) => x.id === c.id);
      const verdict = !c.active ? 'inactive' : (r?.verdict ?? 'not run');
      const toggle = el('input', {
        type: 'checkbox',
        name: 'active',
        'aria-label': `Use ${c.name}`,
        ...(c.active ? { checked: '' } : {}),
      });
      toggle.disabled = c.by.by === 'assistant';
      toggle.onchange = () =>
        this.change(
          setCriterionActive(m, c.id, toggle.checked),
          `${toggle.checked ? 'Use' : 'Stop using'} ${c.name}`
        );
      const actions: HTMLElement[] = [];
      if (!c.active && (c.by.by === 'assistant' || c.by.why?.startsWith('Suggested'))) {
        const approve = el('button', { type: 'button', name: 'approve', text: 'Approve' });
        approve.onclick = () =>
          this.change(approveCriterion(m, c.id, new Date().toISOString()), `Approve ${c.name}`);
        actions.push(approve);
      }
      const del = iconButton('trash', `Remove ${c.name}`);
      del.onclick = () => this.change(removeCriterion(m, c.id), `Remove ${c.name}`);
      actions.push(del);
      const who =
        c.by.by === 'assistant'
          ? `Proposed by the assistant${c.by.why ? `: ${c.by.why}` : ''}. Inactive until you approve it.`
          : c.by.why?.startsWith('Suggested')
            ? `Suggested default: ${c.by.source ?? ''}`
            : `Set by you${c.by.source ? `; ${c.by.source}` : ''}`;
      return el(
        'tr',
        { 'data-criterion': c.id, 'data-verdict': verdict },
        el('td', {}, toggle),
        el(
          'td',
          {},
          el('div', { class: 'name', text: c.name }),
          el('div', { class: 'who', text: who })
        ),
        el(
          'td',
          {},
          el('span', { class: `verdict ${verdict.replace(/[^a-z]/g, '')}`, text: verdict })
        ),
        el(
          'td',
          {},
          el('div', { text: r?.message ?? '' }),
          el('div', { class: 'from', text: r?.from ? `From ${r.from}.` : '' })
        ),
        el('td', { class: 'actions' }, ...actions)
      );
    });
    const suggest = el('button', {
      type: 'button',
      name: 'suggest',
      text: 'Suggest from the data',
    });
    suggest.disabled = !(m._observations ?? []).some((o) => o.target);
    suggest.onclick = () =>
      this.change(
        addCriteria(m, suggestedCriteria(m, new Date().toISOString())),
        'Suggest acceptance criteria'
      );
    const th = (...h: string[]) => el('tr', {}, ...h.map((t) => el('th', { text: t })));
    this.body.replaceChildren(
      el('header', {}, el('h2', { text: 'Acceptance' }), close),
      el('p', {
        class: 'lede',
        role: 'status',
        'data-accepted': String(report?.accepted ?? false),
        text: lede,
      }),
      ...(criteria.length
        ? [
            el(
              'table',
              { class: 'criteria' },
              el('thead', {}, th('Use', 'Criterion', 'Result', 'Figure', '')),
              el('tbody', {}, ...rows)
            ),
          ]
        : []),
      this.addForm(m),
      el(
        'div',
        { class: 'row' },
        suggest,
        el('span', {
          class: 'note',
          text: 'Suggestions follow Moriasi et al. (2007): NSE > 0.5 and |PBIAS| < 25 % is “satisfactory” for streamflow. They start inactive; approve or change them.',
        })
      )
    );
  }

  private addForm(m: StudioModel): HTMLElement {
    const obs = (m._observations ?? []).filter((o) => o.target);
    const targets = [
      ...m.nodes.map((n) => ({ id: n.id, label: n.visual.label ?? n.id })),
      ...m.edges.map((e) => ({ id: `flow:${e.id}`, label: `flow ${e.id}` })),
    ];
    const select = (name: string, label: string, opts: { value: string; text: string }[]) =>
      el('select', { name, 'aria-label': label }, ...opts.map((o) => el('option', o)));
    const input = (name: string, label: string, value = '') =>
      el('input', {
        type: 'number',
        step: 'any',
        name,
        'aria-label': label,
        placeholder: label.toLowerCase(),
        value,
        size: '6',
      });
    const kind = select(
      'kind',
      'Kind of criterion',
      Object.entries(KINDS).map(([value, text]) => ({ value, text }))
    );
    const f = {
      obs: select(
        'obs',
        'Observations',
        obs.map((o) => ({ value: o.id, text: o.name }))
      ),
      stat: select(
        'statistic',
        'Statistic',
        Object.entries(STATS).map(([value, text]) => ({ value, text }))
      ),
      op: select('op', 'Comparison', [
        { value: '>=', text: '≥' },
        { value: '<=', text: '≤' },
      ]),
      threshold: input('threshold', 'Threshold', '0.7'),
      holdout: input('holdout', 'Hold-out from t (optional)'),
      target: select(
        'target',
        'Series',
        targets.map((t) => ({ value: t.id, text: t.label }))
      ),
      a: input('a', 'From / lowest / tolerance'),
      b: input('b', 'To / highest'),
      name: el('input', {
        type: 'text',
        name: 'name',
        'aria-label': 'Criterion name',
        placeholder: 'name (optional)',
      }),
    };
    const shown: Record<string, (keyof typeof f)[]> = {
      fit: ['obs', 'stat', 'op', 'threshold', 'holdout'],
      validation: ['obs', 'stat', 'op', 'threshold', 'holdout'],
      bounds: ['target', 'a', 'b'],
      balance: ['a'],
      steady: ['target', 'a', 'b'],
      peak: ['target', 'a', 'b'],
      period: ['target', 'a', 'b'],
      parsimony: ['a'],
      identifiability: ['a', 'b'],
    };
    const hints: Record<string, [string, string]> = {
      bounds: ['min', 'max'],
      balance: ['relative tolerance, e.g. 0.001', ''],
      steady: ['from t', 'tolerance, e.g. 0.05'],
      peak: ['window from t', 'to t'],
      period: ['shortest period', 'longest'],
      parsimony: ['most fitted values', ''],
      identifiability: ['max |correlation|, e.g. 0.95', 'max relative s.e., e.g. 0.5'],
      fit: ['', ''],
      validation: ['', ''],
    };
    const layout = () => {
      for (const [k, e] of Object.entries(f))
        if (k !== 'name') e.hidden = !shown[kind.value]!.includes(k as keyof typeof f);
      const [ha, hb] = hints[kind.value]!;
      f.a.placeholder = ha;
      f.b.placeholder = hb;
      f.a.setAttribute('aria-label', ha || 'Value');
      f.b.setAttribute('aria-label', hb || 'Second value');
    };
    kind.onchange = layout;
    layout();
    const err = el('p', { class: 'flag', role: 'alert' });
    const add = el('button', {
      type: 'button',
      class: 'primary',
      name: 'add',
      text: 'Add criterion',
    });
    add.onclick = () => {
      const n = (e: HTMLInputElement) => (e.value.trim() === '' ? undefined : Number(e.value));
      const a = n(f.a);
      const b = n(f.b);
      const k = kind.value as AcceptanceCriterion['kind'];
      const by = { by: 'user' as const, at: new Date().toISOString() };
      const label = (t: string) => targets.find((x) => x.id === t)?.label ?? t;
      let c: AcceptanceCriterion | null = null;
      const base = { id: `${k}-${Date.now().toString(36)}`, active: true, by };
      if (k === 'fit' || k === 'validation') {
        const o = obs.find((x) => x.id === f.obs.value);
        const threshold = n(f.threshold);
        const h = n(f.holdout);
        if (!o || threshold === undefined)
          return void (err.textContent = 'Choose observations and a threshold.');
        if (k === 'validation' && h === undefined)
          return void (err.textContent = 'Validation needs a hold-out time.');
        const stat = f.stat.value as AcceptanceStatistic;
        const op = f.op.value as '>=' | '<=';
        const name = `${k === 'validation' ? 'Validation: ' : ''}${STATS[stat]} of ${o.name} ${op === '>=' ? '≥' : '≤'} ${threshold}`;
        c =
          k === 'validation'
            ? {
                ...base,
                name,
                kind: 'validation',
                obsId: o.id,
                statistic: stat,
                op,
                threshold,
                holdoutFrom: h!,
              }
            : {
                ...base,
                name,
                kind: 'fit',
                obsId: o.id,
                statistic: stat,
                op,
                threshold,
                ...(h !== undefined ? { holdoutFrom: h } : {}),
              };
      } else if (k === 'bounds') {
        if (a === undefined && b === undefined)
          return void (err.textContent = 'Give a min, a max or both.');
        c = {
          ...base,
          name: `${label(f.target.value)} within ${a ?? '−∞'} – ${b ?? '∞'}`,
          kind: 'bounds',
          target: f.target.value,
          ...(a !== undefined ? { min: a } : {}),
          ...(b !== undefined ? { max: b } : {}),
        };
      } else if (k === 'balance') {
        c = {
          ...base,
          name: `Storage balance within ${a ?? 0.001}`,
          kind: 'balance',
          tolerance: a ?? 0.001,
        };
      } else if (k === 'steady') {
        if (a === undefined)
          return void (err.textContent = 'Give the time it should be steady from.');
        c = {
          ...base,
          name: `${label(f.target.value)} steady from t = ${a}`,
          kind: 'steady',
          target: f.target.value,
          from: a,
          tolerance: b ?? 0.05,
        };
      } else if (k === 'peak' || k === 'period') {
        if (a === undefined || b === undefined)
          return void (err.textContent = 'Give both ends of the range.');
        c =
          k === 'peak'
            ? {
                ...base,
                name: `${label(f.target.value)} peaks in t = ${a} – ${b}`,
                kind: 'peak',
                target: f.target.value,
                window: [a, b],
              }
            : {
                ...base,
                name: `${label(f.target.value)} period ${a} – ${b}`,
                kind: 'period',
                target: f.target.value,
                range: [a, b],
              };
      } else if (k === 'parsimony') {
        if (a === undefined) return void (err.textContent = 'Give the most fitted values allowed.');
        c = { ...base, name: `At most ${a} fitted values`, kind: 'parsimony', maxParams: a };
      } else {
        if (a === undefined && b === undefined)
          return void (err.textContent =
            'Give a correlation limit, a standard-error limit or both.');
        c = {
          ...base,
          name: 'Identifiable fitted values',
          kind: 'identifiability',
          ...(a !== undefined ? { maxCorrelation: a } : {}),
          ...(b !== undefined ? { maxRelSe: b } : {}),
        };
      }
      if (f.name.value.trim()) c.name = f.name.value.trim();
      err.textContent = '';
      this.change(addCriteria(m, [c]), `Add ${c.name}`);
    };
    return el(
      'fieldset',
      { class: 'add' },
      el('legend', { text: 'Add a criterion' }),
      el('div', { class: 'row' }, kind, ...Object.values(f), add),
      err
    );
  }
}

define('acceptance-dialog', AcceptanceDialog);
