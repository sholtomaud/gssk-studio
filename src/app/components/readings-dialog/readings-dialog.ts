/**
 * <readings-dialog>: Observations → Enter readings (issues #99 and #100).
 * Pick a measurement method and what it measures, fill in its constants,
 * then either download the printable worksheet (with the model's prediction
 * from a run) or type a filled sheet back in: the grid mirrors the printed
 * table, and its rows become an observed series through the method's
 * transform, recorded with the method as provenance, or a new repeat of the
 * experiment.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { observationTargets } from '../../../fit/observations.ts';
import { addRepeat } from '../../../measure/experiment.ts';
import {
  METHODS,
  methodById,
  observationFromReadings,
  readingsFromCsv,
  type MeasurementMethod,
  type MethodField,
} from '../../../measure/methods.ts';
import {
  plannedTimes,
  predictionAt,
  type WorksheetPrediction,
  tableColumns,
  worksheetFor,
} from '../../../measure/worksheet.ts';
import { cloneModel, type Quantity, type StudioModel } from '../../../model/types.ts';
import { simWorker } from '../../sim-client.ts';
import { downloadText, el, icon, iconButton, toast } from '../../ui.ts';
import style from './readings-dialog.css?raw';

const GROUPS: [NonNullable<MethodField['group']>, string][] = [
  ['site', 'Site'],
  ['sensor', 'Sensor calibration'],
  ['uncertainty', 'Reading uncertainty'],
];

export class ReadingsDialog extends BaseComponent {
  private dialog!: HTMLDialogElement;
  private body!: HTMLElement;
  private model: StudioModel | null = null;
  private method: MeasurementMethod = METHODS[0]!;
  private target = '';
  /** Called with the model holding the new series (or repeat). */
  onApply: ((model: StudioModel, label: string) => void) | null = null;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.dialog) return;
    this.body = el('div', { class: 'wrap' });
    this.dialog = el('dialog', { 'aria-label': 'Enter readings' }, this.body);
    this.append(this.dialog);
  }

  open(model: StudioModel): void {
    this.init();
    this.model = model;
    const targets = observationTargets(model);
    if (!targets.some((t) => t.value === this.target))
      // What is already observed, else the first storage: a level is what most methods read.
      this.target =
        model._observations?.find((o) => o.target)?.target ??
        model.nodes.find((n) => n.type === 'storage')?.id ??
        targets[0]?.value ??
        '';
    this.render();
    this.dialog.showModal();
  }

  private render(): void {
    const m = this.model;
    if (!m) return;
    const close = iconButton('x', 'Close');
    close.onclick = () => this.dialog.close();

    const methodSel = el('select', { name: 'method' });
    for (const x of METHODS) {
      const o = el('option', { value: x.id, text: x.title });
      if (x.id === this.method.id) o.selected = true;
      methodSel.append(o);
    }
    methodSel.onchange = () => {
      this.method = methodById(methodSel.value);
      this.render();
    };
    const targetSel = el('select', { name: 'target' });
    for (const t of observationTargets(m)) {
      const o = el('option', { value: t.value, text: t.label });
      if (t.value === this.target) o.selected = true;
      targetSel.append(o);
    }
    targetSel.onchange = () => {
      this.target = targetSel.value;
      this.render();
    };

    const method = this.method;
    const timeUnit = m.metadata._time_unit;
    const units: Record<string, string> = timeUnit ? { t: timeUnit } : {};
    const cols = tableColumns(method, units);

    // Constants, grouped, with defaults; geometry first where the method needs it.
    const inputs = new Map<string, HTMLInputElement>();
    const numberField = (name: string, label: string, unit: string, value?: number) => {
      const input = el('input', {
        type: 'number',
        step: 'any',
        name,
        ...(value !== undefined ? { value: String(value) } : {}),
      });
      inputs.set(name, input);
      return el('label', { class: 'field' }, `${label} (${unit === '1' ? '×' : unit})`, input);
    };
    const groups: HTMLElement[] = [];
    if (method.geometry)
      groups.push(
        el(
          'fieldset',
          {},
          el('legend', { text: 'Tank (straight-sided)' }),
          numberField('length', 'Inside length', 'cm'),
          numberField('width', 'Inside width', 'cm')
        )
      );
    for (const [g, title] of GROUPS) {
      const fs = method.constants.filter((c) => c.group === g);
      if (fs.length)
        groups.push(
          el(
            'fieldset',
            {},
            el('legend', { text: title }),
            ...fs.map((c) => numberField(c.id, c.label, c.unit, c.default))
          )
        );
    }

    // The grid mirrors the printed table: the planned times, then blank rows.
    const grid = el('tbody');
    const addRow = (t?: number) => {
      const tr = el(
        'tr',
        {},
        ...cols.map((c, j) =>
          el(
            'td',
            {},
            el('input', {
              type: 'text',
              inputmode: 'decimal',
              name: c.id,
              'aria-label': `${c.heading} (${c.unit}), row ${grid.rows.length + 1}`,
              ...(j === 0 && t !== undefined ? { value: String(t) } : {}),
            })
          )
        )
      );
      grid.append(tr);
    };
    for (const t of plannedTimes(m, this.target)) addRow(t);
    const more = el('button', { type: 'button', class: 'ghost' }, icon('plus'), 'Add row');
    more.onclick = () => addRow();
    const csv = el('input', { type: 'file', accept: '.csv,text/csv,text/plain', hidden: '' });
    const fromCsv = el('button', { type: 'button', class: 'ghost' }, icon('upload'), 'From CSV');
    fromCsv.onclick = () => csv.click();
    const status = el('p', { class: 'note', role: 'status' });
    let csvUnits: Record<string, string> = {};
    csv.onchange = async () => {
      const f = csv.files?.[0];
      csv.value = '';
      if (!f) return;
      try {
        const r = readingsFromCsv(method, await f.text());
        csvUnits = r.units;
        grid.replaceChildren();
        for (const row of r.rows) {
          addRow();
          const tr = grid.rows[grid.rows.length - 1]!;
          cols.forEach((c, j) => {
            const v = row[c.id];
            if (v !== undefined) tr.cells[j]!.querySelector('input')!.value = String(v);
          });
        }
        status.textContent = `Read ${r.rows.length} rows from ${f.name}.`;
      } catch (err) {
        status.textContent = err instanceof Error ? err.message : String(err);
      }
    };

    const read = (name: string) => {
      const v = inputs.get(name)?.value.trim() ?? '';
      return v === '' ? undefined : Number(v);
    };
    const gather = () => {
      const constants: Record<string, Quantity> = {};
      for (const c of method.constants) {
        const v = read(c.id);
        if (v !== undefined) constants[c.id] = { value: v, unit: c.unit };
      }
      const length = read('length');
      const width = read('width');
      const geometry =
        method.geometry && length !== undefined && width !== undefined
          ? { kind: 'prism' as const, area: { value: length * width, unit: 'cm2' } }
          : undefined;
      const rows: Record<string, number>[] = [];
      [...grid.rows].forEach((tr, i) => {
        const cells = cols.map((_, j) => tr.cells[j]!.querySelector('input')!.value.trim());
        // A row with no readings is a planned time that was not read.
        if (cells.slice(1).every((c) => c === '')) return;
        const row: Record<string, number> = {};
        cols.forEach((c, j) => {
          const v = Number(cells[j]!.replace(/^(-?\d+),(\d+)$/, '$1.$2'));
          if (cells[j] === '' || !Number.isFinite(v))
            throw new Error(`Row ${i + 1}: “${cells[j]}” under ${c.heading} is not a number.`);
          row[c.id] = v;
        });
        rows.push(row);
      });
      return {
        constants,
        ...(geometry ? { geometry } : {}),
        units: { ...units, ...csvUnits },
        rows,
      };
    };

    const exp = m._experiment;
    const asRepeat = el('input', { type: 'checkbox', name: 'as-repeat' });
    const when = el('input', {
      type: 'date',
      name: 'when',
      value: new Date().toISOString().slice(0, 10),
    });
    const site = el('input', {
      type: 'text',
      name: 'site',
      value: exp?.repeats.at(-1)?.site ?? '',
    });
    const repeatBox = exp
      ? el(
          'div',
          { class: 'repeat' },
          el(
            'label',
            { class: 'check' },
            asRepeat,
            `As repeat ${Math.max(0, ...exp.repeats.map((r) => r.n)) + 1} of the experiment`
          ),
          el('label', { class: 'field' }, 'Date', when),
          el('label', { class: 'field' }, 'Site', site)
        )
      : null;

    const add = el('button', { type: 'button', class: 'primary' }, icon('check'), 'Add readings');
    add.onclick = () => {
      const cur = this.model;
      if (!cur) return;
      try {
        const input = gather();
        if (!input.rows.length) throw new Error('Type at least one reading into the table.');
        const series = observationFromReadings(cur, method, {
          ...input,
          target: this.target || null,
          source: 'Worksheet entry',
        });
        let next: StudioModel;
        let label: string;
        if (exp && asRepeat.checked) {
          next = addRepeat(cur, { when: when.value, site: site.value }, [series]);
          label = `Add repeat ${next._experiment!.repeats.at(-1)!.n}`;
        } else {
          next = cloneModel(cur);
          next._observations = [...(next._observations ?? []), series];
          label = `Enter ${method.title.toLowerCase()} readings`;
        }
        this.onApply?.(next, label);
        this.dialog.close();
        toast(
          `${label}: ${input.rows.length} readings as ${series.unit}, compared with ${this.target || 'nothing yet'}.`
        );
      } catch (err) {
        status.textContent = err instanceof Error ? err.message : String(err);
      }
    };

    const sheet = el('button', { type: 'button' }, icon('download'), 'Worksheet (.tex)');
    sheet.onclick = () => void this.downloadWorksheet(units, status);

    this.body.replaceChildren(
      el('header', {}, el('h2', { text: 'Enter readings' }), close),
      el(
        'p',
        { class: 'lede' },
        'Print the worksheet, measure, then type the filled table in here. The method turns each reading into what the model holds, with its uncertainty, and records how.'
      ),
      el(
        'div',
        { class: 'pick' },
        el('label', { class: 'field' }, 'Method', methodSel),
        el('label', { class: 'field' }, 'Measures', targetSel)
      ),
      el('p', { class: 'note', text: `${method.summary} Uncertainty: ${method.uncertaintyFrom}.` }),
      el('div', { class: 'constants' }, ...groups),
      el(
        'div',
        { class: 'grid' },
        el(
          'table',
          { 'aria-label': 'Readings' },
          el(
            'thead',
            {},
            el(
              'tr',
              {},
              ...cols.map((c) =>
                el('th', { text: `${c.heading} (${c.unit === '{pulse}' ? 'pulses' : c.unit})` })
              )
            )
          ),
          grid
        )
      ),
      el('div', { class: 'row' }, more, fromCsv, csv),
      ...(repeatBox ? [repeatBox] : []),
      status,
      el('div', { class: 'row' }, sheet, el('span', { class: 'spacer' }), add)
    );
  }

  /** The printable worksheet, with the model's prediction from a fresh run. */
  private async downloadWorksheet(
    units: Record<string, string>,
    status: HTMLElement
  ): Promise<void> {
    const m = this.model;
    if (!m) return;
    status.textContent = 'Running the model for its prediction…';
    let prediction: WorksheetPrediction | undefined;
    try {
      const r = await simWorker().run(m);
      const node = r.nodes.find((n) => n.id === this.target);
      if (node) {
        const label = m.nodes.find((n) => n.id === this.target)?.visual.label ?? this.target;
        const carrier = m.nodes.find((n) => n.id === this.target)?.carrier;
        prediction = {
          unit: m.carriers?.find((c) => c.id === carrier)?.unit ?? '',
          quantity: label,
          source: `run ${r.manifest.modelHash.slice(0, 8)} of ${m.metadata.name} on GSSK ${r.manifest.kernelVersion}`,
          at: (ts) => predictionAt(r.times, node.values, ts),
        };
      }
    } catch (err) {
      status.textContent = `No prediction: the run failed (${err instanceof Error ? err.message : String(err)}).`;
    }
    const { tex } = worksheetFor(m, this.method, {
      target: this.target,
      ...(Object.keys(units).length ? { units } : {}),
      ...(prediction ? { prediction } : {}),
    });
    const slug = m.metadata.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    downloadText(`${slug || 'model'}-${this.method.id}-worksheet.tex`, tex, 'application/x-tex');
    if (prediction) status.textContent = 'Worksheet downloaded, with the model’s prediction.';
  }
}

define('readings-dialog', ReadingsDialog);
