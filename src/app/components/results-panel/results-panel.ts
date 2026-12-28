/**
 * <results-panel>: a run's time series, its provenance, and playback
 * (SPEC §8). The chart is in-house SVG (ADR 0001): levels and totals on the
 * left axis; heat sinks and sources that feed something as the amount moved in
 * each period, pulses on a right axis of their own (FR-RES-007). Series are
 * coloured by entity, with a crosshair and tooltip, direct end labels when
 * four or fewer are drawn, and a table view of the same numbers.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { rolledUp } from '../../../data/rollup.ts';
import { findGroup } from '../../../model/groups.ts';
import { sampleAt, type RunResult } from '../../../sim/run.ts';
import { fitSeries } from '../../../fit/stats.ts';
import type { Elasticity } from '../../../fit/sensitivity.ts';
import type { EnsembleOptions, EnsembleResult, EnsembleSeries } from '../../../sim/ensemble.ts';
import { runningMax } from '../../../model/capacity.ts';
import type { ObservationSeries, StudioModel } from '../../../model/types.ts';
import { explainRun, type RunExplanation } from '../../../sim/explain.ts';
import {
  describeRate,
  modelCurrency,
  moneyCodes,
  rates,
  reportSeries,
} from '../../../model/money.ts';
import type { ExchangeRate } from '../../../model/types.ts';
import { resultCsv } from '../../../viz/csv.ts';
import { seriesColor, SlotAssigner } from '../../../viz/colors.ts';
import { decimate, extent, linear, niceTicks, tickLabel } from '../../../viz/scale.ts';
import {
  amountsPerPeriod,
  chartRole,
  onlyFills,
  defaultPeriod,
  outflowTotal,
  periodAt,
  periodChoices,
  type ChartRole,
  type PeriodChoice,
  type Pulses,
} from '../../../viz/pulses.ts';
import { timeUnitOf } from '../../../model/units.ts';
import {
  emergyReport,
  INDEX_CITATION,
  INDEX_DEFINITIONS,
  type EmergyReport,
} from '../../../model/emergy/indices.ts';
import { downloadText, el, formatNumber, icon, iconButton, svg } from '../../ui.ts';
import type { Playback } from '../diagram-canvas/diagram-canvas.ts';
import { metricsView } from './metrics-view.ts';
import { billsView } from './bills-view.ts';
import style from './results-panel.css?raw';

const M = { l: 56, r: 16, t: 14, b: 26 };
const END_LABEL_W = 96;
/** Room for the right-hand axis of amounts per period, and the axes' titles above them. */
const RIGHT_AXIS_W = 52;
const AXIS_TITLE_H = 12;

/** One chartable line: a node's level, or the rate of a flow that carries a sensor. */
interface Series {
  id: string;
  label: string;
  values: Float64Array;
  /** Charted when a run first arrives: storages, not heat sinks or sensed flows. */
  byDefault: boolean;
  /** A level on the left axis, or pulses of what moved per period on the right (FR-RES-007). */
  role: ChartRole;
  /** For pulses: the running total they are read from. */
  total?: Float64Array;
}

function seriesOf(r: RunResult): Series[] {
  return [
    ...r.nodes.map((n): Series => {
      // A heat sink's level is its own running total; a source's is what its flows carried.
      const supplied = n.type === 'source' ? outflowTotal(r.flows, n.id) : null;
      const role = chartRole(n, supplied !== null, !!n.outside && onlyFills(r.flows, n.id));
      return {
        id: n.id,
        label: n.label,
        values: n.values,
        // Running totals (heat sinks, payees' takings) only accumulate and would flatten the axis.
        byDefault: n.holdsState && role === 'level',
        role,
        ...(role === 'pulse' ? { total: supplied ?? n.values } : {}),
      };
    }),
    ...r.flows
      .filter((f) => f.sensed)
      .map((f) => ({
        id: `flow:${f.id}`,
        label: `${f.id} (J)`,
        values: f.values,
        byDefault: false,
        role: 'level' as const,
      })),
    // Billed transactions (issue #79): the amount owed fills between bills, the bill until paid.
    ...(r.bills ?? []).flatMap((b) => [
      {
        id: `owed:${b.id}`,
        label: `${b.id}: owed`,
        values: b.owed,
        byDefault: true,
        role: 'level' as const,
      },
      {
        id: `due:${b.id}`,
        label: `${b.id}: bill due`,
        values: b.due,
        byDefault: false,
        role: 'level' as const,
      },
    ]),
  ];
}

/** A charted series as drawn: converted to the reporting currency, and its pulses if it has them. */
interface Visible {
  id: string;
  label: string;
  slot: number;
  values: Float64Array;
  role: ChartRole;
  pulses?: Pulses;
  converted?: boolean;
}

export type RunStatus =
  | { state: 'idle' }
  | { state: 'running' }
  | { state: 'error'; message: string }
  /** `model` is the model that was run, for explaining its diagnostics (issue #36). */
  | { state: 'done'; stale: boolean; model?: StudioModel | null };

export class ResultsPanel extends BaseComponent {
  private result: RunResult | null = null;
  private status: RunStatus = { state: 'idle' };
  private readonly slots = new SlotAssigner();
  private sample = 0;
  /** What the plot area shows: the chart, its numbers, or fit to observations. */
  private view: 'chart' | 'table' | 'fit' | 'sens' | 'emergy' | 'metrics' | 'bills' = 'chart';
  private readonly billState = { uncertainty: 0.1 };
  /** Elasticities for the current run, once asked for (FR-SEN-001). */
  private sens: { result: RunResult; key: string; data: Elasticity[] | string } | null = null;
  /** The request in flight, so a redraw does not ask twice. */
  private sensPending = '';
  /** The ensemble band for the current run, once asked for (FR-ENS-001). */
  private ens: { result: RunResult; data: EnsembleResult | string | null } | null = null;
  private ensOpts: EnsembleOptions = { runs: 50, perturbation: 0.1, seed: '1' };
  private ensBtn!: HTMLButtonElement;
  private ensForm!: HTMLElement;
  private obs: ObservationSeries[] = [];
  private playing = 0;
  private fileName = 'results';
  private maxFlow = 0;
  /** Each node's running maximum over the run, for an unbounded storage's fill (issue #84). */
  private peaks = new Map<string, Float64Array>();

  private statusEl!: HTMLElement;
  /** What the solver badge means and what to try (issue #36); opened from the badge. */
  private noteEl!: HTMLElement;
  private noteOpen = false;
  private seriesEl!: HTMLElement;
  private plot!: HTMLElement;
  private range!: HTMLInputElement;
  private timeEl!: HTMLElement;
  private playBtn!: HTMLButtonElement;
  private tableBtn!: HTMLButtonElement;
  private csvBtn!: HTMLButtonElement;
  private baselineBtn!: HTMLButtonElement;
  private fitBtn!: HTMLButtonElement;
  private sensBtn!: HTMLButtonElement;
  private emergyBtn!: HTMLButtonElement;
  private metricsBtn!: HTMLButtonElement;
  private billsBtn!: HTMLButtonElement;
  /** A kept run, drawn dashed under the current one (FR-RES-006). */
  private baseline: RunResult | null = null;
  /** The model being edited, for its currencies and exchange rates (issue #72). */
  private money: StudioModel | null = null;
  /** Show money in this currency or coin; '' shows each as it is carried. */
  private reporting = '';
  /** The model's own currency when last seen, so a change makes it the reporting one. */
  private ownCurrency: string | undefined;
  private reportingEl!: HTMLSelectElement;
  private reportingLabel!: HTMLLabelElement;
  /** The period pulses are summed over, in run time units; null picks one to suit the run. */
  private pulsePeriod: number | null = null;
  private periodEl!: HTMLSelectElement;
  private periodLabel!: HTMLLabelElement;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.statusEl) return;
    this.statusEl = el('span', { class: 'status', role: 'status' });
    this.tableBtn = iconButton('table', 'Show as table');
    this.tableBtn.setAttribute('aria-pressed', 'false');
    this.tableBtn.onclick = () => this.setView(this.view === 'table' ? 'chart' : 'table');
    this.fitBtn = iconButton('target', 'Fit to observations');
    this.fitBtn.setAttribute('aria-pressed', 'false');
    this.fitBtn.onclick = () => this.setView(this.view === 'fit' ? 'chart' : 'fit');
    this.sensBtn = iconButton('sliders', 'Sensitivity to rates');
    this.sensBtn.setAttribute('aria-pressed', 'false');
    this.sensBtn.onclick = () => this.setView(this.view === 'sens' ? 'chart' : 'sens');
    this.emergyBtn = iconButton('sun', 'Emergy and sustainability indices');
    this.emergyBtn.setAttribute('aria-pressed', 'false');
    this.emergyBtn.onclick = () => this.setView(this.view === 'emergy' ? 'chart' : 'emergy');
    this.metricsBtn = iconButton('sigma', 'Metrics: NPV, IRR, Sharpe, emergy indices…');
    this.metricsBtn.setAttribute('aria-pressed', 'false');
    this.metricsBtn.onclick = () => this.setView(this.view === 'metrics' ? 'chart' : 'metrics');
    this.billsBtn = iconButton('transaction', 'Bills: forecast against actual bills');
    this.billsBtn.setAttribute('aria-pressed', 'false');
    this.billsBtn.onclick = () => this.setView(this.view === 'bills' ? 'chart' : 'bills');
    this.baselineBtn = iconButton('pin', 'Keep this run as a baseline to compare against');
    this.baselineBtn.setAttribute('aria-pressed', 'false');
    this.baselineBtn.onclick = () => {
      this.baseline = this.baseline ? null : this.result;
      this.renderAll();
    };
    this.ensBtn = iconButton(
      'spread',
      'Ensemble: how far the run spreads when its rates are uncertain'
    );
    this.ensBtn.setAttribute('aria-pressed', 'false');
    this.ensBtn.onclick = () => {
      this.ensForm.hidden = !this.ensForm.hidden;
      this.ensBtn.setAttribute('aria-pressed', String(!this.ensForm.hidden));
    };
    this.ensForm = this.ensembleForm();
    this.reportingEl = el('select', { name: 'reporting-currency' });
    this.reportingEl.onchange = () => {
      this.reporting = this.reportingEl.value;
      this.renderAll();
    };
    this.reportingLabel = el(
      'label',
      {
        class: 'reporting',
        hidden: '',
        title: 'Show money in one currency, converted with the model’s exchange rates',
      },
      'In ',
      this.reportingEl
    );
    this.periodEl = el('select', { name: 'pulse-period' });
    this.periodEl.onchange = () => {
      this.pulsePeriod = Number(this.periodEl.value);
      this.drawPlot();
    };
    this.periodLabel = el(
      'label',
      {
        class: 'reporting period',
        hidden: '',
        title:
          'Heat sinks and sources are drawn as what moved in each period: income and bills as pulses, on the right-hand axis',
      },
      'Pulses per ',
      this.periodEl
    );
    this.csvBtn = iconButton('download', 'Download results as CSV');
    this.csvBtn.onclick = () => {
      if (this.result) downloadText(`${this.fileName}.csv`, resultCsv(this.result), 'text/csv');
    };
    this.append(
      el(
        'header',
        { class: 'head' },
        el('h2', { text: 'Results' }),
        this.statusEl,
        el('span', { class: 'spacer' }),
        this.periodLabel,
        this.reportingLabel,
        this.baselineBtn,
        this.ensBtn,
        this.fitBtn,
        this.sensBtn,
        this.emergyBtn,
        this.metricsBtn,
        this.billsBtn,
        this.tableBtn,
        this.csvBtn
      )
    );
    // A popover over the chart, so opening it never squeezes the run it explains.
    this.noteEl = el('div', {
      class: 'solver-note',
      id: 'solver-note',
      role: 'region',
      'aria-label': 'What the solver status means',
      hidden: '',
    });
    this.append(this.ensForm, this.noteEl);
    this.seriesEl = el('div', { class: 'series', role: 'group', 'aria-label': 'Series to chart' });
    this.plot = el('div', { class: 'plot' });
    this.append(el('div', { class: 'body' }, this.seriesEl, this.plot));
    this.playBtn = iconButton('play', 'Play the run');
    this.playBtn.onclick = () => this.togglePlay();
    this.range = el('input', {
      type: 'range',
      min: '0',
      max: '0',
      value: '0',
      'aria-label': 'Time',
    });
    this.range.oninput = () => this.seek(Number(this.range.value));
    this.timeEl = el('span', { class: 'time' });
    this.append(el('footer', { class: 'scrub' }, this.playBtn, this.range, this.timeEl));
    new ResizeObserver(() => this.drawPlot()).observe(this.plot);
    this.renderAll();
  }

  override destroy(): void {
    cancelAnimationFrame(this.playing);
    this.playing = 0;
  }

  setRun(result: RunResult | null, status: RunStatus, fileName = 'results'): void {
    const fresh = result !== this.result;
    this.result = result;
    if (status.state === 'running' && this.status.state !== 'running') this.lastFraction = 0;
    this.status = status;
    this.fileName = fileName;
    if (fresh) this.ens = null;
    if (fresh) this.noteOpen = false;
    if (fresh && result) {
      const all = seriesOf(result);
      this.slots.retain(new Set(all.map((x) => x.id)));
      if (this.slots.ids().length === 0) {
        for (const x of all.filter((x) => x.byDefault)) this.slots.take(x.id);
        if (this.slots.ids().length === 0) for (const x of all) this.slots.take(x.id);
      }
      this.sample = result.times.length - 1;
      this.peaks = new Map(
        result.nodes.filter((n) => n.holdsState).map((n) => [n.id, runningMax(n.values)])
      );
      this.maxFlow = 0;
      for (const f of result.flows) {
        for (const v of f.values)
          if (Number.isFinite(v)) this.maxFlow = Math.max(this.maxFlow, Math.abs(v));
      }
    }
    if (this.statusEl) this.renderAll();
  }

  private lastFraction = 0;

  /**
   * The model being edited (issue #72): its currencies fill the reporting
   * currency menu, and its exchange rates convert money series.
   */
  set moneyModel(m: StudioModel | null) {
    if (m === this.money) return;
    this.money = m;
    const codes = m
      ? [...new Set([...moneyCodes(m), ...rates(m).flatMap((r) => [r.base, r.quote])])]
      : [];
    if (this.reporting && !codes.includes(this.reporting)) this.reporting = '';
    // Reported in the model's own currency by default, once it is set or changed (ADR 0053).
    const own = m ? modelCurrency(m) : undefined;
    if (own !== this.ownCurrency) {
      this.ownCurrency = own;
      if (own) this.reporting = own;
    }
    if (!this.reportingEl) return;
    this.reportingEl.replaceChildren(
      el('option', { value: '', text: 'each currency' }),
      ...codes.map((c) => el('option', { value: c, text: c }))
    );
    this.reportingEl.value = this.reporting;
    this.reportingLabel.hidden = codes.length < 2;
    if (this.plot) this.renderAll();
  }

  /** The model's observed series (FR-OBS-002), drawn over the series they measure. */
  set observations(o: ObservationSeries[]) {
    this.obs = o;
    if (this.plot) this.drawPlot();
  }

  /** The studio answers a `sensitivity-request` with this. */
  setSensitivity(result: RunResult, targets: readonly string[], data: Elasticity[] | string): void {
    this.sens = { result, key: targets.join('|'), data };
    this.sensPending = '';
    if (this.view === 'sens') this.drawPlot();
  }

  /** The studio answers an `ensemble-request` with this; null while it runs. */
  setEnsemble(result: RunResult, data: EnsembleResult | string | null): void {
    if (result !== this.result) return;
    this.ens = { result, data };
    this.renderStatus();
    this.renderEnsembleForm();
    this.drawPlot();
  }

  /** The envelope to draw for a series, if the ensemble covers it. */
  private bandFor(id: string): EnsembleSeries | undefined {
    const d = this.ens?.result === this.result ? this.ens?.data : null;
    return d && typeof d !== 'string' ? d.nodes.find((n) => n.id === id) : undefined;
  }

  private ensembleForm(): HTMLElement {
    const field = (label: string, input: HTMLInputElement, title: string) => {
      const l = el('label', { class: 'field', title }, label, input);
      return l;
    };
    const runs = el('input', { type: 'number', name: 'ens_runs', min: '2', max: '500', step: '1' });
    const pct = el('input', {
      type: 'number',
      name: 'ens_pct',
      min: '0.1',
      max: '99',
      step: 'any',
    });
    const seed = el('input', {
      type: 'text',
      name: 'ens_seed',
      inputmode: 'numeric',
      spellcheck: 'false',
    });
    runs.value = String(this.ensOpts.runs);
    pct.value = String(this.ensOpts.perturbation * 100);
    seed.value = this.ensOpts.seed;
    const go = el(
      'button',
      { type: 'button', class: 'primary go' },
      icon('spread'),
      'Run ensemble'
    );
    const clear = el('button', { type: 'button', class: 'clear', text: 'Clear band' });
    const msg = el('p', { class: 'ens-note', role: 'status' });
    go.onclick = () => {
      const opts: EnsembleOptions = {
        runs: Number(runs.value),
        perturbation: Number(pct.value) / 100,
        seed: seed.value.trim(),
      };
      this.ensOpts = opts;
      this.dispatchEvent(
        new CustomEvent<EnsembleOptions>('ensemble-request', { detail: opts, bubbles: true })
      );
    };
    clear.onclick = () => {
      this.ens = null;
      this.renderStatus();
      this.renderEnsembleForm();
      this.drawPlot();
    };
    const form = el(
      'div',
      { class: 'ens-form', hidden: '', role: 'group', 'aria-label': 'Ensemble' },
      field('Runs', runs, 'How many perturbed runs, 2–500. Each is a whole kernel run.'),
      field(
        'Rates ± %',
        pct,
        'Each run multiplies every flow’s k by its own uniform draw from [1 − p, 1 + p].'
      ),
      field(
        'Seed',
        seed,
        'The kernel RNG seed. The same seed, model and kernel give the same band.'
      ),
      go,
      clear,
      msg
    );
    return form;
  }

  private renderEnsembleForm(): void {
    const go = this.ensForm.querySelector<HTMLButtonElement>('.go');
    const clear = this.ensForm.querySelector<HTMLButtonElement>('.clear');
    const msg = this.ensForm.querySelector('.ens-note');
    const d = this.ens?.result === this.result ? this.ens?.data : undefined;
    const running = this.ens !== null && d === null;
    if (go) go.disabled = !this.result || running;
    if (clear) clear.disabled = !this.ens || running;
    if (msg)
      msg.textContent = !this.result
        ? 'Run the model first: the band is drawn around that run.'
        : running
          ? 'Running the ensemble on the kernel…'
          : typeof d === 'string'
            ? d
            : 'Every run is perturbed, so the band’s mean is not the run itself. Only flows’ rates k are varied, not initial or fixed values.';
  }

  /** The solver badge: a button that opens what it means, unless all is well. */
  private solverBadge(x: RunExplanation): HTMLElement {
    const ic = icon(x.tone === 'good' ? 'check' : 'alert');
    if (x.tone === 'good')
      return el('span', { class: 'badge good', title: x.summary }, ic, x.label);
    const b = el(
      'button',
      {
        type: 'button',
        class: `badge ${x.tone} solver`,
        title: `${x.summary} Click for details and fixes.`,
        'aria-expanded': String(this.noteOpen),
        'aria-controls': 'solver-note',
      },
      ic,
      x.label
    );
    b.onclick = () => {
      this.noteOpen = !this.noteOpen;
      b.setAttribute('aria-expanded', String(this.noteOpen));
      this.noteEl.hidden = !this.noteOpen;
    };
    return b;
  }

  private renderNote(x: RunExplanation | null): void {
    const n = this.noteEl;
    n.replaceChildren();
    n.hidden = !x || x.tone === 'good' || !this.noteOpen;
    if (!x || x.tone === 'good') return;
    n.className = `solver-note card ${x.tone}`;
    const close = iconButton('x', 'Close', 'ghost icon');
    close.classList.add('close');
    close.onclick = () => {
      this.noteOpen = false;
      n.hidden = true;
      this.statusEl.querySelector('button.solver')?.setAttribute('aria-expanded', 'false');
    };
    const fixes = x.fixes.map((f) => {
      const b = el('button', { type: 'button', title: f.title, text: f.label });
      // The studio applies the change as an edit (undoable) and runs again.
      b.onclick = () =>
        this.dispatchEvent(
          new CustomEvent('run-fix', { detail: f.config, bubbles: true, composed: true })
        );
      return b;
    });
    n.append(
      close,
      el('p', { class: 'summary', text: x.summary }),
      el(
        'details',
        {},
        el('summary', {
          text: x.tone === 'critical' ? 'What blew up, and likely causes' : 'Why, on this model',
        }),
        ...x.details.map((d) => el('p', { text: d }))
      ),
      el(
        'div',
        { class: 'fixes' },
        ...fixes,
        el('a', {
          href: `${import.meta.env.BASE_URL}reference#solver`,
          target: '_blank',
          rel: 'noopener',
          text: 'About solver methods',
        })
      )
    );
  }

  private setView(v: 'chart' | 'table' | 'fit' | 'sens' | 'emergy' | 'metrics' | 'bills'): void {
    this.view = v;
    this.billsBtn.setAttribute('aria-pressed', String(v === 'bills'));
    this.metricsBtn.setAttribute('aria-pressed', String(v === 'metrics'));
    this.sensBtn.setAttribute('aria-pressed', String(v === 'sens'));
    this.emergyBtn.setAttribute('aria-pressed', String(v === 'emergy'));
    this.tableBtn.setAttribute('aria-pressed', String(v === 'table'));
    this.fitBtn.setAttribute('aria-pressed', String(v === 'fit'));
    this.drawPlot();
  }

  /** Update the running run's progress in place (FR-SIM-005). */
  setProgress(fraction: number): void {
    this.lastFraction = fraction;
    const bar = this.statusEl?.querySelector<HTMLProgressElement>('progress');
    if (bar) bar.value = fraction;
    const pct = this.statusEl?.querySelector('.pct');
    if (pct) pct.textContent = ` ${Math.floor(fraction * 100)}%`;
  }

  private renderAll(): void {
    this.renderStatus();
    this.renderSeries();
    this.drawPlot();
    this.renderScrub();
    this.emitPlayback();
  }

  private renderStatus(): void {
    const s = this.status;
    const r = this.result;
    this.statusEl.replaceChildren();
    if (s.state === 'running') {
      const bar = el('progress', {
        class: 'progress',
        max: '1',
        value: '0',
        'aria-label': 'Run progress',
      });
      this.statusEl.append(
        el('span', { text: 'Running on the kernel… ' }),
        bar,
        el('span', { class: 'pct', text: ' 0%' })
      );
      this.setProgress(this.lastFraction);
    } else if (s.state === 'error') {
      this.renderNote(null);
      this.statusEl.append(el('span', { class: 'badge critical' }, icon('alert'), s.message));
    } else if (r) {
      const m = r.manifest;
      const model = s.state === 'done' ? s.model : null;
      const x = model ? explainRun(r, model) : null;
      const solver = x ? this.solverBadge(x) : el('span');
      this.renderNote(x);
      this.statusEl.append(
        solver,
        ' ',
        el('span', {
          text: `${m.steps.toLocaleString('en')} steps · ${m.method} · dt ${m.dt} · ${r.elapsedMs.toFixed(0)} ms · GSSK ${m.kernelVersion} · model ${m.modelHash.slice(0, 8)}${m.assumedInputs ? ` · ${m.assumedInputs} assumed input${m.assumedInputs === 1 ? '' : 's'}` : ''}`,
          title: `Model hash ${m.modelHash}\nKernel SHA-256 ${m.kernelSha256}${m.assumedInputs ? `\n${m.assumedInputs} input${m.assumedInputs === 1 ? ' was' : 's were'} set by the assistant, not from data (ADR 0016)` : ''}`,
        })
      );
      if (s.state === 'done' && s.stale)
        this.statusEl.append(
          ' ',
          el('span', { class: 'badge warning', text: 'Model changed since this run' })
        );
    } else {
      this.renderNote(null);
      this.statusEl.textContent = 'Run the model to see how it behaves over time.';
    }
    this.csvBtn.disabled = !r;
    this.baselineBtn.disabled = !r && !this.baseline;
    this.baselineBtn.setAttribute('aria-pressed', String(this.baseline !== null));
    const label = this.baseline
      ? 'Stop comparing against the baseline'
      : 'Keep this run as a baseline to compare against';
    this.baselineBtn.title = label;
    this.baselineBtn.setAttribute('aria-label', label);
    const b = this.baseline;
    if (b && b !== r) {
      this.statusEl.append(
        ' ',
        el('span', {
          class: 'badge',
          text: `Dashed: baseline, model ${b.manifest.modelHash.slice(0, 8)}`,
          title: 'The kept run, drawn dashed in each series’ colour',
        })
      );
    }
    const used = this.ratesUsed();
    if (used.length)
      this.statusEl.append(
        ' ',
        el('span', {
          class: 'badge rates-used',
          text: `In ${this.reporting}: ${used.map(describeRate).join('; ')}`,
          title: 'Money in other currencies is converted with these exchange rates (issue #72).',
        })
      );
    // Cross-level consistency (issue #54): each roll-up checked against its macro series.
    const doneModel = s.state === 'done' ? s.model : null;
    if (r && doneModel)
      for (const ru of doneModel._rollups ?? []) {
        let check;
        try {
          check = rolledUp(doneModel, ru.id).check;
        } catch {
          continue;
        }
        if (!check) continue;
        const label = findGroup(doneModel, ru.group)?.label ?? ru.group;
        this.statusEl.append(
          ' ',
          el('span', {
            class: 'badge rollup-check',
            text: `${label}: roll-up vs its own series, bias ${+check.bias.toPrecision(3)}, RMSE ${+check.rmse.toPrecision(3)} ${check.unit}`,
            title: `The members’ data combined (${ru.rule}) against the series of the whole group, over ${check.points} points (issue #54).`,
          })
        );
      }
    const ens = this.ens?.result === r ? this.ens?.data : undefined;
    if (ens && typeof ens !== 'string') {
      const em = ens.manifest;
      this.statusEl.append(
        ' ',
        el('span', {
          class: 'badge ens',
          text: `Band: ${em.runs} runs, k ± ${+(em.perturbation * 100).toPrecision(3)} %, seed ${em.seed}`,
          title: `Shaded: the lowest to highest value any of ${em.runs} runs reached at each time; dotted: their mean. Each run scales every flow’s k by a uniform draw from [1 − p, 1 + p] (GSSK_EnsembleForecast). ${ens.elapsedMs.toFixed(0)} ms. Model ${em.modelHash.slice(0, 8)}.`,
        })
      );
    }
    this.tableBtn.disabled = !r;
    this.ensBtn.disabled = !r;
    this.renderEnsembleForm();
  }

  private renderSeries(): void {
    const r = this.result;
    this.seriesEl.replaceChildren();
    if (!r) return;
    for (const n of seriesOf(r)) {
      const slot = this.slots.get(n.id);
      const sw = el('span', { class: 'sw' });
      if (slot) sw.style.background = seriesColor(slot);
      if (n.role === 'pulse') sw.classList.add('pulse');
      const b = el(
        'button',
        {
          type: 'button',
          'aria-pressed': String(slot !== undefined),
          title:
            n.role === 'pulse'
              ? `${n.id}: drawn as bars, what ${n.total === n.values ? 'it received' : 'it supplied'} in each period, on the right-hand axis`
              : n.id,
        },
        sw,
        el('span', { class: 'name', text: n.label })
      );
      b.onclick = () => {
        if (this.slots.get(n.id) !== undefined) this.slots.release(n.id);
        else if (this.slots.take(n.id) === null) {
          this.flashNote('Eight series at most: turn one off first.');
          return;
        }
        this.renderSeries();
        this.drawPlot();
      };
      this.seriesEl.append(b);
    }
  }

  private flashNote(text: string): void {
    this.seriesEl.querySelector('.note')?.remove();
    const n = el('p', { class: 'note', role: 'status', text });
    this.seriesEl.prepend(n);
    setTimeout(() => n.remove(), 3000);
  }

  /** The "Pulses per" menu: shown while the chart draws pulses, listing this run's periods. */
  private syncPeriodControl(r: RunResult, series: Visible[]): void {
    if (!this.periodEl) return;
    const { choices, current } = this.periods(r);
    this.periodLabel.hidden = this.view !== 'chart' || !series.some((s) => s.pulses);
    const key = choices.map((c) => `${c.value}:${c.label}`).join('|');
    if (this.periodEl.dataset.key !== key) {
      this.periodEl.dataset.key = key;
      this.periodEl.replaceChildren(
        ...choices.map((c) => el('option', { value: String(c.value), text: c.label }))
      );
    }
    this.periodEl.value = String(current.value);
  }

  /** The periods pulses can be summed over for this run, and the one in use. */
  private periods(r: RunResult): { choices: PeriodChoice[]; current: PeriodChoice } {
    const model = (this.status.state === 'done' && this.status.model) || this.money;
    const unit = model ? timeUnitOf(model) : undefined;
    const span = (r.times[r.times.length - 1] ?? 0) - (r.times[0] ?? 0);
    const choices = periodChoices(unit?.factor, span);
    const picked = choices.find((c) => Math.abs(c.value - (this.pulsePeriod ?? NaN)) < 1e-9);
    return { choices, current: picked ?? defaultPeriod(choices, span) };
  }

  private visible(): Visible[] {
    const r = this.result;
    if (!r) return [];
    const period = this.periods(r).current.value;
    return seriesOf(r).flatMap((n): Visible[] => {
      const slot = this.slots.get(n.id);
      if (slot === undefined) return [];
      const own = { id: n.id, slot, role: n.role };
      let pulses =
        n.role === 'pulse' && n.total ? amountsPerPeriod(r.times, n.total, period) : undefined;
      const m = this.money;
      if (!m || !this.reporting) return [{ ...own, label: n.label, values: n.values, pulses }];
      // Money in another currency is converted (issue #72); without a rate it is left and says so.
      const x = reportSeries(m, n.id, this.reporting, r.times, n.values);
      if (x.missing)
        return [
          {
            ...own,
            label: `${n.label} (${x.from}, no rate to ${this.reporting})`,
            values: n.values,
            pulses,
          },
        ];
      // A period's amount is converted at the rate at its end.
      if (pulses && x.used.length)
        pulses = {
          ...pulses,
          amounts: reportSeries(m, n.id, this.reporting, pulses.ends, pulses.amounts).values,
        };
      return [
        {
          ...own,
          label: x.used.length ? `${n.label} (in ${this.reporting})` : n.label,
          values: x.values,
          converted: x.used.length > 0,
          pulses,
        },
      ];
    });
  }

  /** The rates the chart's converted series use, each once. */
  private ratesUsed(): ExchangeRate[] {
    const r = this.result;
    const m = this.money;
    if (!r || !m || !this.reporting) return [];
    const used = new Map<string, ExchangeRate>();
    for (const n of seriesOf(r)) {
      if (this.slots.get(n.id) === undefined) continue;
      for (const x of reportSeries(m, n.id, this.reporting, r.times, n.values).used)
        used.set(x.id, x);
    }
    return [...used.values()];
  }

  private drawPlot(): void {
    if (!this.plot) return;
    const r = this.result;
    this.plot.replaceChildren();
    if (!r) {
      this.plot.append(
        el('div', {
          class: 'empty',
          text:
            this.status.state === 'running'
              ? 'Running on the GSSK kernel…'
              : 'No run yet. Press Run.',
        })
      );
      return;
    }
    const series = this.visible();
    this.syncPeriodControl(r, series);
    if (this.view === 'table') return this.drawTable(r, series);
    if (this.view === 'fit') return this.drawFit(r);
    if (this.view === 'sens') return this.drawSensitivity(r, series);
    if (this.view === 'emergy') return this.drawEmergy(r);
    if (this.view === 'bills') {
      this.plot.append(
        billsView(
          this.money,
          r,
          this.billState,
          (model, label) =>
            this.dispatchEvent(
              new CustomEvent('diagram-edit', { detail: { model, label }, bubbles: true })
            ),
          () => this.drawPlot()
        )
      );
      return;
    }
    if (this.view === 'metrics') {
      // Metrics are defined on the model (issue #67): a new definition is an undoable edit.
      this.plot.append(
        metricsView(this.money, r, this.periods(r).current.value, (model, label) =>
          this.dispatchEvent(
            new CustomEvent('diagram-edit', { detail: { model, label }, bubbles: true })
          )
        )
      );
      return;
    }
    const W = this.plot.clientWidth;
    const H = this.plot.clientHeight;
    if (W < 50 || H < 50) return;
    // FR-RES-007: levels and totals on the left axis, amounts per period on the right.
    const levels = series.filter((s) => !s.pulses);
    const pulsed = series.filter((s) => s.pulses);
    const period = this.periods(r).current;
    const endLabels = series.length > 0 && series.length <= 4;
    const right = endLabels ? END_LABEL_W : M.r;
    const axR = pulsed.length ? RIGHT_AXIS_W : 0;
    const plotR = W - right - axR;
    const top = pulsed.length ? M.t + AXIS_TITLE_H : M.t;
    const t0 = r.times[0] ?? 0;
    const blowUp = r.diagnostics.blowUp;
    // A blown-up run's axis reaches the failure, so the gap after the last sample shows.
    const t1 = Math.max(r.times[r.times.length - 1] ?? 1, blowUp?.t ?? -Infinity);
    const xt = niceTicks(t0, t1, Math.max(2, Math.floor((plotR - M.l) / 90)));
    const x = linear([t0, t1], [M.l, plotR]);
    const base = this.baseline && this.baseline !== r ? this.baseline : null;
    const baseSeries = base ? seriesOf(base) : [];
    // A converted series' baseline, observations and band are in its own currency: not drawn.
    const conv = new Set(series.filter((s) => s.converted).map((s) => s.id));
    const baseOf = (id: string) => (conv.has(id) ? undefined : baseSeries.find((b) => b.id === id));
    // A baseline's pulses, over the same periods as the current run's.
    const basePulses = (id: string): Pulses | undefined => {
      const b = base ? baseOf(id) : undefined;
      return base && b?.total ? amountsPerPeriod(base.times, b.total, period.value) : undefined;
    };
    // Observations measure a level: they are drawn over levels, not over pulses.
    const obsFor = (id: string) =>
      conv.has(id) || pulsed.some((s) => s.id === id)
        ? []
        : this.obs.filter((o) => o.target === id);
    const ticksFor = (lo: number, hi: number) =>
      niceTicks(Math.min(0, lo), hi, Math.max(2, Math.floor((H - M.b - top) / 40)));
    const [lo, hi] = extent([
      ...levels.map((s) => s.values),
      ...levels.flatMap((s) => obsFor(s.id).map((o) => o.values)),
      ...levels.flatMap((s) => (baseOf(s.id) ? [baseOf(s.id)!.values] : [])),
      ...levels.flatMap((s) => {
        const b = s.converted ? undefined : this.bandFor(s.id);
        return b ? [b.min, b.max] : [];
      }),
    ]);
    const yt = ticksFor(lo, hi);
    const y = linear(yt.domain, [H - M.b, top]);
    const [plo, phi] = extent([
      ...pulsed.map((s) => s.pulses!.amounts),
      ...pulsed.flatMap((s) => {
        const b = basePulses(s.id);
        return b ? [b.amounts] : [];
      }),
    ]);
    const pt = ticksFor(plo, Math.max(0, phi));
    const yP = linear(pt.domain, [H - M.b, top]);

    const root = svg('svg', {
      role: 'img',
      'aria-label': `Time series of ${series.map((s) => s.label).join(', ') || 'nothing'}`,
    });
    const grid = svg('g', { class: 'grid' });
    const axis = svg('g', { class: 'axis' });
    // The grid follows the left axis, or the right one when only pulses are charted.
    const gridTicks = levels.length || !pulsed.length ? yt.ticks : pt.ticks;
    const gridY = levels.length || !pulsed.length ? y : yP;
    for (const v of gridTicks)
      grid.append(svg('line', { x1: M.l, x2: plotR, y1: gridY(v), y2: gridY(v) }));
    if (levels.length || !pulsed.length)
      for (const v of yt.ticks) {
        const t = svg('text', { x: M.l - 8, y: y(v) + 4, 'text-anchor': 'end' });
        t.textContent = tickLabel(v);
        axis.append(t);
      }
    if (pulsed.length) {
      const pAxis = svg('g', { class: 'axis-right' });
      pAxis.append(svg('line', { class: 'axis-line', x1: plotR, x2: plotR, y1: top, y2: H - M.b }));
      for (const v of pt.ticks) {
        const t = svg('text', { x: plotR + 8, y: yP(v) + 4, 'text-anchor': 'start' });
        t.textContent = tickLabel(v);
        pAxis.append(t);
      }
      axis.append(pAxis);
      const titleR = svg('text', {
        class: 'axis-title',
        x: plotR + axR,
        y: M.t,
        'text-anchor': 'end',
      });
      titleR.textContent = `Bars: per ${period.label}`;
      axis.append(titleR);
      if (levels.length) {
        const titleL = svg('text', {
          class: 'axis-title',
          x: 8,
          y: M.t,
          'text-anchor': 'start',
        });
        titleL.textContent = 'Lines: level or total';
        axis.append(titleL);
      }
    }
    for (const v of xt.ticks) {
      if (v < t0 - 1e-9 || v > t1 + 1e-9) continue;
      const t = svg('text', { x: x(v), y: H - 8, 'text-anchor': 'middle' });
      t.textContent = tickLabel(v);
      axis.append(t);
    }
    root.append(
      grid,
      axis,
      svg('line', { class: 'baseline', x1: M.l, x2: plotR, y1: H - M.b, y2: H - M.b })
    );
    // Issue #36: where auto fell back to RK4, a strip on the time axis.
    const spans = r.diagnostics.fallbackSpans;
    if (spans.length) {
      const strip = svg('g', { class: 'fallback-strip' });
      const title = svg('title');
      title.textContent = `Auto used RK4 on ${r.diagnostics.fallbackSteps.toLocaleString('en')} step(s) here: the matrix exponential and RK4 disagreed beyond the tolerance.`;
      strip.append(title);
      for (const [a, b] of spans) {
        const xa = x(Math.max(a, t0));
        strip.append(
          svg('rect', {
            x: xa,
            y: H - M.b,
            width: Math.max(1, x(Math.min(b, t1)) - xa),
            height: 4,
          })
        );
      }
      root.append(strip);
    }
    if (blowUp) {
      const bx = x(blowUp.t);
      const mark = svg('g', { class: 'blowup' });
      const title = svg('title');
      title.textContent = `The run blew up here (t = ${formatNumber(blowUp.t)}): a value became infinite or not a number.`;
      const label = svg('text', { x: bx - 4, y: top + 12, 'text-anchor': 'end' });
      label.textContent = 'blew up';
      mark.append(title, svg('line', { x1: bx, x2: bx, y1: top, y2: H - M.b }), label);
      root.append(mark);
    }

    // Pulses: one bar per period per series, side by side within the period.
    const bar = (p: Pulses, k: number, j: number): { x0: number; w: number } => {
      const xs = x(p.starts[k] ?? t0);
      const xe = x(p.ends[k] ?? t1);
      const slotW = (xe - xs) / pulsed.length;
      const w = Math.max(1, Math.min(slotW * 0.8, 16));
      return { x0: xs + slotW * j + (slotW - w) / 2, w };
    };
    const barsPath = (p: Pulses, j: number): string => {
      let d = '';
      const y0 = yP(0);
      for (let k = 0; k < p.amounts.length; k++) {
        const v = p.amounts[k] ?? NaN;
        if (!Number.isFinite(v)) continue;
        const { x0, w } = bar(p, k, j);
        d += `M${x0.toFixed(1)},${y0.toFixed(1)}V${yP(v).toFixed(1)}h${w.toFixed(1)}V${y0.toFixed(1)}Z`;
      }
      return d;
    };
    const ends: { y: number; label: string; slot: number }[] = [];
    pulsed.forEach((s, j) => {
      const b = basePulses(s.id);
      if (b)
        root.append(
          svg('path', {
            class: 'series-line base pulse',
            'data-series': s.id,
            d: barsPath(b, j),
            stroke: seriesColor(s.slot),
          })
        );
      const bars = svg('path', {
        class: 'series-line pulse',
        'data-series': s.id,
        d: barsPath(s.pulses!, j),
      });
      bars.style.fill = seriesColor(s.slot);
      root.append(bars);
      const last = s.pulses!.amounts[s.pulses!.amounts.length - 1] ?? NaN;
      if (Number.isFinite(last)) ends.push({ y: yP(last), label: s.label, slot: s.slot });
    });

    const budget = Math.max(50, Math.floor((plotR - M.l) * 1.5));
    const ens = this.ens?.data && typeof this.ens.data !== 'string' ? this.ens.data : null;
    for (const s of levels) {
      const b = s.converted ? undefined : this.bandFor(s.id);
      if (!ens || !b) continue;
      const idx = decimate(b.max, budget);
      const pt2 = (i: number, v: Float64Array) =>
        `${x(ens.times[i] ?? 0).toFixed(1)},${y(v[i] ?? 0).toFixed(1)}`;
      const ok = idx.filter((i) => Number.isFinite(b.min[i]) && Number.isFinite(b.max[i]));
      if (ok.length < 2) continue;
      const d = `M${ok.map((i) => pt2(i, b.max)).join('L')}L${[...ok]
        .reverse()
        .map((i) => pt2(i, b.min))
        .join('L')}Z`;
      root.append(
        svg('path', { class: 'band', 'data-series': s.id, d, fill: seriesColor(s.slot) })
      );
      root.append(
        svg('path', {
          class: 'series-line mean',
          d: `M${ok.map((i) => pt2(i, b.mean)).join('L')}`,
          stroke: seriesColor(s.slot),
        })
      );
    }
    for (const s of levels) {
      const idx = decimate(s.values, budget);
      let d = '';
      for (const i of idx) {
        const v = s.values[i] ?? NaN;
        if (!Number.isFinite(v)) continue;
        d += `${d ? 'L' : 'M'}${x(r.times[i] ?? 0).toFixed(1)},${y(v).toFixed(1)}`;
      }
      const b = base ? baseOf(s.id) : undefined;
      if (base && b) {
        let bd = '';
        for (const i of decimate(b.values, budget)) {
          const v = b.values[i] ?? NaN;
          const t = base.times[i] ?? NaN;
          if (!Number.isFinite(v) || t < t0 || t > t1) continue;
          bd += `${bd ? 'L' : 'M'}${x(t).toFixed(1)},${y(v).toFixed(1)}`;
        }
        root.append(svg('path', { class: 'series-line base', d: bd, stroke: seriesColor(s.slot) }));
      }
      root.append(svg('path', { class: 'series-line', d, stroke: seriesColor(s.slot) }));
      const last = s.values[s.values.length - 1] ?? NaN;
      if (Number.isFinite(last)) ends.push({ y: y(last), label: s.label, slot: s.slot });
    }
    // Observations: hollow markers in the series' colour; hollow vs line is the second encoding.
    for (const s of levels) {
      for (const o of obsFor(s.id)) {
        o.times.forEach((t, i) => {
          const v = o.values[i] ?? NaN;
          if (t < t0 || t > t1 || !Number.isFinite(v)) return;
          const c = svg('circle', {
            class: 'obs',
            cx: x(t),
            cy: y(v),
            r: 4,
            stroke: seriesColor(s.slot),
          });
          const title = svg('title');
          title.textContent = `${o.name}: ${formatNumber(v)} at t = ${formatNumber(t)}`;
          c.append(title);
          root.append(c);
        });
      }
    }
    if (root.querySelector('circle.obs')) {
      const key = svg('text', { class: 'obs-key', x: M.l + 8, y: M.t + 12 });
      key.textContent = '○ observed';
      root.append(key);
    }
    if (endLabels) {
      ends.sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) {
        const prev = ends[i - 1];
        const cur = ends[i];
        if (prev && cur && cur.y - prev.y < 13) cur.y = prev.y + 13;
      }
      for (const e of ends) {
        const t = svg('text', { class: 'end-label', x: W - right + 8, y: e.y + 4 });
        t.textContent = e.label.length > 14 ? `${e.label.slice(0, 13)}…` : e.label;
        root.append(t);
      }
    }
    const cursorX = x(r.times[this.sample] ?? t1);
    root.append(svg('line', { class: 'cursor', x1: cursorX, x2: cursorX, y1: top, y2: H - M.b }));

    // Hover layer: crosshair, dots and a tooltip; a click moves playback there.
    const hoverLine = svg('line', { class: 'hover', y1: top, y2: H - M.b, visibility: 'hidden' });
    const dots = svg('g');
    root.append(hoverLine, dots);
    const tip = el('div', { class: 'tip', hidden: '' });
    const hit = svg('rect', {
      x: M.l,
      y: top,
      width: Math.max(0, plotR - M.l),
      height: Math.max(0, H - M.b - top),
      fill: 'transparent',
    });
    root.append(hit);
    const nearest = (clientX: number) => {
      const bx = root.getBoundingClientRect().left;
      const t = t0 + ((clientX - bx - M.l) / (plotR - M.l)) * (t1 - t0);
      let lo2 = 0;
      let hi2 = r.times.length - 1;
      while (lo2 < hi2) {
        const mid = (lo2 + hi2) >> 1;
        if ((r.times[mid] ?? 0) < t) lo2 = mid + 1;
        else hi2 = mid;
      }
      return lo2;
    };
    hit.addEventListener('pointermove', (ev) => {
      const i = nearest(ev.clientX);
      const tx = x(r.times[i] ?? 0);
      hoverLine.setAttribute('x1', String(tx));
      hoverLine.setAttribute('x2', String(tx));
      hoverLine.setAttribute('visibility', 'visible');
      dots.replaceChildren();
      tip.replaceChildren(el('div', { class: 't', text: `t = ${formatNumber(r.times[i] ?? 0)}` }));
      for (const s of series) {
        // A pulse series reads the period the hovered time falls in.
        const k = s.pulses ? periodAt(s.pulses, r.times[i] ?? NaN) : -1;
        const v = s.pulses ? (s.pulses.amounts[k] ?? NaN) : (s.values[i] ?? NaN);
        if (Number.isFinite(v))
          dots.append(
            svg('circle', {
              class: 'dot',
              cx: tx,
              cy: s.pulses ? yP(v) : y(v),
              r: 4,
              fill: seriesColor(s.slot),
            })
          );
        const sw = el('span', { class: 'sw' });
        sw.style.background = seriesColor(s.slot);
        tip.append(
          el(
            'div',
            { class: 'r' },
            sw,
            el('span', { text: s.pulses ? `${s.label} per ${period.label}` : s.label }),
            el('b', { text: formatNumber(v) })
          )
        );
        const bp = s.pulses ? basePulses(s.id) : undefined;
        if (bp) {
          const bk = periodAt(bp, r.times[i] ?? NaN);
          tip.append(
            el(
              'div',
              { class: 'r base' },
              el('span', { class: 'sw' }),
              el('span', { text: 'baseline' }),
              el('b', { text: formatNumber(bp.amounts[bk] ?? NaN) })
            )
          );
        }
        if (s.pulses) continue;
        const band = s.converted ? undefined : this.bandFor(s.id);
        if (ens && band) {
          const j = sampleAt(ens.times, r.times[i] ?? 0);
          tip.append(
            el(
              'div',
              { class: 'r base' },
              el('span', { class: 'sw' }),
              el('span', { text: 'band' }),
              el('b', {
                text: `${formatNumber(band.min[j] ?? NaN)} – ${formatNumber(band.max[j] ?? NaN)}`,
              })
            )
          );
        }
        const b = base ? baseOf(s.id) : undefined;
        if (base && b) {
          const bv = b.values[sampleAt(base.times, r.times[i] ?? 0)] ?? NaN;
          tip.append(
            el(
              'div',
              { class: 'r base' },
              el('span', { class: 'sw' }),
              el('span', { text: 'baseline' }),
              el('b', { text: formatNumber(bv) })
            )
          );
        }
      }
      tip.hidden = false;
      const tw = tip.offsetWidth;
      tip.style.left = `${tx + 12 + tw > W ? tx - 12 - tw : tx + 12}px`;
      tip.style.top = `${M.t}px`;
    });
    hit.addEventListener('pointerleave', () => {
      hoverLine.setAttribute('visibility', 'hidden');
      dots.replaceChildren();
      tip.hidden = true;
    });
    hit.addEventListener('click', (ev) => this.seek(nearest(ev.clientX)));
    this.plot.append(root, tip);
  }

  /**
   * Emergy by Odum's algebra on the run's last sample (issue #35, ADR 0046),
   * with the sustainability indices, their definitions and the run they came
   * from (NFR-HON-001). The kernel's own quality pass is not shown: it does
   * not follow the algebra yet (K-18).
   */
  private drawEmergy(r: RunResult): void {
    const m = this.money;
    let rep: EmergyReport | null = null;
    let failure = '';
    try {
      rep = m ? emergyReport(m, r) : null;
    } catch (e) {
      failure = (e as Error).message;
    }
    const wrap = el('div', { class: 'emergy-view table-wrap' });
    this.plot.append(wrap);
    if (!rep) {
      wrap.append(
        el('p', {
          class: 'empty',
          text:
            failure ||
            'No emergy yet: give a source or constant a transformity (in its inspector) and run again.',
        })
      );
      return;
    }
    const fmt = (x: number | undefined) => (x === undefined ? '—' : formatNumber(x));
    const label = (id: string) => m?.nodes.find((n) => n.id === id)?.visual.label ?? id;
    const edge = (id: string) => {
      const e = m?.edges.find((x) => x.id === id);
      return e ? `${label(e.origin)} → ${label(e.target)}` : id;
    };
    const ix = rep.indices;
    const rows: [string, number | undefined, string][] = [
      ['R renewable', ix.R, 'sej per time unit'],
      ['N local non-renewable', ix.N, 'sej per time unit'],
      ['F purchased', ix.F, 'sej per time unit'],
      ['Y = R + N + F', ix.Y, 'sej per time unit'],
      ...(Object.keys(INDEX_DEFINITIONS) as (keyof typeof INDEX_DEFINITIONS)[]).map(
        (k) =>
          [k === 'renewableFraction' ? '%R' : k, ix[k], INDEX_DEFINITIONS[k]] as [
            string,
            number | undefined,
            string,
          ]
      ),
    ];
    const notes: string[] = [];
    if (rep.missing.length)
      notes.push(`No transformity, not counted: ${rep.missing.map(label).join(', ')}.`);
    if (rep.unclassified.length)
      notes.push(
        `Not marked R, N or F, left out of the indices: ${rep.unclassified.map(label).join(', ')}.`
      );
    for (const h of rep.hierarchy)
      notes.push(
        `${label(h.node)}: its product’s transformity is below its main input’s (energy hierarchy).`
      );
    wrap.append(
      el('h3', { text: `Sustainability indices at t = ${formatNumber(rep.t)}` }),
      el(
        'table',
        { class: 'indices' },
        el(
          'tbody',
          {},
          ...rows.map(([k, v, d]) =>
            el(
              'tr',
              { 'data-index': k },
              el('th', { text: k }),
              el('td', { text: fmt(v) }),
              el('td', { class: 'def', text: d })
            )
          )
        )
      ),
      ...notes.map((t) => el('p', { class: 'hint', text: t })),
      el('h3', { text: 'Emergy per flow' }),
      el(
        'table',
        { class: 'emergy-flows' },
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            el('th', { text: 'Flow' }),
            el('th', { text: 'J' }),
            el('th', { text: 'Emergy' }),
            el('th', { text: 'Transformity' })
          )
        ),
        el(
          'tbody',
          {},
          ...rep.flows.map((f) =>
            el(
              'tr',
              { 'data-flow': f.id },
              el('td', { text: edge(f.id), title: f.id }),
              el('td', { text: fmt(f.J) }),
              el('td', { text: fmt(f.emergy) }),
              el('td', { text: fmt(f.transformity) })
            )
          )
        )
      ),
      el('h3', { text: 'Transformity of each unit' }),
      el(
        'table',
        { class: 'emergy-nodes' },
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            el('th', { text: 'Unit' }),
            el('th', { text: 'Emergy in' }),
            el('th', { text: 'Transformity' })
          )
        ),
        el(
          'tbody',
          {},
          ...rep.nodes.map((n) =>
            el(
              'tr',
              { 'data-node': n.id },
              el('td', { text: n.label }),
              el('td', { text: fmt(n.emergy) }),
              el('td', { text: fmt(n.transformity) })
            )
          )
        )
      ),
      el('p', {
        class: 'hint provenance',
        text: `By Odum’s emergy algebra (ADR 0046) on this run’s flows at its last sample, read as steady; indices after ${INDEX_CITATION}. Run: kernel ${r.manifest.kernelVersion}, model ${r.manifest.modelHash.slice(0, 12)}, ${r.manifest.method}, dt ${r.manifest.dt}.`,
      })
    );
  }

  /** Elasticity of each charted series to each rate (FR-SEN-001). */
  private drawSensitivity(r: RunResult, series: ReturnType<ResultsPanel['visible']>): void {
    const targets = series.map((s) => s.id);
    const key = targets.join('|');
    const have = this.sens?.result === r && this.sens.key === key ? this.sens.data : null;
    if (targets.length === 0) {
      this.plot.append(
        el('div', { class: 'empty', text: 'Chart at least one series to see its sensitivity.' })
      );
      return;
    }
    if (!have) {
      this.plot.append(
        el('div', {
          class: 'empty',
          role: 'status',
          text: 'Measuring sensitivity: two kernel runs per rate…',
        })
      );
      if (this.sensPending !== key) {
        this.sensPending = key;
        this.dispatchEvent(
          new CustomEvent<string[]>('sensitivity-request', { detail: targets, bubbles: true })
        );
      }
      return;
    }
    if (typeof have !== 'string' && have.length === 0) {
      this.plot.append(el('div', { class: 'empty', text: 'No flow has a positive rate to vary.' }));
      return;
    }
    if (typeof have === 'string') {
      this.plot.append(el('div', { class: 'empty', role: 'alert', text: have }));
      return;
    }
    const edges = [...new Set(have.map((e) => e.edgeId))];
    const cell = (edge: string, t: string) => have.find((e) => e.edgeId === edge && e.target === t);
    const strongest = (edge: string) =>
      Math.max(...targets.map((t) => Math.abs(cell(edge, t)?.mean ?? 0)));
    edges.sort((a, b) => strongest(b) - strongest(a));
    const f = (v: number | undefined) =>
      v === undefined || !Number.isFinite(v) ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(2)}`;
    const head = el(
      'tr',
      {},
      el('th', { text: 'Rate' }),
      ...series.map((s) => el('th', { text: s.label, title: s.id }))
    );
    const rows = edges.map((edge) =>
      el(
        'tr',
        { 'data-rate': edge },
        el('td', { text: edge }),
        ...targets.map((t) => {
          const c = cell(edge, t);
          return el('td', { class: 'num', text: f(c?.mean), title: `final value: ${f(c?.final)}` });
        })
      )
    );
    const note = el('p', {
      class: 'fit-note',
      text: 'Elasticity of each series’ mean over the run to each rate k: +0.50 means a 1 % rise in k raises the mean by about 0.5 %. Central differences at k × (1 ± 1 %), on real kernel runs; local to the current rates. Hover a value for the elasticity of the final value. Rates are sorted by their strongest effect.',
    });
    this.plot.append(
      el(
        'div',
        { class: 'table-wrap' },
        el('table', { class: 'fit sens' }, el('thead', {}, head), el('tbody', {}, ...rows)),
        note
      )
    );
  }

  /** Fit of each compared observation series to this run (FR-FIT-001). */
  private drawFit(r: RunResult): void {
    const all = new Map(seriesOf(r).map((x) => [x.id, x]));
    const compared = this.obs.filter((o) => o.target && all.has(o.target));
    if (compared.length === 0) {
      this.plot.append(
        el('div', {
          class: 'empty',
          text: this.obs.length
            ? 'No observation series is compared with a series of this run. Pick a target under Observations, then run.'
            : 'No observations yet. Import a CSV under Observations (select nothing on the canvas to see it).',
        })
      );
      return;
    }
    const f = (v: number) => (Number.isFinite(v) ? formatNumber(v) : '—');
    const head = el(
      'tr',
      {},
      ...['Observed', 'Compared with', 'n', 'RMSE', 'MAE', 'Bias', 'NSE', 'KGE', 'r²'].map((h) =>
        el('th', { text: h })
      )
    );
    const rows = compared.map((o) => {
      const sim = all.get(o.target ?? '');
      const st = fitSeries(r.times, sim?.values ?? [], o.times, o.values);
      return el(
        'tr',
        { 'data-obs': o.id },
        el('td', { text: o.name, title: o.source ?? '' }),
        el('td', { text: sim?.label ?? '' }),
        el('td', {
          text: st.excluded ? `${st.n} (+${st.excluded} outside the run)` : String(st.n),
        }),
        ...[st.rmse, st.mae, st.bias, st.nse, st.kge, st.r2].map((v) =>
          el('td', { class: 'num', text: f(v) })
        )
      );
    });
    const note = el('p', {
      class: 'fit-note',
      text: 'The run is interpolated at each observation time. RMSE, MAE and bias (sim − obs) are in the series’ units. NSE: Nash–Sutcliffe efficiency, 1 is perfect, 0 is no better than the observed mean. KGE: Kling–Gupta efficiency (Gupta et al. 2009). r²: squared Pearson correlation. These describe fit; none is a significance test, so no p-value is given.',
    });
    const calibrate = el(
      'button',
      { type: 'button', class: 'calibrate' },
      icon('target'),
      'Calibrate rates…'
    );
    calibrate.onclick = () =>
      this.dispatchEvent(new CustomEvent('calibrate-request', { bubbles: true }));
    const acceptance = el(
      'button',
      { type: 'button', class: 'acceptance' },
      icon('check'),
      'Acceptance…'
    );
    acceptance.onclick = () =>
      this.dispatchEvent(new CustomEvent('acceptance-request', { bubbles: true }));
    this.plot.append(el('div', { class: 'fit-actions' }, calibrate, acceptance));
    this.plot.append(
      el(
        'div',
        { class: 'table-wrap' },
        el('table', { class: 'fit' }, el('thead', {}, head), el('tbody', {}, ...rows)),
        note
      )
    );
  }

  private drawTable(r: RunResult, series: ReturnType<ResultsPanel['visible']>): void {
    const cols = series.length
      ? series
      : seriesOf(r).map((n) => ({ id: n.id, label: n.label, slot: 0, values: n.values }));
    const step = Math.max(1, Math.ceil(r.times.length / 200));
    const head = el(
      'tr',
      {},
      el('th', { text: 't' }),
      ...cols.map((c) => el('th', { text: c.label, title: c.id }))
    );
    const rows: HTMLTableRowElement[] = [];
    for (let i = 0; i < r.times.length; i += step) {
      rows.push(
        el(
          'tr',
          {},
          el('td', { text: formatNumber(r.times[i] ?? NaN) }),
          ...cols.map((c) => el('td', { text: formatNumber(c.values[i] ?? NaN) }))
        )
      );
    }
    const caption =
      step > 1
        ? el('caption', {
            class: 'visually-hidden',
            text: `Every ${step}th sample; download CSV for all.`,
          })
        : null;
    this.plot.append(
      el(
        'div',
        { class: 'table-wrap' },
        el('table', {}, caption, el('thead', {}, head), el('tbody', {}, ...rows))
      )
    );
  }

  private renderScrub(): void {
    const r = this.result;
    const n = r ? r.times.length - 1 : 0;
    this.range.max = String(n);
    this.range.value = String(this.sample);
    this.range.disabled = !r;
    this.playBtn.disabled = !r;
    this.timeEl.textContent = r ? `t = ${formatNumber(r.times[this.sample] ?? 0)}` : '';
  }

  private seek(i: number): void {
    const r = this.result;
    if (!r) return;
    this.sample = Math.max(0, Math.min(r.times.length - 1, i));
    this.renderScrub();
    this.drawPlot();
    this.emitPlayback();
  }

  private togglePlay(): void {
    const r = this.result;
    if (!r) return;
    if (this.playing) {
      cancelAnimationFrame(this.playing);
      this.playing = 0;
      this.playBtn.replaceChildren(icon('play'));
      return;
    }
    if (this.sample >= r.times.length - 1) this.sample = 0;
    const durationMs = 6000;
    const start = performance.now() - (this.sample / Math.max(1, r.times.length - 1)) * durationMs;
    this.playBtn.replaceChildren(icon('x'));
    this.playBtn.setAttribute('aria-label', 'Stop playback');
    const frame = (now: number) => {
      const f = Math.min(1, (now - start) / durationMs);
      this.seek(Math.round(f * (r.times.length - 1)));
      if (f < 1 && this.playing) this.playing = requestAnimationFrame(frame);
      else {
        this.playing = 0;
        this.playBtn.replaceChildren(icon('play'));
        this.playBtn.setAttribute('aria-label', 'Play the run');
      }
    };
    this.playing = requestAnimationFrame(frame);
  }

  private emitPlayback(): void {
    const r = this.result;
    let detail: Playback | null = null;
    if (r) {
      const i = this.sample;
      const values = new Map(r.nodes.map((n) => [n.id, n.values[i] ?? NaN]));
      const flows = new Map(r.flows.map((f) => [f.id, f.values[i] ?? NaN]));
      const peaks = new Map([...this.peaks].map(([id, v]) => [id, v[i] ?? NaN]));
      const refused = new Map((r.refused ?? []).map((x) => [x.id, x.values[i] ?? NaN]));
      detail = { t: r.times[i] ?? NaN, values, flows, maxFlow: this.maxFlow, peaks, refused };
    }
    this.dispatchEvent(new CustomEvent<Playback | null>('playback', { detail, bubbles: true }));
  }
}

define('results-panel', ResultsPanel);
