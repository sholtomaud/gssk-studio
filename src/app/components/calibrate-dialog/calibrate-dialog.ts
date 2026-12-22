/**
 * <calibrate-dialog>: fit a model to the observations (FR-CAL-001). The user
 * picks rates and, since issue #32, starting levels, held inputs, capacities,
 * thresholds and forcing parameters, each with optional bounds, and may hold
 * out the observations from a time on to validate against. The sim worker
 * runs Levenberg–Marquardt on the kernel (ADR 0008), and the result is shown
 * before anything changes: Apply makes it one undoable edit, marked as a
 * calibration; Discard leaves the model as it was.
 *
 * Compare shapes (issue #32, ADR 0027) fits each candidate waveform to an
 * input (a source or constant) and ranks them by AIC and BIC; Use puts the
 * chosen one on the input, marked as a calibration.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import type { CalibrationOptions, CalibrationResult } from '../../../fit/calibrate.ts';
import type { IdentifiabilityReport } from '../../../fit/identifiability.ts';
import type { ForecastResult } from '../../../fit/forecast.ts';
import { forecastChart } from '../../../viz/forecast-chart.ts';
import { tickLabel } from '../../../viz/scale.ts';
import {
  candidateParams,
  getParam,
  type FitParam,
  type FitParamSpec,
} from '../../../fit/parameters.ts';
import type { MultiStartResult } from '../../../fit/multistart.ts';
import { SHAPE_LABELS, withShape, type ShapeComparison } from '../../../fit/shapes.ts';
import { describeForcing } from '../../../model/forcing.ts';
import type { StudioModel } from '../../../model/types.ts';
import { unitIssues } from '../../../model/unit-checks.ts';
import { simWorker } from '../../sim-client.ts';
import { bayesSection } from '../../bayes-view.ts';
import { el, formatNumber, icon, iconButton, svg } from '../../ui.ts';
import style from './calibrate-dialog.css?raw';

/** As `MAX_STARTS` in fit/multistart.ts, which loads on first use and checks it. */
const MAX_STARTS = 32;

const STOP: Record<string, string> = {
  converged: 'Converged: further steps no longer lower the misfit.',
  'max-iterations': 'Stopped at the iteration limit; more iterations may improve the fit.',
  'no-progress':
    'Stopped: no step lowered the misfit. The rates may already be at a (local) optimum.',
};

export class CalibrateDialog extends BaseComponent {
  private dialog!: HTMLDialogElement;
  private body!: HTMLElement;
  private model: StudioModel | null = null;
  private token = 0;
  private cancelled = false;
  /** Cancels a multi-start calibration on the pool. */
  private cancelPool: (() => void) | null = null;
  /** Called with the calibrated model when the user applies it. */
  onApply: ((model: StudioModel, onlyRates: boolean, result?: CalibrationResult) => void) | null =
    null;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.dialog) return;
    this.body = el('div', { class: 'wrap' });
    this.dialog = el('dialog', { 'aria-label': 'Calibrate rates and values' }, this.body);
    this.dialog.addEventListener('close', () => void this.stop());
    this.append(this.dialog);
  }

  open(model: StudioModel): void {
    this.model = model;
    const blockers = unitIssues(model).filter((i) => i.severity === 'error');
    if (blockers.length) this.refuse(blockers.map((i) => i.message));
    else this.choose();
    this.dialog.showModal();
  }

  /**
   * Issue #62: a model whose units don't add up is not calibrated. A fit can
   * hide a unit error by pushing a rate to an absurd value, so say what is
   * wrong instead of offering rates.
   */
  private refuse(problems: string[]): void {
    this.body.replaceChildren(
      this.header('Fix the units first'),
      el('p', {
        class: 'lede',
        text: 'This model has unit errors, so it cannot be calibrated: a fit could hide them behind an absurd rate. A plain run still works.',
      }),
      el(
        'ul',
        { class: 'blockers', 'aria-label': 'Unit errors' },
        ...problems.map((p) => el('li', { text: p }))
      )
    );
  }

  private header(title: string): HTMLElement {
    const close = iconButton('x', 'Close');
    close.onclick = () => this.dialog.close();
    return el('header', {}, el('h2', { text: title }), close);
  }

  private async stop(): Promise<void> {
    this.cancelled = true;
    this.cancelPool?.();
    this.cancelPool = null;
    if (this.token) await simWorker().calibrateCancel(this.token);
    this.token = 0;
  }

  /** Step 1: what to tune, its bounds, and a hold-out period. */
  private choose(): void {
    const m = this.model;
    if (!m) return;
    const targets = new Set(
      (m._observations ?? []).flatMap((o) => (o.target ? [o.target.replace(/^flow:/, '')] : []))
    );
    const GROUPS: [FitParam['group'], string][] = [
      ['rates', 'Rates'],
      ['levels', 'Starting levels and capacities'],
      ['inputs', 'Held inputs'],
      ['forcing', 'Forcing parameters'],
      ['thresholds', 'Thresholds'],
    ];
    const candidates = candidateParams(m);
    const row = (p: FitParam) => {
      const edge = p.group === 'rates' ? /^edge:(.+):params\.k$/.exec(p.key)?.[1] : undefined;
      const e = edge === undefined ? undefined : m.edges.find((x) => x.id === edge);
      // Rates keep their old name and value, so a rate-only fit reads as it always did.
      const box = el('input', {
        type: 'checkbox',
        name: e ? 'rate' : 'param',
        value: e ? e.id : p.key,
      });
      // Pre-select rates on flows into or out of an observed symbol.
      box.checked = !!e && (targets.has(e.origin) || targets.has(e.target) || targets.has(e.id));
      const bound = (which: 'lo' | 'hi') => {
        const input = el('input', {
          type: 'number',
          step: 'any',
          name: `${which}:${p.key}`,
          placeholder: which === 'lo' ? 'min' : 'max',
          'aria-label': `${which === 'lo' ? 'Lowest' : 'Highest'} ${p.label}`,
        });
        const v = p[which];
        if (v !== undefined) input.value = String(v);
        return input;
      };
      const value = getParam(m, p.key);
      return el(
        'div',
        { class: 'param', 'data-key': p.key },
        el(
          'label',
          {},
          box,
          el('span', {
            text: e
              ? `${e.id} (${e.origin} → ${e.target})`
              : p.label.replace(/^./, (c) => c.toUpperCase()),
          })
        ),
        el('span', {
          class: 'k',
          text: e
            ? `k = ${formatNumber(e.params.k)}`
            : value === undefined
              ? ''
              : formatNumber(value),
        }),
        el('span', { class: 'bounds' }, bound('lo'), bound('hi'))
      );
    };
    const sections = GROUPS.flatMap(([g, title]) => {
      const ps = candidates.filter((c) => c.group === g);
      return ps.length
        ? [el('fieldset', { class: 'group' }, el('legend', { text: title }), ...ps.map(row))]
        : [];
    });
    const iters = el('input', {
      type: 'number',
      min: '1',
      max: '500',
      value: '40',
      name: 'iterations',
    });
    const holdout = el('input', {
      type: 'number',
      step: 'any',
      name: 'holdout',
      placeholder: 'none',
      'aria-label': 'Hold out observations from time',
    });
    const starts = el('input', {
      type: 'number',
      min: '1',
      max: String(MAX_STARTS),
      value: '1',
      name: 'starts',
      'aria-label': 'Starting points',
    });
    const seed = el('input', {
      type: 'text',
      inputmode: 'numeric',
      pattern: '\\d{1,20}',
      value: '1',
      name: 'seed',
      size: '8',
      'aria-label': 'Seed for the starting points',
    });
    const start = el('button', { type: 'button', class: 'primary' }, icon('play'), 'Calibrate');
    const compared = (m._observations ?? []).filter((o) => o.target).length;
    const readSpecs = (): FitParamSpec[] => {
      const num = (name: string) => {
        const v = this.body.querySelector<HTMLInputElement>(
          `input[name="${CSS.escape(name)}"]`
        )?.value;
        return v === undefined || v.trim() === '' || !Number.isFinite(Number(v))
          ? undefined
          : Number(v);
      };
      return [
        ...this.body.querySelectorAll<HTMLInputElement>(
          'input[name="rate"]:checked, input[name="param"]:checked'
        ),
      ].map((b) => {
        const key = b.closest<HTMLElement>('.param')!.dataset.key!;
        const lo = num(`lo:${key}`);
        const hi = num(`hi:${key}`);
        if (b.name === 'rate' && lo === undefined && hi === undefined) return b.value;
        return { key, ...(lo !== undefined ? { lo } : {}), ...(hi !== undefined ? { hi } : {}) };
      });
    };
    const screenOut = el('div', { class: 'identifiability', 'aria-live': 'polite' });
    const check = el('button', { type: 'button', name: 'screen', text: 'Check identifiability' });
    check.onclick = async () => {
      const specs = readSpecs();
      if (!specs.length) return;
      const h = this.numberIn('holdout');
      screenOut.replaceChildren(
        el('p', { class: 'note', text: 'Checking: one kernel run per chosen value…' })
      );
      try {
        const r = await simWorker().calibrateScreen(
          m,
          specs,
          h === undefined ? {} : { holdoutFrom: h }
        );
        screenOut.replaceChildren(...this.identifiability(r));
      } catch (err) {
        screenOut.replaceChildren(
          el('p', { class: 'flag', text: err instanceof Error ? err.message : String(err) })
        );
      }
    };
    start.onclick = () => {
      const specs = readSpecs();
      const h = this.numberIn('holdout');
      const n = Math.max(1, Math.min(MAX_STARTS, Math.round(Number(starts.value) || 1)));
      const options = h === undefined ? {} : { holdoutFrom: h };
      const maxIterations = Math.max(1, Math.min(500, Number(iters.value) || 40));
      if (n > 1)
        void this.calibrateMany(specs, maxIterations, {
          ...options,
          starts: n,
          seed: seed.value.trim() || '1',
        });
      else void this.calibrate(specs, maxIterations, options);
    };
    this.body.replaceChildren(
      this.header('Calibrate'),
      el('p', {
        class: 'lede',
        text: `Adjusts the chosen values to minimise the misfit to ${compared} compared observation series. Each step is a set of real runs on the GSSK kernel.`,
      }),
      sections.length
        ? el(
            'div',
            { class: 'rates', role: 'group', 'aria-label': 'Values to calibrate' },
            ...sections
          )
        : el('p', { class: 'note', text: 'Nothing in this model can be calibrated.' }),
      el(
        'div',
        { class: 'row' },
        el('label', { class: 'field' }, 'Max iterations', iters),
        el('label', { class: 'field' }, 'Hold out from t =', holdout),
        el('label', { class: 'field' }, 'Starts', starts),
        el('label', { class: 'field' }, 'Seed', seed),
        el('span', { class: 'spacer' }),
        check,
        start
      ),
      screenOut,
      el('p', {
        class: 'note',
        text: 'Fewer values calibrate faster and more reliably. Rates, periods and capacities stay positive (fitted on a log scale); min and max clamp any value. A hold-out time leaves the observations from then on out of the fit and checks the result against them. More than one start fits again from seeded starting points (up to 4× away), in parallel, keeps the best and says whether they agree. Nothing changes until you apply the result.',
      }),
      ...this.shapeChooser(m, () => this.numberIn('holdout'))
    );
  }

  private numberIn(name: string): number | undefined {
    const v = this.body.querySelector<HTMLInputElement>(`input[name="${CSS.escape(name)}"]`)?.value;
    return v === undefined || v.trim() === '' || !Number.isFinite(Number(v))
      ? undefined
      : Number(v);
  }

  /** Issue #32: which waveform suits an input, chosen by the data. */
  private shapeChooser(m: StudioModel, holdout: () => number | undefined): HTMLElement[] {
    const inputs = m.nodes.filter((n) => n.type === 'source' || n.type === 'constant');
    if (inputs.length === 0) return [];
    const observed = new Set((m._observations ?? []).map((o) => o.target));
    const pick = el(
      'select',
      { name: 'shape-node', 'aria-label': 'Input to choose a shape for' },
      ...inputs.map((n) => el('option', { value: n.id, text: n.visual.label ?? n.id }))
    );
    // Start on an input that is observed itself, if there is one.
    pick.value = (inputs.find((n) => observed.has(n.id)) ?? inputs[0])!.id;
    const go = el('button', { type: 'button', name: 'compare-shapes' }, 'Compare shapes');
    go.onclick = () => {
      const h = holdout();
      void this.compareShapes(pick.value, h === undefined ? {} : { holdoutFrom: h });
    };
    return [
      el(
        'fieldset',
        { class: 'group shape-chooser' },
        el('legend', { text: 'Input shape' }),
        el(
          'div',
          { class: 'row' },
          el('label', { class: 'field' }, 'Input', pick),
          el('span', { class: 'spacer' }),
          go
        ),
        el('p', {
          class: 'note',
          text: 'Fits a step, a sine, a square wave, a sawtooth and a table of free points to the observations, each on real kernel runs, and ranks them by AIC and BIC: a better fit counts only if it is worth its extra parameters.',
        })
      ),
    ];
  }

  private async compareShapes(nodeId: string, options: { holdoutFrom?: number }): Promise<void> {
    const m = this.model;
    if (!m) return;
    const bar = el('progress', { value: '0', 'aria-label': 'Shape comparison progress' });
    const status = el('p', { class: 'lede', role: 'status', text: 'Starting…' });
    const cancel = el('button', { type: 'button' }, icon('x'), 'Cancel');
    cancel.onclick = () => {
      this.cancelled = true;
    };
    this.body.replaceChildren(
      this.header('Comparing shapes…'),
      bar,
      status,
      el('div', { class: 'row' }, el('span', { class: 'spacer' }), cancel)
    );
    const w = simWorker();
    this.cancelled = false;
    let token = 0;
    try {
      token = await w.shapesBegin(m, nodeId, options);
      for (;;) {
        if (this.cancelled) {
          await w.shapesCancel(token);
          this.choose();
          return;
        }
        const p = await w.shapesAdvance(token, 150);
        bar.max = p.total;
        bar.value = p.done;
        status.textContent = `${p.done} of ${p.total} trial fits`;
        if (p.finished) break;
      }
      this.showShapes(await w.shapesFinish(token));
    } catch (err) {
      if (token) await w.shapesCancel(token);
      this.failed('Shape comparison failed', err);
    }
  }

  private failed(title: string, err: unknown): void {
    this.body.replaceChildren(
      this.header(title),
      el('p', {
        class: 'lede',
        role: 'alert',
        text: err instanceof Error ? err.message : String(err),
      }),
      el(
        'div',
        { class: 'row' },
        el('span', { class: 'spacer' }),
        Object.assign(el('button', { type: 'button', text: 'Back' }), {
          onclick: () => this.choose(),
        })
      )
    );
  }

  /** The shapes ranked by AIC, each with Use. */
  private showShapes(r: ShapeComparison): void {
    const m = this.model;
    if (!m) return;
    const name = m.nodes.find((n) => n.id === r.nodeId)?.visual.label ?? r.nodeId;
    const use = (shape: string) => {
      const f = r.shapes.find((x) => x.shape === shape);
      if (!f) return;
      this.onApply?.(withShape(m, r.nodeId, f.forcing), false);
      this.dialog.close();
    };
    const rows = r.shapes.map((f) => {
      const b = el('button', { type: 'button', name: 'use-shape', value: f.shape, text: 'Use' });
      b.onclick = () => use(f.shape);
      return el(
        'tr',
        { 'data-shape': f.shape, ...(f.shape === r.preferredByAic ? { class: 'best' } : {}) },
        el('td', { text: SHAPE_LABELS[f.shape] }),
        el('td', { text: String(f.p) }),
        el('td', { text: formatNumber(f.sse) }),
        el('td', { text: formatNumber(f.deltaAic) }),
        el('td', { text: formatNumber(f.deltaBic) }),
        el('td', { text: `${Math.round(f.weight * 100)}%` }),
        el('td', { class: 'form', text: describeForcing(f.forcing) }),
        el('td', {}, b)
      );
    });
    const th = (...h: string[]) => el('tr', {}, ...h.map((t) => el('th', { text: t })));
    const agree = r.preferredByAic === r.preferredByBic;
    const back = el('button', { type: 'button', text: 'Back' });
    back.onclick = () => this.choose();
    this.body.replaceChildren(
      this.header(`Shape of ${name}`),
      el('p', {
        class: 'lede',
        role: 'status',
        text: agree
          ? `The data favour a ${SHAPE_LABELS[r.preferredByAic].toLowerCase()} by both AIC and BIC. ${r.runs} kernel runs.`
          : `AIC favours a ${SHAPE_LABELS[r.preferredByAic].toLowerCase()}, BIC (which charges more for parameters) a ${SHAPE_LABELS[r.preferredByBic].toLowerCase()}. ${r.runs} kernel runs.`,
      }),
      el(
        'table',
        { class: 'shapes-result' },
        el('thead', {}, th('Shape', 'Params', 'Misfit', 'ΔAIC', 'ΔBIC', 'Weight', 'Best fit', '')),
        el('tbody', {}, ...rows)
      ),
      el('p', {
        class: 'note',
        text: 'Misfit is the scaled sum of squares (each series divided by its spread). ΔAIC under 2 is no real difference; over 10 is decisive. Weight is the Akaike weight, the relative support among these shapes. Timing (onset, period, phase, duty) is searched on a grid, then refined, and counts as fitted. Use puts that shape on the input, marked as a calibration, as one undoable edit.',
      }),
      el('div', { class: 'row' }, el('span', { class: 'spacer' }), back)
    );
  }

  /** Step 2: run it, with progress and Cancel. */
  private async calibrate(
    specs: FitParamSpec[],
    maxIterations: number,
    options: CalibrationOptions
  ): Promise<void> {
    const m = this.model;
    if (!m) return;
    const bar = el('progress', {
      max: String(maxIterations),
      value: '0',
      'aria-label': 'Calibration progress',
    });
    const status = el('p', { class: 'lede', role: 'status', text: 'Starting…' });
    const cancel = el('button', { type: 'button' }, icon('x'), 'Cancel');
    cancel.onclick = () => {
      this.cancelled = true;
    };
    this.body.replaceChildren(
      this.header('Calibrating…'),
      bar,
      status,
      el('div', { class: 'row' }, el('span', { class: 'spacer' }), cancel)
    );
    const w = simWorker();
    this.cancelled = false;
    try {
      this.token = await w.calibrateBegin(m, specs, maxIterations, options);
      for (;;) {
        if (this.cancelled) {
          await this.stop();
          this.choose();
          return;
        }
        const p = await w.calibrateAdvance(this.token, 150);
        bar.value = p.iteration;
        status.textContent = `Iteration ${p.iteration} of up to ${p.maxIterations} · misfit ${formatNumber(p.sse)}`;
        if (p.done) break;
      }
      const result = await w.calibrateFinish(this.token);
      this.token = 0;
      this.show(result);
    } catch (err) {
      this.token = 0;
      this.failed('Calibration failed', err);
    }
  }

  /** Step 2, several starts in parallel on the worker pool (#59). */
  private async calibrateMany(
    specs: FitParamSpec[],
    maxIterations: number,
    options: CalibrationOptions & { starts: number; seed: string }
  ): Promise<void> {
    const m = this.model;
    if (!m) return;
    const [{ simPool }, { multiStartCalibrate }] = await Promise.all([
      import('../../sim-pool.ts'),
      import('../../../fit/multistart.ts'),
    ]);
    const pool = simPool();
    const status = el('p', {
      class: 'lede',
      role: 'status',
      text: `Calibrating from ${options.starts} starting points on ${Math.min(pool.size, options.starts)} workers…`,
    });
    const cancel = el('button', { type: 'button' }, icon('x'), 'Cancel');
    let cancelled = false;
    cancel.onclick = () => {
      cancelled = true;
      pool.cancel('Calibration cancelled.');
    };
    this.cancelPool = () => pool.cancel('Calibration cancelled.');
    this.body.replaceChildren(
      this.header('Calibrating…'),
      el('progress', { 'aria-label': 'Calibration progress' }),
      status,
      el('div', { class: 'row' }, el('span', { class: 'spacer' }), cancel)
    );
    try {
      const r = await multiStartCalibrate(pool, m, specs, maxIterations, options);
      this.cancelPool = null;
      this.show(r.best, r);
    } catch (err) {
      this.cancelPool = null;
      if (cancelled) this.choose();
      else this.failed('Calibration failed', err);
    }
  }

  /** What the starts found, and whether they agree (#59). */
  private starts(ms: MultiStartResult): HTMLElement {
    const n = ms.starts.length;
    const failed = ms.starts.filter((s) => s.stop === 'failed').length;
    const agree =
      ms.agreeing === n - failed
        ? `All ${ms.agreeing} starts that ran reached the same misfit; their values differ by at most ${formatNumber(ms.spread * 100)} %.`
        : `Only ${ms.agreeing} of ${n - failed} starts reached the best misfit: the fit has other local optima, so check the result.`;
    return el('p', {
      class: 'starts',
      'data-starts': String(n),
      text: `${n} starting points (seed ${ms.seed}); the best was start ${ms.bestIndex + 1}. ${agree}${failed ? ` ${failed} failed (the kernel could not run from them).` : ''}`,
    });
  }

  /**
   * What the data can and cannot pin down (#63): the flags, plain advice, and
   * after a fit a Profile button for each flagged value.
   */
  private identifiability(r: IdentifiabilityReport, fit?: CalibrationResult): HTMLElement[] {
    const heading = el('h3', {
      text:
        r.stage === 'before'
          ? 'What the data can pin down (at the starting values)'
          : 'What the data pinned down',
    });
    if (!r.flags.length)
      return [
        heading,
        el('p', {
          class: 'note',
          'data-identifiable': '',
          text: `Every chosen value is informed by the observations, and none can be traded for another (condition number ${formatNumber(r.condition)}).`,
        }),
      ];
    const items = r.flags.map((f, i) => {
      const li = el(
        'li',
        { 'data-flag': f.kind, 'data-keys': f.keys.join(' ') },
        el('span', {
          text: r.advice[i] ?? f.message,
        })
      );
      if (fit) {
        const m = fit.model;
        const specs = (fit.params ?? []).map((p) => p.key);
        for (const key of f.keys) {
          const label = fit.params?.find((p) => p.key === key)?.label ?? key;
          const b = el('button', {
            type: 'button',
            name: 'profile',
            value: key,
            text: `Profile ${label}`,
          });
          const out = el('span', { class: 'profile', 'aria-live': 'polite' });
          b.onclick = async () => {
            b.disabled = true;
            out.textContent = ' Profiling: a refit of the others at each of 9 values…';
            try {
              const p = await simWorker().profile(
                m,
                specs,
                key,
                fit.holdoutFrom === undefined ? {} : { holdoutFrom: fit.holdoutFrom }
              );
              out.textContent = p.flat
                ? ` Flat: from ${formatNumber(p.points[0]!.value)} to ${formatNumber(p.points[p.points.length - 1]!.value)} the misfit barely changes, so the data do not bound ${label}.`
                : ` 95 % profile interval ${p.interval[0] === null ? 'unbounded' : formatNumber(p.interval[0])} – ${p.interval[1] === null ? 'unbounded' : formatNumber(p.interval[1])}${p.bounded.lo && p.bounded.hi ? '' : ': only one side is bounded'} (${p.runs} kernel runs).`;
              out.dataset.profile = p.flat
                ? 'flat'
                : p.bounded.lo && p.bounded.hi
                  ? 'bounded'
                  : 'one-sided';
            } catch (err) {
              out.textContent = ` ${err instanceof Error ? err.message : String(err)}`;
            } finally {
              b.disabled = false;
            }
          };
          li.append(' ', b, out);
        }
      }
      return li;
    });
    return [heading, el('ul', { class: 'flags', 'aria-label': 'Identifiability flags' }, ...items)];
  }

  /** Forecast past the data with bands (#64), from this result before it is applied. */
  private forecastSection(r: CalibrationResult): HTMLElement[] {
    const m = r.model;
    const horizon = el('input', {
      type: 'number',
      step: 'any',
      name: 'horizon',
      value: String(m.config.t_end),
      'aria-label': 'Forecast to time',
    });
    const samples = el('input', {
      type: 'number',
      min: '20',
      max: '1000',
      value: '200',
      name: 'forecast-samples',
      'aria-label': 'Forecast samples',
    });
    const seed = el('input', {
      type: 'text',
      inputmode: 'numeric',
      value: '1',
      size: '8',
      name: 'forecast-seed',
      'aria-label': 'Forecast seed',
    });
    const out = el('div', { class: 'forecast', 'aria-live': 'polite' });
    const go = el('button', { type: 'button', name: 'forecast', text: 'Forecast' });
    go.onclick = async () => {
      go.disabled = true;
      out.replaceChildren(
        el('p', { class: 'note', text: 'Forecasting: one kernel run per parameter set…' })
      );
      try {
        const f = await simWorker().forecast(r, {
          horizon: Number(horizon.value) || m.config.t_end,
          samples: Math.round(Number(samples.value) || 200),
          seed: seed.value.trim() || '1',
        });
        out.replaceChildren(...this.forecastView(f));
      } catch (err) {
        out.replaceChildren(
          el('p', { class: 'flag', text: err instanceof Error ? err.message : String(err) })
        );
      } finally {
        go.disabled = false;
      }
    };
    return [
      el('h3', { text: 'Forecast' }),
      el(
        'div',
        { class: 'row' },
        el('label', { class: 'field' }, 'To t =', horizon),
        el('label', { class: 'field' }, 'Samples', samples),
        el('label', { class: 'field' }, 'Seed', seed),
        el('span', { class: 'spacer' }),
        go
      ),
      out,
    ];
  }

  /** A chart per series: 90 % and 50 % prediction bands, the median, the data and the cut-off. */
  private forecastView(f: ForecastResult): HTMLElement[] {
    const charts = f.series.map((s, i) => {
      const g = forecastChart({
        times: f.times,
        lo90: s.prediction.p05,
        hi90: s.prediction.p95,
        lo50: s.prediction.p25,
        hi50: s.prediction.p75,
        median: s.prediction.median,
        observed: s.observed,
        dataEnd: f.dataEnd,
      });
      const colour = `var(--series-${(i % 8) + 1})`;
      const root = svg('svg', {
        class: 'forecast-chart',
        viewBox: `0 0 ${g.width} ${g.height}`,
        role: 'img',
        'aria-label': `Forecast of ${s.name} to t = ${tickLabel(f.horizon)}`,
      });
      for (const t of g.yTicks) {
        root.append(
          svg('line', { class: 'grid', x1: g.x.range[0], x2: g.x.range[1], y1: g.y(t), y2: g.y(t) })
        );
        const label = svg('text', {
          class: 'tick',
          x: g.x.range[0] - 6,
          y: g.y(t) + 4,
          'text-anchor': 'end',
        });
        label.textContent = tickLabel(t);
        root.append(label);
      }
      for (const t of g.xTicks) {
        const label = svg('text', {
          class: 'tick',
          x: g.x(t),
          y: g.height - 6,
          'text-anchor': 'middle',
        });
        label.textContent = tickLabel(t);
        root.append(label);
      }
      root.append(
        svg('path', { class: 'band band90', d: g.band90, fill: colour }),
        svg('path', { class: 'band band50', d: g.band50, fill: colour }),
        svg('path', { class: 'median', d: g.median, stroke: colour }),
        svg('line', {
          class: 'cutoff',
          'data-cutoff': String(f.dataEnd),
          x1: g.cutoff,
          x2: g.cutoff,
          y1: g.y.range[1],
          y2: g.y.range[0],
        })
      );
      const cut = svg('text', {
        class: 'tick cutoff-label',
        x: g.cutoff + 4,
        y: g.y.range[1] + 10,
      });
      cut.textContent = 'data end';
      root.append(cut);
      for (const p of g.points)
        root.append(
          svg('circle', { class: p.after ? 'obs held' : 'obs', cx: p.cx, cy: p.cy, r: 2.5 })
        );
      const c = s.coverage;
      return el(
        'figure',
        { class: 'forecast-series', 'data-target': s.target },
        root,
        el('figcaption', {
          text: `${s.name}: median with 50 % and 90 % prediction bands; the line marks where the fitted data end (t = ${formatNumber(f.dataEnd)}).${c ? ` Back-test on ${c.n} held-out points: ${c.inside90} inside the 90 % band (${Math.round(c.fraction90 * 100)} %), ${c.inside50} inside the 50 % band.` : ''}`,
        })
      );
    });
    const mf = f.manifest;
    return [
      ...charts,
      el('p', {
        class: 'note',
        'data-sources': '',
        text: `Includes: ${mf.sources.join('; ')}. Not included: ${mf.notIncluded.join('; ')}. ${mf.used} of ${mf.samples} parameter sets ran (seed ${mf.seed}); model ${mf.modelHash.slice(0, 12)}, GSSK ${mf.kernelVersion}.`,
      }),
    ];
  }

  /** Model comparison and the assumptions behind the numbers (#45, ADR 0020). */
  private comparison(r: CalibrationResult): HTMLElement[] {
    const out: HTMLElement[] = [];
    const c = r.comparison;
    if (c) {
      const lrt = c.lrt
        ? ` Likelihood-ratio test of ${c.lrt.full} against ${c.lrt.reduced} (nested: the starting model is the calibrated one with these rates fixed): χ² = ${formatNumber(c.lrt.statistic)} on ${c.lrt.df} df, p = ${c.lrt.p < 1e-4 ? '< 0.0001' : formatNumber(c.lrt.p)}.`
        : '';
      out.push(
        el('p', {
          class: 'comparison',
          'data-comparison': '',
          text: `AIC prefers the ${c.preferredByAic} (ΔAIC ${formatNumber(c.deltaAic)}); BIC prefers the ${c.preferredByBic} (ΔBIC ${formatNumber(c.deltaBic)}).${lrt}`,
        })
      );
    }
    const assumptions = r.uncertainty?.assumptions;
    if (assumptions)
      out.push(
        el('p', {
          class: 'note',
          text: `Intervals and comparison assume: ${assumptions.join(' ')}`,
        })
      );
    return out;
  }

  /** Validation on the held-out observations (issue #32), apart from the fit. */
  private holdout(r: CalibrationResult): HTMLElement[] {
    if (r.holdoutFrom === undefined) return [];
    const rows = r.fits.flatMap((f) =>
      f.holdout
        ? [
            el(
              'tr',
              {},
              el('td', { text: f.name }),
              el('td', { text: String(f.holdout.after.n) }),
              el('td', { text: formatNumber(f.holdout.before.nse) }),
              el('td', { text: formatNumber(f.holdout.after.nse) }),
              el('td', { text: formatNumber(f.holdout.before.rmse) }),
              el('td', { text: formatNumber(f.holdout.after.rmse) })
            ),
          ]
        : []
    );
    const th = (...h: string[]) => el('tr', {}, ...h.map((t) => el('th', { text: t })));
    return [
      el('h3', {
        text: `Validation: observations from t = ${formatNumber(r.holdoutFrom)}, not fitted`,
      }),
      el(
        'table',
        { class: 'holdout-result' },
        el(
          'thead',
          {},
          th('Observed', 'Points', 'NSE before', 'NSE after', 'RMSE before', 'RMSE after')
        ),
        el('tbody', {}, ...rows)
      ),
    ];
  }

  /** Step 3: before and after; apply or discard. */
  private show(r: CalibrationResult, multi?: MultiStartResult): void {
    const rows = (
      r.params ?? r.rates.map((x) => ({ ...x, key: `edge:${x.edgeId}:params.k`, label: x.edgeId }))
    ).map((x) => ({ ...x, edgeId: /^edge:(.+):params\.k$/.exec(x.key)?.[1] }));
    const rateRows = rows.map((x) =>
      el(
        'tr',
        x.edgeId !== undefined
          ? { 'data-rate': x.edgeId, 'data-key': x.key }
          : { 'data-key': x.key },
        el('td', { text: x.edgeId ?? x.label }),
        el('td', { text: formatNumber(x.before) }),
        el('td', { text: formatNumber(x.after) }),
        el('td', { text: x.se === null ? '—' : `± ${formatNumber(x.se)}` }),
        el('td', {
          text: x.interval
            ? `${formatNumber(x.interval[0])} – ${formatNumber(x.interval[1])}`
            : '—',
        }),
        !x.informed
          ? el('td', { class: 'flag', text: 'not informed by the data: unchanged' })
          : 'atBound' in x && x.atBound
            ? el('td', {
                class: 'flag',
                text: `at its ${x.atBound === 'lo' ? 'lower' : 'upper'} bound: the data may want it further`,
              })
            : el('td', { text: '' })
      )
    );
    const onlyRates = rows.every((x) => x.edgeId !== undefined);
    const fitRows = r.fits.map((f) =>
      el(
        'tr',
        {},
        el('td', { text: f.name }),
        el('td', { text: formatNumber(f.before.nse) }),
        el('td', { text: formatNumber(f.after.nse) }),
        el('td', { text: formatNumber(f.before.rmse) }),
        el('td', { text: formatNumber(f.after.rmse) })
      )
    );
    const apply = el(
      'button',
      { type: 'button', class: 'primary' },
      icon('check'),
      onlyRates ? 'Apply rates' : 'Apply values'
    );
    apply.onclick = () => {
      this.onApply?.(r.model, onlyRates, r);
      this.dialog.close();
    };
    const discard = el('button', { type: 'button', text: 'Discard' });
    discard.onclick = () => this.dialog.close();
    const th = (...h: string[]) => el('tr', {}, ...h.map((t) => el('th', { text: t })));
    this.body.replaceChildren(
      this.header('Calibration result'),
      el('p', {
        class: 'lede',
        role: 'status',
        text: `${STOP[r.stop] ?? r.stop} ${r.iterations} iterations, ${r.runs} kernel runs. Scaled misfit ${formatNumber(r.sseBefore)} → ${formatNumber(r.sseAfter)}.`,
      }),
      ...(multi ? [this.starts(multi)] : []),
      el(
        'table',
        { class: 'rates-result' },
        el(
          'thead',
          {},
          th(onlyRates ? 'Rate' : 'Value', 'Before', 'After', 'Std. error', '95% interval', '')
        ),
        el('tbody', {}, ...rateRows)
      ),
      el(
        'table',
        { class: 'fits-result' },
        el('thead', {}, th('Observed', 'NSE before', 'NSE after', 'RMSE before', 'RMSE after')),
        el('tbody', {}, ...fitRows)
      ),
      ...this.holdout(r),
      ...(r.identifiability ? this.identifiability(r.identifiability, r) : []),
      ...this.forecastSection(r),
      ...(this.model ? bayesSection(this.model, r) : []),
      el('p', {
        class: 'note',
        text: 'Standard errors are linearised at the optimum (σ²(JᵀJ)⁻¹, on the log scale for rates and other positive values, the value’s own scale otherwise) and assume independent errors; read them as indicative. A dash means they cannot be estimated: too few observations, or a value the data do not inform.',
      }),
      ...this.comparison(r),
      el('div', { class: 'row' }, el('span', { class: 'spacer' }), discard, apply)
    );
  }
}

define('calibrate-dialog', CalibrateDialog);
