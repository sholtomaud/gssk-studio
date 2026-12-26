/**
 * <digitise-dialog>: read a published plot by hand (FR-VAL-013, ADR 0054).
 * Two marks on each axis give the scale, clicks along a curve give points, and
 * the points become observations of the case's model. Every change is kept with
 * the photo as it is made.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { observationTargets } from '../../../fit/observations.ts';
import type { StudioModel } from '../../../model/types.ts';
import {
  MAX_CURVES,
  calibrationProblem,
  digitisedCsv,
  newCurve,
  readPoint,
  startDigitisation,
  type Digitisation,
  type DigitisedCurve,
} from '../../../validate/digitise.ts';
import type { Photo } from '../../../validate/photos.ts';
import type { Pt } from '../../../validate/straighten.ts';
import { downloadText, formatNumber } from '../../ui.ts';
import '../photo-stage/photo-stage.ts';
import type { MarkOptions, PhotoStage } from '../photo-stage/photo-stage.ts';
import template from './digitise-dialog.html?raw';
import style from './digitise-dialog.css?raw';

export interface DigitiseActions {
  /** Keep the digitisation with its photo. */
  save: (d: Digitisation) => Promise<void>;
  /** Add the curves to the case's model; resolves to it with links to the series, and what was done. */
  addToModel: (d: Digitisation) => Promise<{ digitisation: Digitisation; message: string }>;
}

export class DigitiseDialog extends BaseComponent {
  private d: Digitisation = startDigitisation(1, 1);
  private curve = 0;
  /** The chosen point's index in the current curve, or -1. */
  private point = -1;
  private marks: HTMLButtonElement[] = [];
  private actions: DigitiseActions | null = null;

  constructor() {
    super(template, style);
  }

  override init(): void {
    const dialog = this.$<HTMLDialogElement>('dialog');
    this.$<HTMLButtonElement>('.done').onclick = () => dialog.close();
    dialog.onclose = () => this.stage.clear();
    const zoom = this.$<HTMLSelectElement>('select[name="zoom"]');
    zoom.onchange = () => this.stage.zoom(Number(zoom.value));

    for (const k of ['x', 'y'] as const) {
      for (const i of [0, 1] as const) {
        const input = this.input(`${k}${i}`);
        input.oninput = () => {
          const v = input.valueAsNumber;
          this.d[k].values[i] = Number.isFinite(v) ? v : null;
          this.changed();
        };
      }
      const log = this.input(`${k}log`);
      log.onchange = () => {
        this.d[k].log = log.checked;
        this.changed();
      };
    }
    const curve = this.$<HTMLSelectElement>('select[name="curve"]');
    curve.onchange = () => {
      this.curve = Number(curve.value);
      this.point = -1;
      this.render();
    };
    const name = this.input('name');
    name.oninput = () => {
      this.now.name = name.value;
      this.fillCurves();
      this.changed();
    };
    const unit = this.input('unit');
    unit.oninput = () => {
      this.now.unit = unit.value;
      this.changed();
    };
    const target = this.$<HTMLSelectElement>('select[name="target"]');
    target.onchange = () => {
      this.now.target = target.value || null;
      this.changed();
    };
    this.$<HTMLButtonElement>('.add-curve').onclick = () => {
      this.d.series.push(newCurve(crypto.randomUUID()));
      this.curve = this.d.series.length - 1;
      this.point = -1;
      this.render();
      this.changed();
      name.focus();
    };
    this.$<HTMLButtonElement>('.remove-curve').onclick = () => {
      const n = this.now.points.length;
      if (n && !confirm(`Remove this curve and its ${n} point${n === 1 ? '' : 's'}?`)) return;
      this.d.series.splice(this.curve, 1);
      if (!this.d.series.length) this.d.series.push(newCurve(crypto.randomUUID()));
      this.curve = Math.min(this.curve, this.d.series.length - 1);
      this.point = -1;
      this.render();
      this.changed();
    };
    this.$<HTMLButtonElement>('.remove-point').onclick = () => this.removePoint();
    this.$<HTMLButtonElement>('.csv').onclick = () => {
      try {
        downloadText('digitised.csv', digitisedCsv(this.d), 'text/csv');
      } catch (err) {
        this.fail(err);
      }
    };
    this.$<HTMLButtonElement>('.to-model').onclick = () => void this.toModel();
  }

  private get stage(): PhotoStage {
    return this.$<PhotoStage>('photo-stage');
  }
  private get now(): DigitisedCurve {
    return this.d.series[this.curve]!;
  }
  private input(name: string): HTMLInputElement {
    return this.$<HTMLInputElement>(`input[name="${name}"]`);
  }

  /** Open on a photo of a plot; `model` is the case's model, once it has one. */
  async open(
    photo: Photo,
    image: Blob,
    model: StudioModel | null,
    actions: DigitiseActions
  ): Promise<void> {
    this.d = structuredClone(photo.digitisation ?? startDigitisation(photo.width, photo.height));
    this.curve = 0;
    this.point = -1;
    this.actions = actions;
    for (const k of ['x', 'y'] as const) {
      for (const i of [0, 1] as const)
        this.input(`${k}${i}`).value = this.d[k].values[i]?.toString() ?? '';
      this.input(`${k}log`).checked = this.d[k].log;
    }
    const unit = model?.metadata._time_unit;
    this.$('.time-legend').textContent =
      `Time axis, in the model’s time${unit ? ` (${unit})` : ''}`;
    const target = this.$<HTMLSelectElement>('select[name="target"]');
    target.replaceChildren(new Option('By its name', ''));
    for (const t of model ? observationTargets(model) : [])
      target.append(new Option(t.label, t.value));
    target.disabled = !model;
    this.$<HTMLButtonElement>('.to-model').disabled = !model;
    this.$('.no-model').hidden = !!model;
    this.$<HTMLSelectElement>('select[name="zoom"]').value = '1';
    this.$<HTMLDialogElement>('dialog').showModal();
    this.stage.onPlace = (at) => {
      this.point = this.now.points.push(at) - 1;
      this.render();
      this.changed();
    };
    try {
      await this.stage.show(image, photo.width, photo.height, photo.name);
    } catch (err) {
      this.fail(err);
      return;
    }
    this.render();
    this.check();
  }

  private say(text: string, kind: 'good' | 'bad' | '' = ''): void {
    const s = this.$('.status');
    s.textContent = text;
    s.className = `status ${kind}`;
  }
  private fail(err: unknown): void {
    this.say(err instanceof Error ? err.message : String(err), 'bad');
  }

  /** Say what is still needed before points can be read. */
  private check(): void {
    this.say(calibrationProblem(this.d) ?? '');
    this.readout();
  }

  private changed(): void {
    this.check();
    this.actions?.save(structuredClone(this.d)).catch((err: unknown) => this.fail(err));
  }

  private readout(): void {
    const n = this.now.points.length;
    const p = this.now.points[this.point];
    let text = `${n} point${n === 1 ? '' : 's'}`;
    if (p && !calibrationProblem(this.d)) {
      const { t, v } = readPoint(this.d, p);
      const unit = this.now.unit.trim();
      text = `Point ${this.point + 1} of ${n}: time ${formatNumber(t)}, value ${formatNumber(v)}${unit ? ` ${unit}` : ''}`;
    }
    this.$('.readout').textContent = text;
    this.$<HTMLButtonElement>('.remove-point').disabled = !p;
  }

  private fillCurves(): void {
    const select = this.$<HTMLSelectElement>('select[name="curve"]');
    select.replaceChildren(
      ...this.d.series.map((s, i) => new Option(s.name.trim() || `Curve ${i + 1}`, String(i)))
    );
    select.value = String(this.curve);
  }

  private choose(i: number): void {
    this.point = i;
    this.marks.forEach((b, j) => b.classList.toggle('chosen', j === i));
    this.readout();
  }

  private removePoint(): void {
    if (this.point < 0) return;
    this.now.points.splice(this.point, 1);
    this.point = Math.min(this.point, this.now.points.length - 1);
    this.render();
    this.marks[this.point]?.focus();
    this.changed();
  }

  /** The curve's fields, and every mark on the photo: other curves as lines, this one's points. */
  private render(): void {
    this.fillCurves();
    this.input('name').value = this.now.name;
    this.input('unit').value = this.now.unit;
    const target = this.$<HTMLSelectElement>('select[name="target"]');
    target.value = this.now.target ?? '';
    if (target.selectedIndex < 0) target.value = '';
    this.$<HTMLButtonElement>('.add-curve').disabled = this.d.series.length >= MAX_CURVES;

    const saved = () => this.changed();
    const points = this.now.points.map((at, i): MarkOptions => ({
      at,
      label: `Point ${i + 1}`,
      colour: `var(--series-${this.curve + 1})`,
      onMove: (p) => {
        this.now.points[i] = p;
        this.lines();
        this.readout();
      },
      onMoved: saved,
      onChoose: () => this.choose(i),
      onDelete: () => {
        this.point = i;
        this.removePoint();
      },
    }));
    const axes = (['x', 'y'] as const).flatMap((k) =>
      ([0, 1] as const).map((i): MarkOptions => {
        const tag = `${k === 'x' ? 'T' : 'V'}${i + 1}`;
        return {
          at: this.d[k].at[i],
          label: `${k === 'x' ? 'Time' : 'Value'} axis mark ${tag}`,
          tag,
          colour: '#d03b3b',
          big: true,
          onMove: (p) => {
            this.d[k].at[i] = p;
            this.check();
          },
          onMoved: saved,
        };
      })
    );
    this.marks = this.stage.setMarks([...points, ...axes]).slice(0, points.length);
    this.lines();
    this.choose(this.point);
  }

  /** Each curve as a line through its points, left to right. */
  private lines(): void {
    this.stage.setLines(
      this.d.series.map((s, i) => ({
        points: [...s.points].sort((a: Pt, b: Pt) => a[0] - b[0]),
        colour: `var(--series-${i + 1})`,
      }))
    );
  }

  private async toModel(): Promise<void> {
    if (!this.actions) return;
    const button = this.$<HTMLButtonElement>('.to-model');
    button.disabled = true;
    try {
      const r = await this.actions.addToModel(structuredClone(this.d));
      // Points placed meanwhile stay; only the links to the model's series are new.
      for (const s of this.d.series) {
        const added = r.digitisation.series.find((x) => x.id === s.id)?.added;
        if (added) s.added = added;
      }
      await this.actions.save(structuredClone(this.d));
      this.say(r.message, 'good');
    } catch (err) {
      this.fail(err);
    } finally {
      button.disabled = false;
    }
  }
}

define('digitise-dialog', DigitiseDialog);
