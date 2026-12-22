/**
 * <experiment-section>: the inspector's Experiment section (issue #101,
 * ADR 0042). Start an experiment from the model's observations, list its
 * repeats, compare one in the Fit view, calibrate every repeat on its own
 * readings, and show the spread of each fitted parameter across them, with
 * the table as LaTeX for a paper.
 *
 * It never owns the model: edits go out through `onEdit`, and the latest
 * model is read through `current` so a calibration that finishes after other
 * edits records onto them.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { observationsFromCsv } from '../../../fit/observations.ts';
import {
  addRepeat,
  ladderStep,
  modelForRepeat,
  recordCalibration,
  spreadTable,
  spreadTableLatex,
  startExperiment,
} from '../../../measure/experiment.ts';
import type { CalibrationResult } from '../../../fit/calibrate.ts';
import type { StudioModel } from '../../../model/types.ts';
import { simWorker } from '../../sim-client.ts';
import { downloadText, el, formatNumber, icon, toast } from '../../ui.ts';
import style from './experiment-section.css?raw';

const LADDER = {
  single: 'One repeat so far. Do it again to see how much the fit moves.',
  repeatable: 'Repeated at the same site: the spread says how repeatable the result is.',
  replicable: 'Repeated at more than one site: the spread says how well it replicates.',
} as const;

/** One calibration at a time across re-renders: the worker runs one calibration at a time. */
let busy = false;

export class ExperimentSection extends BaseComponent {
  /** The latest model. */
  current: () => StudioModel | null = () => null;
  /** Propose an edit (the inspector turns it into a `diagram-edit`). */
  onEdit: (model: StudioModel, label: string) => void = () => {};
  private status!: HTMLElement;

  constructor() {
    super('', style);
  }

  render(): void {
    const m = this.current();
    if (!m) return;
    this.status = el('p', { class: 'hint', role: 'status' });
    const e = m._experiment;
    this.setContent(
      el(
        'section',
        { 'aria-label': 'Experiment' },
        el('h3', { text: 'Experiment' }),
        ...(e ? this.repeats(m) : this.start(m)),
        this.status
      )
    );
  }

  private start(m: StudioModel): HTMLElement[] {
    if (!m._observations?.length)
      return [
        el('p', {
          class: 'hint',
          text: 'Import or enter observations, then start an experiment: they become repeat 1, and each later repeat keeps its own readings and calibration.',
        }),
      ];
    const today = new Date().toISOString().slice(0, 10);
    const when = el('input', { type: 'date', name: 'exp-when', value: today });
    const site = el('input', { type: 'text', name: 'exp-site', placeholder: 'Household A' });
    const region = el('input', { type: 'text', name: 'exp-region', placeholder: 'Suburb or town' });
    const go = el('button', { type: 'button' }, icon('plus'), 'Start experiment');
    go.onclick = () => {
      try {
        const next = startExperiment(
          m,
          { when: when.value, site: site.value, region: region.value },
          m.metadata.name
        );
        this.onEdit(next, 'Start experiment');
      } catch (err) {
        this.say(err instanceof Error ? err.message : String(err));
      }
    };
    return [
      el('label', { class: 'field' }, 'Date', when),
      el('label', { class: 'field' }, 'Site (a label, not an address)', site),
      el('label', { class: 'field' }, 'Region (optional)', region),
      el('div', { class: 'actions' }, go),
    ];
  }

  private repeats(m: StudioModel): HTMLElement[] {
    const e = m._experiment!;
    const rows = e.repeats.map((r) => {
      const use = el('button', { type: 'button', class: 'ghost small' }, 'Compare');
      use.title = `Put repeat ${r.n}'s readings in Observations for the Fit view`;
      use.onclick = () =>
        this.onEdit(modelForRepeat(this.current() ?? m, r.n), `Compare repeat ${r.n}`);
      const cal = r.calibration;
      return el(
        'li',
        { 'data-repeat': String(r.n) },
        el('span', { class: 't', text: `Repeat ${r.n}` }),
        el('span', {
          class: 's',
          text: [r.when, r.site, `${r.observations.length} series`, cal ? 'calibrated' : null]
            .filter(Boolean)
            .join(' · '),
        }),
        use
      );
    });
    const calibrate = el('button', { type: 'button' }, icon('play'), 'Calibrate repeats');
    calibrate.disabled = busy || e.fit.params.length === 0;
    calibrate.onclick = () => void this.calibrateAll();
    const children: HTMLElement[] = [
      el('p', { class: 'hint', text: LADDER[ladderStep(e)] }),
      el('ul', { class: 'repeats', 'aria-label': 'Repeats' }, ...rows),
      el('p', {
        class: 'hint',
        text: e.fit.params.length
          ? `Each repeat fits ${e.fit.params.join(', ')}${e.fit.holdoutFrom !== undefined ? `, holding out from t = ${formatNumber(e.fit.holdoutFrom)}` : ''}.`
          : 'No rates to fit: compare a series with a symbol that has flows.',
      }),
      ...this.addRepeat(m),
      el('div', { class: 'actions' }, calibrate),
    ];
    const t = spreadTable(e);
    if (t.rows.length) {
      const table = el(
        'table',
        { class: 'spread', 'aria-label': 'Spread across repeats' },
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            el('th', { text: 'Parameter' }),
            ...t.repeats.map((n) => el('th', { text: `#${n}` })),
            el('th', { text: 'Mean' }),
            el('th', { text: 'SD' })
          )
        ),
        el(
          'tbody',
          {},
          ...t.rows.map((r) =>
            el(
              'tr',
              { 'data-key': r.key },
              el('th', { text: r.label }),
              ...r.values.map((v) => el('td', { text: v === null ? '–' : formatNumber(v) })),
              el('td', { text: r.mean === null ? '–' : formatNumber(r.mean) }),
              el('td', { text: r.sd === null ? '–' : formatNumber(r.sd) })
            )
          )
        )
      );
      const tex = el(
        'button',
        { type: 'button', class: 'ghost' },
        icon('download'),
        'Table (.tex)'
      );
      tex.onclick = () =>
        downloadText('repeats-table.tex', spreadTableLatex(e), 'application/x-tex');
      children.push(table, el('div', { class: 'actions' }, tex));
    }
    return children;
  }

  /** A new repeat from a CSV of readings, in the Observations format (FR-OBS-001). */
  private addRepeat(m: StudioModel): HTMLElement[] {
    const today = new Date().toISOString().slice(0, 10);
    const last = m._experiment!.repeats.at(-1);
    const when = el('input', { type: 'date', name: 'repeat-when', value: today });
    const site = el('input', { type: 'text', name: 'repeat-site', value: last?.site ?? '' });
    const file = el('input', { type: 'file', accept: '.csv,text/csv,text/plain', hidden: '' });
    const add = el('button', { type: 'button' }, icon('upload'), 'Add repeat (CSV)');
    add.onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files?.[0];
      file.value = '';
      if (!f) return;
      try {
        const cur = this.current() ?? m;
        const obs = observationsFromCsv(await f.text(), cur, f.name);
        const next = addRepeat(cur, { when: when.value, site: site.value }, obs);
        const n = next._experiment!.repeats.at(-1)!.n;
        this.onEdit(next, `Add repeat ${n}`);
        toast(`Added repeat ${n} from ${f.name}.`);
      } catch (err) {
        toast(`Couldn't add ${f.name}: ${err instanceof Error ? err.message : String(err)}`);
      }
    };
    return [
      el(
        'div',
        { class: 'new-repeat' },
        el('label', { class: 'field' }, 'Next repeat on', when),
        el('label', { class: 'field' }, 'at site', site)
      ),
      el('div', { class: 'actions' }, add, file),
    ];
  }

  /**
   * Calibrate each repeat on its own readings, one after another, in the
   * worker; record them all as one undoable edit.
   */
  private async calibrateAll(): Promise<void> {
    const start = this.current();
    if (!start?._experiment || busy) return;
    busy = true;
    this.render();
    const w = simWorker();
    const { params, holdoutFrom } = start._experiment.fit;
    const results: { n: number; result: CalibrationResult }[] = [];
    let failed: string | null = null;
    try {
      for (const r of start._experiment.repeats) {
        toast(`Calibrating repeat ${r.n} of ${start._experiment.repeats.length}…`);
        const token = await w.calibrateBegin(
          modelForRepeat(this.current() ?? start, r.n),
          params,
          60,
          holdoutFrom !== undefined ? { holdoutFrom } : {}
        );
        for (;;) {
          const p = await w.calibrateAdvance(token, 150);
          if (p.done) break;
        }
        results.push({ n: r.n, result: await w.calibrateFinish(token) });
      }
    } catch (err) {
      failed = err instanceof Error ? err.message : String(err);
    } finally {
      busy = false;
    }
    if (failed) toast(`Calibration failed: ${failed}`);
    if (!results.length) {
      this.render();
      return;
    }
    let next = this.current() ?? start;
    const at = new Date().toISOString();
    for (const { n, result } of results) next = recordCalibration(next, n, result, at);
    this.onEdit(next, 'Calibrate repeats');
    if (!failed) toast('Each repeat is calibrated; the table shows the spread.');
  }

  private say(text: string): void {
    if (this.status) this.status.textContent = text;
  }
}

define('experiment-section', ExperimentSection);
