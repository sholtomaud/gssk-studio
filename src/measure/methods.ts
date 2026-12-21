/**
 * Measurement methods (issue #100, ADR 0031). A method is data: the raw
 * readings it takes and their units, the constants it needs (site, sensor
 * calibration, reading uncertainty), and which transform turns a row of
 * readings into a model quantity with a standard uncertainty. Worksheets
 * print its table (issue #99); an import applies its transform and records
 * the method, its version and every constant as provenance.
 *
 * Transforms work in coherent SI units (m, s, m³) and convert at the edges,
 * so a reading in cm or a rate wanted in L/min is a unit, not a new method.
 * Uncertainties are standard uncertainties (GUM): a reading to the nearest
 * mark of width w is uniform, u = w/√12.
 */
import { uniqueId } from '../model/ids.ts';
import type {
  MethodProvenance,
  ObservationSeries,
  Quantity,
  StudioModel,
  TankGeometry,
} from '../model/types.ts';
import { carrierUnit, conversionFactor, parseUnit, timeUnitOf, type Unit } from '../model/units.ts';
import { parseCsv } from '../fit/csv.ts';

export class MethodError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MethodError';
  }
}

/** A reading column or a constant: its key, label and default unit. */
export interface MethodField {
  id: string;
  label: string;
  unit: string;
  /** Other headings a CSV column may carry for it. */
  aliases?: readonly string[];
  /** Constants only: where it belongs, kept apart in files and the UI. */
  group?: 'site' | 'sensor' | 'uncertainty';
  /** Constants only: used when none is given; a constant without one is required. */
  default?: number;
  help?: string;
}

export type TransformKind = 'depth' | 'distance' | 'stopwatch' | 'collected' | 'pulses';

export interface MeasurementMethod {
  id: string;
  /** Bumped whenever the transform or a default changes, so old imports say which they used. */
  version: number;
  title: string;
  summary: string;
  /** The clock-time column. */
  time: MethodField;
  readings: readonly MethodField[];
  constants: readonly MethodField[];
  /** Whether a depth-to-volume geometry is needed. */
  geometry: boolean;
  output: { quantity: 'volume' | 'rate'; unit: string };
  transform: TransformKind;
  /** Where the uncertainty comes from, in words, for the worksheet and the inspector. */
  uncertaintyFrom: string;
}

const CLOCK: MethodField = {
  id: 't',
  label: 'Clock time',
  unit: 's',
  aliases: ['time', 't', 'clock'],
};

export const METHODS: readonly MeasurementMethod[] = [
  {
    id: 'ruler-clock',
    version: 1,
    title: 'Ruler and clock',
    summary: 'Read the water depth on a ruler fixed in the tank, at called-out clock times.',
    time: CLOCK,
    readings: [{ id: 'depth', label: 'Depth', unit: 'mm', aliases: ['level', 'ruler'] }],
    constants: [
      {
        id: 'resolution',
        label: 'Ruler marks every',
        unit: 'mm',
        group: 'uncertainty',
        default: 1,
      },
      {
        id: 'lag',
        label: 'Reading lag',
        unit: 's',
        group: 'uncertainty',
        default: 1,
        help: 'How late a reading can be after the time is called.',
      },
    ],
    geometry: true,
    output: { quantity: 'volume', unit: 'L' },
    transform: 'depth',
    uncertaintyFrom: 'Ruler resolution, and reading lag while the level moves',
  },
  {
    id: 'stopwatch',
    version: 1,
    title: 'Stopwatch',
    summary: 'Start at the flush, stop when the float valve shuts: the tank is full again then.',
    time: { ...CLOCK, label: 'Flush at' },
    readings: [{ id: 'refill', label: 'Refill time', unit: 's', aliases: ['stopwatch'] }],
    constants: [
      { id: 'full', label: 'Full volume', unit: 'L', group: 'site' },
      { id: 'reaction', label: 'Reaction time', unit: 's', group: 'uncertainty', default: 0.2 },
    ],
    geometry: false,
    output: { quantity: 'volume', unit: 'L' },
    transform: 'stopwatch',
    uncertaintyFrom: 'Reaction time, at start and stop',
  },
  {
    id: 'jug',
    version: 1,
    title: 'Jug or bucket',
    summary: 'Collect the inflow in a measuring jug over a timed interval.',
    time: { ...CLOCK, label: 'Started at' },
    readings: [
      { id: 'interval', label: 'For', unit: 's', aliases: ['duration'] },
      { id: 'collected', label: 'Collected', unit: 'L', aliases: ['volume', 'litres'] },
    ],
    constants: [
      { id: 'graduation', label: 'Jug marks every', unit: 'L', group: 'uncertainty', default: 0.1 },
      { id: 'timing', label: 'Timing error', unit: 's', group: 'uncertainty', default: 0.3 },
    ],
    geometry: false,
    output: { quantity: 'rate', unit: 'L/s' },
    transform: 'collected',
    uncertaintyFrom: 'Jug graduation and timing',
  },
  {
    id: 'ultrasonic',
    version: 1,
    title: 'Ultrasonic level',
    summary: 'A sensor above the water measures the distance down to its surface.',
    time: CLOCK,
    readings: [{ id: 'distance', label: 'Distance', unit: 'mm', aliases: ['range'] }],
    constants: [
      {
        id: 'mount',
        label: 'Sensor height above zero depth',
        unit: 'mm',
        group: 'site',
      },
      {
        id: 'offset',
        label: 'Sensor offset',
        unit: 'mm',
        group: 'sensor',
        default: 0,
        help: 'True distance = offset + gain × reading, from checking the sensor against a ruler.',
      },
      { id: 'gain', label: 'Sensor gain', unit: '1', group: 'sensor', default: 1 },
      {
        id: 'accuracy',
        label: 'Sensor accuracy',
        unit: 'mm',
        group: 'uncertainty',
        default: 5,
        help: 'A standard uncertainty: from the sensor’s datasheet, or its scatter against a ruler.',
      },
    ],
    geometry: true,
    output: { quantity: 'volume', unit: 'L' },
    transform: 'distance',
    uncertaintyFrom: 'Sensor specification and its calibration',
  },
  {
    id: 'flow-meter',
    version: 1,
    title: 'Flow meter',
    summary: 'A pulse flow meter in the supply line; count its pulses over each interval.',
    time: { ...CLOCK, label: 'Started at' },
    readings: [
      { id: 'interval', label: 'For', unit: 's', aliases: ['duration'] },
      { id: 'pulses', label: 'Pulses', unit: '{pulse}', aliases: ['count'] },
    ],
    constants: [
      {
        id: 'litresPerPulse',
        label: 'Meter constant',
        unit: 'mL/{pulse}',
        group: 'sensor',
        help: 'From the meter’s datasheet, or pulses counted while filling a jug.',
      },
      {
        id: 'constantError',
        label: 'Meter constant error',
        unit: '%',
        group: 'uncertainty',
        default: 3,
      },
    ],
    geometry: false,
    output: { quantity: 'rate', unit: 'L/s' },
    transform: 'pulses',
    uncertaintyFrom: 'The meter constant, and counting whole pulses',
  },
];

export function methodById(id: string): MeasurementMethod {
  const m = METHODS.find((x) => x.id === id);
  if (!m) throw new MethodError(`“${id}” is not a measurement method the studio knows.`);
  return m;
}

/** What an import or a worksheet entry gives a method. */
export interface MethodInput {
  /** Constants by id; missing ones take the method's default. */
  constants: Record<string, Quantity>;
  geometry?: TankGeometry;
  /** Units the readings were taken in, by column id (`t` for the clock), where not the default. */
  units?: Record<string, string>;
  /** Raw readings, one object per row, keyed by column id. */
  rows: readonly Record<string, number>[];
  /** The unit to write values in (default: the method's). */
  outputUnit?: string;
}

export interface MethodOutput {
  /** Seconds. */
  times: number[];
  values: number[];
  /** Standard uncertainty of each value, in `unit`. */
  sigma: number[];
  /** Standard uncertainty of each time, in seconds, where timing dominates. */
  timeSigma?: number[];
  unit: string;
}

const SQRT12 = Math.sqrt(12);
const SI: Record<string, Unit> = {
  m: { factor: 1, dim: { m: 1 } },
  s: { factor: 1, dim: { s: 1 } },
  m3: { factor: 1, dim: { m: 3 } },
  m2: { factor: 1, dim: { m: 2 } },
  one: { factor: 1, dim: {} },
  pulse: { factor: 1, dim: { '{pulse}': 1 } },
  m3PerPulse: { factor: 1, dim: { m: 3, '{pulse}': -1 } },
  m3PerS: { factor: 1, dim: { m: 3, s: -1 } },
};

/** The factor from `code` to `si`, or an error naming what was wrong. */
function factorTo(code: string, si: Unit, what: string): number {
  const p = parseUnit(code);
  if (!p.ok) throw new MethodError(`${what}: ${p.error}.`);
  const f = conversionFactor(p.unit, si);
  if (f === undefined) throw new MethodError(`${what}: “${code}” is the wrong kind of unit.`);
  return f;
}

/** The SI dimension each field is checked against, from its default unit. */
function siOf(code: string): Unit {
  const p = parseUnit(code);
  if (!p.ok) throw new MethodError(p.error);
  return { factor: 1, dim: p.unit.dim };
}

/** Constants with defaults filled in, in the units they were given. */
export function resolvedConstants(
  method: MeasurementMethod,
  given: Record<string, Quantity>
): Record<string, Quantity> {
  const out: Record<string, Quantity> = {};
  for (const c of method.constants) {
    const q = given[c.id];
    if (q) out[c.id] = { value: q.value, unit: q.unit };
    else if (c.default !== undefined) out[c.id] = { value: c.default, unit: c.unit };
  }
  return out;
}

/** Depth (m) → volume (m³), and its slope dV/dd (m²). */
function volumeOf(g: TankGeometry | undefined): (d: number) => { v: number; slope: number } {
  if (!g) throw new MethodError('This method needs the tank’s cross-section or a depth table.');
  if (g.kind === 'prism') {
    const a = g.area.value * factorTo(g.area.unit, SI.m2!, 'Cross-section');
    return (d) => ({ v: a * d, slope: a });
  }
  const fd = factorTo(g.depthUnit, SI.m!, 'Table depths');
  const fv = factorTo(g.volumeUnit, SI.m3!, 'Table volumes');
  const ds = g.depths.map((d) => d * fd);
  const vs = g.volumes.map((v) => v * fv);
  if (ds.length < 2 || ds.length !== vs.length)
    throw new MethodError('A depth table needs at least two depths, each with a volume.');
  for (let i = 1; i < ds.length; i++)
    if (!(ds[i]! > ds[i - 1]!)) throw new MethodError('A depth table’s depths must rise.');
  return (d) => {
    const i = ds.findIndex((x, j) => j > 0 && d <= x + 1e-12);
    if (d < ds[0]! - 1e-12 || i < 0)
      throw new MethodError(`A depth of ${d * 1000} mm is outside the depth table.`);
    const slope = (vs[i]! - vs[i - 1]!) / (ds[i]! - ds[i - 1]!);
    return { v: vs[i - 1]! + slope * (d - ds[i - 1]!), slope };
  };
}

/** Apply a method's transform to raw readings. */
export function applyMethod(method: MeasurementMethod, input: MethodInput): MethodOutput {
  const units = input.units ?? {};
  const consts = resolvedConstants(method, input.constants);
  const field = (id: string) =>
    [method.time, ...method.readings].find((f) => f.id === id) ??
    method.constants.find((f) => f.id === id)!;
  /** A constant in SI. */
  const k = (id: string): number => {
    const f = field(id);
    const q = consts[id];
    if (!q) throw new MethodError(`${f.label} (${id}) is needed for ${method.title}.`);
    return q.value * factorTo(q.unit, siOf(f.unit), `${f.label} (${id})`);
  };
  /** The factor taking column `id` from its entered unit to SI. */
  const colF: Record<string, number> = {};
  for (const f of [method.time, ...method.readings])
    colF[f.id] = factorTo(units[f.id] ?? f.unit, siOf(f.unit), f.label);
  const outUnit = input.outputUnit ?? method.output.unit;
  const outF = 1 / factorTo(outUnit, siOf(method.output.unit), `Output unit for ${method.title}`);

  const rows = input.rows.map((r, i) => {
    const o: Record<string, number> = {};
    for (const f of [method.time, ...method.readings]) {
      const v = r[f.id];
      if (v === undefined || !Number.isFinite(v))
        throw new MethodError(`Row ${i + 1}: no ${f.label.toLowerCase()} reading.`);
      o[f.id] = v * colF[f.id]!;
    }
    return o;
  });
  const t = rows.map((r) => r.t!);
  const positive = (id: string) =>
    rows.forEach((r, i) => {
      if (!(r[id]! > 0)) throw new MethodError(`Row ${i + 1}: the ${id} must be more than zero.`);
    });

  const out = (times: number[], vals: number[], sig: number[], timeSigma?: number[]) => ({
    times,
    values: vals.map((v) => v * outF),
    sigma: sig.map((v) => v * outF),
    ...(timeSigma ? { timeSigma } : {}),
    unit: outUnit,
  });

  switch (method.transform) {
    case 'depth':
    case 'distance': {
      const vol = volumeOf(input.geometry);
      let depth: number[];
      let ud: number[];
      if (method.transform === 'depth') {
        depth = rows.map((r) => r.depth!);
        const res = k('resolution') / SQRT12;
        const lag = k('lag');
        // The level's rate of change at each reading: central differences, one-sided at the ends.
        const slope = depth.map((_, i) => {
          const a = Math.max(0, i - 1);
          const b = Math.min(depth.length - 1, i + 1);
          return b > a ? (depth[b]! - depth[a]!) / (t[b]! - t[a]!) : 0;
        });
        ud = slope.map((s) => Math.hypot(res, lag * s));
      } else {
        const mount = k('mount');
        const off = k('offset');
        const gain = k('gain');
        const acc = k('accuracy');
        depth = rows.map((r) => mount - (off + gain * r.distance!));
        ud = rows.map(() => acc * Math.abs(gain));
      }
      const vs = depth.map(vol);
      return out(
        t,
        vs.map((x) => x.v),
        vs.map((x, i) => Math.abs(x.slope) * ud[i]!)
      );
    }
    case 'stopwatch': {
      const full = k('full');
      const r = k('reaction');
      return out(
        rows.map((x) => x.t! + x.refill!),
        rows.map(() => full),
        rows.map(() => 0),
        rows.map(() => r * Math.SQRT2)
      );
    }
    case 'collected': {
      positive('interval');
      const uv = k('graduation') / SQRT12;
      const ut = k('timing');
      const q = rows.map((x) => x.collected! / x.interval!);
      return out(
        rows.map((x) => x.t! + x.interval! / 2),
        q,
        rows.map((x, i) => Math.abs(q[i]!) * Math.hypot(uv / x.collected!, ut / x.interval!))
      );
    }
    case 'pulses': {
      positive('interval');
      const lpp = k('litresPerPulse');
      const rel = k('constantError');
      const q = rows.map((x) => (x.pulses! * lpp) / x.interval!);
      return out(
        rows.map((x) => x.t! + x.interval! / 2),
        q,
        rows.map((x, i) => Math.abs(q[i]!) * Math.hypot(rel, 1 / SQRT12 / x.pulses!))
      );
    }
  }
}

/** The unit a target node is measured in, if it has one. */
function targetUnit(m: StudioModel, target: string | null | undefined): string | undefined {
  const n = target ? m.nodes.find((x) => x.id === target) : undefined;
  const c = n?.carrier ? m.carriers?.find((x) => x.id === n.carrier) : undefined;
  return c && carrierUnit(c) ? c.unit : undefined;
}

/**
 * An observed series from raw readings: the method's transform applied,
 * written in the target's unit where it is the same kind, times in the run's
 * time unit (seconds when none is set), and the method recorded.
 */
export function observationFromReadings(
  model: StudioModel,
  method: MeasurementMethod,
  input: MethodInput & { target?: string | null; source?: string; name?: string }
): ObservationSeries {
  let outputUnit = input.outputUnit;
  if (!outputUnit) {
    const tu = targetUnit(model, input.target);
    const tp = tu ? parseUnit(tu) : undefined;
    const mp = parseUnit(method.output.unit);
    if (tu && tp?.ok && mp.ok && conversionFactor(mp.unit, tp.unit) !== undefined) outputUnit = tu;
  }
  const r = applyMethod(method, { ...input, ...(outputUnit ? { outputUnit } : {}) });
  const tf = timeUnitOf(model)?.factor ?? 1;
  const taken = new Set((model._observations ?? []).map((o) => o.id));
  const name = input.name ?? method.title;
  const provenance: MethodProvenance = {
    id: method.id,
    version: method.version,
    constants: resolvedConstants(method, input.constants),
    ...(input.geometry ? { geometry: structuredClone(input.geometry) } : {}),
    ...(input.units && Object.keys(input.units).length ? { units: { ...input.units } } : {}),
  };
  return {
    id: uniqueId(name, taken),
    name,
    target: input.target ?? null,
    times: r.times.map((x) => x / tf),
    values: r.values,
    unit: r.unit,
    ...(input.source ? { source: input.source } : {}),
    sigma: r.sigma,
    ...(r.timeSigma ? { timeSigma: r.timeSigma.map((x) => x / tf) } : {}),
    method: provenance,
  };
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

/** Unit in a heading: “Depth (cm)” or “depth [cm]”. */
function split(h: string): { name: string; unit?: string } {
  const m = /^(.*?)\s*[([]\s*([^()[\]]+?)\s*[)\]]\s*$/.exec(h);
  return m && m[1] ? { name: m[1], unit: m[2]! } : { name: h };
}

/** Raw readings from a CSV whose headings name the method's columns, with optional units. */
export function readingsFromCsv(
  method: MeasurementMethod,
  text: string
): { rows: Record<string, number>[]; units: Record<string, string> } {
  const { headers, rows } = parseCsv(text);
  const fields = [method.time, ...method.readings];
  const cols = headers.map((h) => {
    const { name, unit } = split(h);
    const f = fields.find((x) =>
      [x.id, x.label, ...(x.aliases ?? [])].some((a) => key(a) === key(name))
    );
    if (!f)
      throw new MethodError(
        `“${h}” is not a column of ${method.title}: expected ${fields.map((x) => x.label).join(', ')}.`
      );
    return { f, unit };
  });
  const units: Record<string, string> = {};
  for (const c of cols) if (c.unit) units[c.f.id] = c.unit;
  return {
    units,
    rows: rows.map((r, i) => {
      const o: Record<string, number> = {};
      cols.forEach((c, j) => {
        const s = (r[j] ?? '').trim();
        const v = Number(/^-?\d+,\d+$/.test(s) ? s.replace(',', '.') : s);
        if (s === '' || !Number.isFinite(v))
          throw new MethodError(`Row ${i + 2}: “${s}” under ${c.f.label} is not a number.`);
        o[c.f.id] = v;
      });
      return o;
    }),
  };
}
