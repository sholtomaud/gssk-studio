/**
 * <devices-page>: devices and their streams (issue #103). Add a device record,
 * connect it from a click, watch its readings arrive, import an SD card's CSV
 * through its measurement method, and add its readings to a model as an
 * observation series that carries the device record.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { deviceObservation } from '../../../devices/observations.ts';
import { parseStreamCsv, appendReadings, type StreamDir } from '../../../devices/stream-files.ts';
import { normaliseDevice, type DeviceRecord } from '../../../devices/record.ts';
import type { Reading } from '../../../devices/protocol.ts';
import {
  addReadings,
  deleteDevice,
  listDevices,
  readingsOf,
  saveDevice,
} from '../../../store/devices.ts';
import { getModel, listModels, saveModel } from '../../../store/models.ts';
import { backupFolder } from '../../backup-state.ts';
import {
  connect,
  disconnect,
  liveStatus,
  onLiveChange,
  type LiveStatus,
} from '../../device-state.ts';
import { TRANSPORTS } from '../../device-transports.ts';
import { formatNumber } from '../../ui.ts';
import template from './devices-page.html?raw';
import style from './devices-page.css?raw';

/** Readings drawn in a card's sparkline. */
const SPARK_POINTS = 300;

const SIMULATED = {
  name: 'Simulated cistern gauge',
  firmware: { version: 'sim-1' },
  sensor: { model: 'Simulated ultrasonic', quantity: 'water depth', unit: 'cm' },
  method: {
    name: 'Distance from the lid to depth',
    rawUnit: 'mm',
    gain: -0.1,
    offset: 40,
    calibration: 'Synthetic: not a measurement',
  },
  sampleRateHz: 10,
};

export class DevicesPage extends BaseComponent {
  private stop: (() => void) | null = null;
  /** Recent readings per device, for the sparkline. */
  private recent = new Map<string, Reading[]>();
  private total = new Map<string, number>();
  /** Readings received this session, as of the last status. */
  private seen = new Map<string, number>();

  constructor() {
    super(template, style);
  }

  override init(): void {
    const form = this.$<HTMLFormElement>('form.add');
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const s = (k: string) => String(f.get(k) ?? '').trim();
      void this.add({
        name: s('name'),
        firmware: { version: s('firmware'), hash: s('hash') },
        sensor: { model: s('sensor'), quantity: s('quantity'), unit: s('unit') },
        method: {
          name: s('method'),
          rawUnit: s('rawUnit'),
          gain: Number(s('gain')),
          offset: Number(s('offset')),
          calibration: s('calibration'),
        },
        sampleRateHz: Number(s('rate')),
      }).then((ok) => ok && form.reset());
    };
    this.$<HTMLButtonElement>('.simulated').onclick = () => void this.add(SIMULATED);
    this.stop = onLiveChange((s) => this.onLive(s));
    void this.render();
  }

  override destroy(): void {
    this.stop?.();
    this.stop = null;
  }

  private say(text: string, kind: 'good' | 'bad' | '' = ''): void {
    const n = this.$('.note');
    n.textContent = text;
    n.className = `note ${kind}`;
  }

  private async add(fields: Record<string, unknown>): Promise<boolean> {
    try {
      const d = normaliseDevice({
        ...fields,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      });
      await saveDevice(d);
      this.say(`Added ${d.name}.`, 'good');
      await this.render();
      return true;
    } catch (err) {
      this.say(err instanceof Error ? err.message : String(err), 'bad');
      return false;
    }
  }

  private card(id: string): HTMLElement | null {
    return this.querySelector<HTMLElement>(`article.device[data-device="${CSS.escape(id)}"]`);
  }

  private async render(): Promise<void> {
    const [devices, models] = await Promise.all([listDevices(), listModels()]);
    const list = this.$('.list');
    list.replaceChildren();
    this.$('.empty').hidden = devices.length > 0;
    const tpl = this.$<HTMLTemplateElement>('template.device-tpl');
    for (const d of devices) {
      const node = tpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
      node.dataset.device = d.id;
      node.setAttribute('aria-label', d.name);
      list.append(node);
      this.fill(node, d, models);
      const readings = await readingsOf(d.id);
      this.total.set(d.id, readings.length);
      this.recent.set(d.id, readings.slice(-SPARK_POINTS));
      this.paint(d.id);
    }
  }

  private fill(node: HTMLElement, d: DeviceRecord, models: { id: string; name: string }[]): void {
    const q = <T extends HTMLElement>(s: string) => node.querySelector<T>(s)!;
    q('.name').textContent = d.name;
    const m = d.method;
    q('.about').textContent =
      `${d.sensor.model} measuring ${d.sensor.quantity} in ${d.sensor.unit}, ` +
      `${formatNumber(d.sampleRateHz)} per second. Firmware ${d.firmware.version}` +
      `${d.firmware.hash ? ` (${d.firmware.hash})` : ''}. ` +
      `${m.name}: value = ${formatNumber(m.gain)} × reading${m.rawUnit ? ` (${m.rawUnit})` : ''} ` +
      `${m.offset < 0 ? '−' : '+'} ${formatNumber(Math.abs(m.offset))}.` +
      `${m.calibration ? ` Calibrated: ${m.calibration}.` : ''}`;
    const row = q('.transports');
    const notes: string[] = [];
    for (const t of TRANSPORTS) {
      if (!t.supported()) {
        notes.push(t.unsupported);
        continue;
      }
      t.build(
        d,
        row,
        (transport) =>
          void connect(d, transport).catch((err: unknown) =>
            this.say(err instanceof Error ? err.message : String(err), 'bad')
          ),
        (why) => this.say(why, 'bad')
      );
    }
    q('.unsupported').textContent = notes.join(' ');
    q<HTMLButtonElement>('.stop').onclick = () => void disconnect(d.id);
    const file = q<HTMLInputElement>('.sd-file');
    q<HTMLButtonElement>('.sd').onclick = () => file.click();
    file.onchange = () => {
      const f = file.files?.[0];
      file.value = '';
      if (f) void this.importSd(d, f);
    };
    const select = q<HTMLSelectElement>('.model');
    for (const mm of models)
      select.append(
        Object.assign(document.createElement('option'), { value: mm.id, text: mm.name })
      );
    q<HTMLButtonElement>('.to-model').onclick = () => void this.toModel(d, select.value);
    q<HTMLButtonElement>('.delete').onclick = () => {
      if (
        !confirm(
          `Delete ${d.name} and the readings this browser holds for it? Files in the backup folder stay.`
        )
      )
        return;
      void disconnect(d.id)
        .then(() => deleteDevice(d.id))
        .then(() => this.render());
    };
    const s = liveStatus(d.id);
    if (s) this.onLive(s);
  }

  private async importSd(d: DeviceRecord, f: File): Promise<void> {
    try {
      const { readings, errors } = parseStreamCsv(await f.text(), d, new Date(f.lastModified));
      await addReadings(d.id, readings);
      const dir = (await backupFolder()) as unknown as StreamDir | null;
      if (dir) await appendReadings(dir, d, readings);
      this.total.set(d.id, (this.total.get(d.id) ?? 0) + readings.length);
      this.recent.set(d.id, [...(this.recent.get(d.id) ?? []), ...readings].slice(-SPARK_POINTS));
      this.paint(d.id);
      const skipped = errors.length
        ? ` ${errors.length} row${errors.length === 1 ? '' : 's'} skipped: ${errors[0]}`
        : '';
      this.say(
        `Imported ${readings.length} readings from ${f.name}.${skipped}`,
        errors.length ? 'bad' : 'good'
      );
    } catch (err) {
      this.say(
        `Could not import ${f.name}: ${err instanceof Error ? err.message : String(err)}`,
        'bad'
      );
    }
  }

  private async toModel(d: DeviceRecord, id: string): Promise<void> {
    if (!id) return this.say('Choose a model to add the readings to.', 'bad');
    const saved = await getModel(id);
    const readings = await readingsOf(d.id);
    if (!saved || !readings.length) return this.say('No readings to add yet.', 'bad');
    const m = saved.model;
    const series = deviceObservation(m, d, readings, null);
    await saveModel(id, { ...m, _observations: [...(m._observations ?? []), series] });
    this.say(
      `Added ${readings.length} readings to “${m.metadata.name}” as observations “${series.name}”. Map them to a symbol there.`,
      'good'
    );
  }

  private onLive(s: LiveStatus): void {
    const node = this.card(s.device);
    if (!node) return;
    const before = s.state === 'connecting' ? 0 : (this.seen.get(s.device) ?? 0);
    this.seen.set(s.device, s.received);
    if (s.received > before && s.last) {
      this.recent.set(
        s.device,
        [...(this.recent.get(s.device) ?? []), s.last].slice(-SPARK_POINTS)
      );
      this.total.set(s.device, (this.total.get(s.device) ?? 0) + s.received - before);
    }
    const state = node.querySelector<HTMLElement>('.state')!;
    const parts: string[] = [];
    if (s.state === 'connecting') parts.push(`Connecting (${s.kind})…`);
    if (s.state === 'live') parts.push(`Live over ${s.kind}`);
    if (s.state === 'ended') parts.push('Disconnected');
    if (s.state === 'failed')
      parts.push(
        `${s.received ? 'Connection lost' : 'Could not connect'}: ${s.error ?? 'unknown error'}`
      );
    if (s.note) parts.push(s.note);
    if (s.received) parts.push(`${s.received} readings this session`);
    if (s.rateHz !== null) parts.push(`arriving at ${formatNumber(s.rateHz)} per second`);
    if (s.last)
      parts.push(
        `latest ${formatNumber(s.last.value)} ${s.last.unit} at t = ${formatNumber(s.last.t)} s`
      );
    if (s.errors) parts.push(`${s.errors} lines not understood`);
    if (s.filed) parts.push(`${s.filed} written to the backup folder`);
    if (s.folderNote) parts.push(s.folderNote);
    state.textContent = `${parts.join('; ')}.`;
    state.className = `state ${s.state === 'failed' ? 'bad' : s.state === 'live' ? 'good' : ''}`;
    node.querySelector<HTMLElement>('.stop')!.hidden =
      s.state !== 'live' && s.state !== 'connecting';
    this.paint(s.device);
  }

  /** The readings count and sparkline of a device's card. */
  private paint(id: string): void {
    const node = this.card(id);
    if (!node) return;
    const r = this.recent.get(id) ?? [];
    node.dataset.readings = String(this.total.get(id) ?? 0);
    if (!liveStatus(id)) {
      const state = node.querySelector<HTMLElement>('.state')!;
      state.textContent = `${this.total.get(id) ?? 0} readings kept in this browser.`;
    }
    const line = node.querySelector('.spark .line')!;
    if (r.length < 2) return line.setAttribute('points', '');
    const vs = r.map((x) => x.value);
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const span = hi - lo || 1;
    line.setAttribute(
      'points',
      vs
        .map(
          (v, i) =>
            `${((i / (vs.length - 1)) * 300).toFixed(1)},${(46 - ((v - lo) / span) * 44).toFixed(1)}`
        )
        .join(' ')
    );
  }
}

define('devices-page', DevicesPage);
