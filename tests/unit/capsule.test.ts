import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  buildCapsule,
  CAPSULE_FILE,
  CapsuleError,
  dataCsv,
  fitTableCsv,
  isZip,
  parseRun,
  readCapsule,
  runFileText,
  runId,
  stripTopFolder,
  type CapsuleInput,
} from '../../src/capsule/capsule.ts';
import { levelsChartSvg } from '../../src/capsule/figure.ts';
import {
  readCapsuleFolder,
  writeCapsuleFolder,
  type CapsuleDir,
} from '../../src/capsule/folder.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import { cloneModel, type StudioModel } from '../../src/model/types.ts';
import type { RunResult } from '../../src/sim/run.ts';
import { unzipFiles, zipFiles } from '../../src/store/zip.ts';
import { validate } from './json-schema.ts';

/** A synthetic model (NFR-PRIV-002): one tank draining to a sink, with made-up readings. */
const model: StudioModel = {
  metadata: { schema_version: 4, name: 'Drain', _time_unit: 'd' },
  config: { t_start: 0, t_end: 2, dt: 1, method: 'euler' },
  nodes: [
    { id: 'tank', type: 'storage', value: 10, visual: { x: 0, y: 0, label: 'Tank' } },
    { id: 'out', type: 'sink', value: 0, visual: { x: 100, y: 0, label: 'Out' } },
  ],
  edges: [{ id: 'leak', origin: 'tank', target: 'out', logic: 'linear', params: { k: 0.5 } }],
  _diagram: { boundaries: [] },
  _observations: [
    {
      id: 'gauge',
      name: 'Tank gauge, synthetic',
      target: 'tank',
      times: [0, 1, 2],
      values: [10, 5.2, 2.4],
      unit: 'kL',
    },
  ],
};

/** A synthetic run of it: Euler, k = 0.5, dt = 1, so the tank halves each step. */
async function syntheticRun(m: StudioModel): Promise<RunResult> {
  return {
    manifest: {
      kernelVersion: '5.3.0',
      kernelSha256: 'a'.repeat(64),
      modelHash: await kernelHash(m),
      method: 'euler',
      t_start: 0,
      t_end: 2,
      dt: 1,
      steps: 2,
      samples: 3,
      seed: '42',
      assumedInputs: 0,
      rk4FallbackSteps: 0,
      stepsTaken: 2,
    },
    times: new Float64Array([0, 1, 2]),
    nodes: [
      {
        id: 'tank',
        label: 'Tank',
        type: 'storage',
        holdsState: true,
        column: 0,
        values: new Float64Array([10, 5, 2.5]),
      },
      {
        id: 'out',
        label: 'Out',
        type: 'sink',
        holdsState: true,
        column: 1,
        values: new Float64Array([0, 5, 7.5]),
      },
    ],
    flows: [
      {
        id: 'leak',
        origin: 'tank',
        target: 'out',
        sensed: false,
        values: new Float64Array([5, 2.5, 1.25]),
        total: new Float64Array([0, 3.75, 5.625]),
      },
    ],
    final: { tank: 2.5, out: 7.5 },
    diagnostics: {
      solverConfident: true,
      fallbackSteps: 0,
      firstFallbackT: null,
      fallbackSpans: [],
      blowUp: null,
      maxConservationError: 1e-15,
    },
    elapsedMs: 3,
  };
}

async function input(): Promise<CapsuleInput> {
  return {
    id: '0b7e3c8e-6d1a-4f5e-9a51-3b0f7d2c9e11',
    title: 'Drain',
    licence: 'CC-BY-4.0',
    created: '2026-12-21T00:00:00.000Z',
    authors: [{ name: 'A. Person', kind: 'person' }],
    generator: { name: 'gssk-studio', version: '0.1.0' },
    kernel: { version: '5.3.0', sha256: 'a'.repeat(64) },
    model,
    energese: "import * as ener from 'energese';\n",
    runs: [await syntheticRun(model)],
    figures: [{ path: 'figures/diagram.svg', bytes: new TextEncoder().encode('<svg/>') }],
  };
}

const schema = JSON.parse(
  readFileSync(new URL('../../public/schemas/capsule-v1.schema.json', import.meta.url), 'utf8')
) as Record<string, unknown>;

const text = (b: Uint8Array | undefined) => new TextDecoder().decode(b);
const manifestOf = (files: Map<string, Uint8Array>) =>
  JSON.parse(text(files.get(CAPSULE_FILE))) as Record<string, unknown> & {
    files: { path: string; sha256: string; bytes: number; role: string }[];
    runs: { id: string; file: string; figures: string[]; tables: string[] }[];
    model: { file: string; hash: string };
  };

describe('model capsule (issue #95)', () => {
  it('lays out the model, code, data, runs, figures and tables', async () => {
    const files = await buildCapsule(await input());
    const id = await runId((await syntheticRun(model)).manifest);
    expect([...files.keys()].sort()).toEqual(
      [
        'capsule.json',
        'data/gauge.csv',
        'figures/diagram.svg',
        `figures/${id}-levels.svg`,
        'model.energese.ts',
        'model.gssk.json',
        `runs/${id}.json`,
        `tables/${id}-fit.csv`,
      ].sort()
    );
  });

  it('lists every file with its SHA-256 and size, and the model hash', async () => {
    const files = await buildCapsule(await input());
    const m = manifestOf(files);
    expect(m.files.map((f) => f.path)).toEqual(
      [...files.keys()].filter((p) => p !== CAPSULE_FILE).sort()
    );
    const tank = m.files.find((f) => f.path === 'model.gssk.json')!;
    expect(tank.role).toBe('model');
    expect(tank.bytes).toBe(files.get('model.gssk.json')!.length);
    expect(tank.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(m.model).toEqual({ file: 'model.gssk.json', hash: await kernelHash(model) });
    expect(m.runs[0]!.figures).toEqual([`figures/${m.runs[0]!.id}-levels.svg`]);
    expect(m.runs[0]!.tables).toEqual([`tables/${m.runs[0]!.id}-fit.csv`]);
  });

  it('writes a capsule.json that the published JSON Schema accepts', async () => {
    const m = manifestOf(await buildCapsule(await input()));
    expect(validate(schema, m)).toEqual([]);
    expect(m.$schema).toBe(
      'https://sholtomaud.github.io/gssk-studio/schemas/capsule-v1.schema.json'
    );
  });

  it('the schema refuses a capsule.json that lacks a hash or has a bad one', async () => {
    const m = manifestOf(await buildCapsule(await input()));
    const noHash = structuredClone(m);
    delete (noHash.files[0] as Partial<(typeof m.files)[0]>).sha256;
    expect(validate(schema, noHash).join('\n')).toMatch(/sha256/);
    const bad = structuredClone(m);
    bad.files[0]!.sha256 = 'not-a-hash';
    expect(validate(schema, bad).join('\n')).toMatch(/sha256/);
  });

  it('round trip: reading and re-building gives every file back byte for byte', async () => {
    const first = await buildCapsule(await input());
    const read = await readCapsule(first);
    expect(await kernelHash(read.model)).toBe(await kernelHash(model));
    const again = await buildCapsule({
      ...(await input()),
      model: read.model,
      energese: read.energese,
      runs: read.runs,
      figures: read.figures,
    });
    expect([...again.keys()].sort()).toEqual([...first.keys()].sort());
    for (const [path, bytes] of first) expect(text(again.get(path)), path).toBe(text(bytes));
  });

  it('keeps run results exactly, as doubles', async () => {
    const run = await syntheticRun(model);
    run.nodes[0]!.values = new Float64Array([0.1 + 0.2, 1 / 3, Math.PI]);
    const back = parseRun(runFileText(run));
    expect(Array.from(back.nodes[0]!.values)).toEqual([0.1 + 0.2, 1 / 3, Math.PI]);
    expect(back.nodes[0]!.values).toBeInstanceOf(Float64Array);
    expect(back.manifest).toEqual(run.manifest);
    expect(runFileText(back)).toBe(runFileText(run));
  });

  it('refuses a file whose hash does not match, and names it', async () => {
    const files = await buildCapsule(await input());
    files.set('data/gauge.csv', new TextEncoder().encode('time,x\n0,999\n'));
    await expect(readCapsule(files)).rejects.toThrow(CapsuleError);
    await expect(readCapsule(files)).rejects.toThrow(/data\/gauge\.csv/);
  });

  it('refuses a missing file, and names it', async () => {
    const files = await buildCapsule(await input());
    const run = [...files.keys()].find((p) => p.startsWith('runs/'))!;
    files.delete(run);
    await expect(readCapsule(files)).rejects.toThrow(run);
  });

  it('refuses a model whose kernel hash differs from the one recorded', async () => {
    const files = await buildCapsule(await input());
    const m = manifestOf(files);
    m.model.hash = 'b'.repeat(64);
    files.set(CAPSULE_FILE, new TextEncoder().encode(JSON.stringify(m)));
    await expect(readCapsule(files)).rejects.toThrow(/model hash/i);
  });

  it('refuses something that is not a capsule', async () => {
    await expect(readCapsule(new Map())).rejects.toThrow(/capsule\.json/);
    const files = new Map([[CAPSULE_FILE, new TextEncoder().encode('{"format":"other"}')]]);
    await expect(readCapsule(files)).rejects.toThrow(CapsuleError);
  });

  it('refuses a path that would leave the capsule folder', async () => {
    const files = await buildCapsule(await input());
    const m = manifestOf(files);
    m.files[0]!.path = '../escape.txt';
    files.set(CAPSULE_FILE, new TextEncoder().encode(JSON.stringify(m)));
    await expect(readCapsule(files)).rejects.toThrow(/escape/);
  });

  it('a capsule without runs or observations is still a capsule', async () => {
    const bare = cloneModel(model);
    delete bare._observations;
    const files = await buildCapsule({ ...(await input()), model: bare, runs: [], figures: [] });
    expect([...files.keys()].sort()).toEqual([
      'capsule.json',
      'model.energese.ts',
      'model.gssk.json',
    ]);
    const read = await readCapsule(files);
    expect(read.runs).toEqual([]);
    expect(validate(schema, manifestOf(files))).toEqual([]);
  });

  it('leaves out a run of another model, rather than misfiling it', async () => {
    const other = cloneModel(model);
    other.edges[0]!.params.k = 0.9;
    const run = await syntheticRun(other);
    await expect(buildCapsule({ ...(await input()), runs: [run] })).rejects.toThrow(
      /another model/
    );
  });
});

describe('capsule contents', () => {
  it('writes an observed series as CSV with its unit in the heading', () => {
    expect(dataCsv(model._observations![0]!)).toBe(
      'time,"Tank gauge, synthetic [kL]"\n0,10\n1,5.2\n2,2.4\n'
    );
  });

  it('writes the fit statistics of a run against each mapped series (FR-FIT-001)', async () => {
    const csv = fitTableCsv(model, await syntheticRun(model)) ?? '';
    const [head, row] = csv.trim().split('\n');
    expect(head).toBe('series,target,n,excluded,rmse,mae,bias,r2,nse,kge');
    expect(row!.split(',').slice(0, 4)).toEqual(['gauge', 'tank', '3', '0']);
    const rmse = Math.sqrt((0 + 0.2 ** 2 + 0.1 ** 2) / 3);
    expect(Number(row!.split(',')[4])).toBeCloseTo(rmse, 12);
  });

  it('has no fit table without mapped observations', async () => {
    const bare = cloneModel(model);
    bare._observations![0]!.target = null;
    expect(fitTableCsv(bare, await syntheticRun(bare))).toBeNull();
  });

  it('draws a run’s levels as a standalone SVG, labels as text not markup', async () => {
    const run = await syntheticRun(model);
    run.nodes[0]!.label = '<b>Tank</b> & co';
    const svg = levelsChartSvg(run, 'd');
    expect(svg).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<svg /);
    expect(svg).toContain('&lt;b&gt;Tank&lt;/b&gt; &amp; co');
    expect(svg).not.toContain('<b>');
    expect(svg).not.toContain('var(--');
    expect(svg.match(/<path class="series"/g)).toHaveLength(2);
    expect(svg).toContain('time (d)');
  });
});

describe('zip and folder', () => {
  it('zips binary and text files and reads them back', async () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 255, 13, 10]);
    const zip = zipFiles([
      { name: 'a/b.png', bytes: png },
      { name: 'c.txt', text: 'héllo' },
    ]);
    const back = await unzipFiles(zip);
    expect(Array.from(back.get('a/b.png')!)).toEqual(Array.from(png));
    expect(text(back.get('c.txt'))).toBe('héllo');
  });

  it('reads a deflated zip, as other tools write', async () => {
    // `printf 'hello hello hello' > h.txt && zip -9 h.zip h.txt`, as bytes.
    const deflated = await deflateRaw(new TextEncoder().encode('hello hello hello'));
    const zip = handZip('h.txt', deflated, 17, 8, crcOf('hello hello hello'));
    const back = await unzipFiles(zip);
    expect(text(back.get('h.txt'))).toBe('hello hello hello');
  });

  it('refuses a corrupt zip', async () => {
    await expect(unzipFiles(new Uint8Array([1, 2, 3]))).rejects.toThrow(/zip/i);
  });

  it('a capsule zip opens as the same capsule', async () => {
    const files = await buildCapsule(await input());
    const zip = zipFiles([...files].map(([name, bytes]) => ({ name, bytes })));
    const read = await readCapsule(await unzipFiles(zip));
    expect(read.manifest.title).toBe('Drain');
  });

  it('writes a capsule into a folder and reads it back', async () => {
    const files = await buildCapsule(await input());
    const dir = new MemDir('drain');
    await writeCapsuleFolder(dir, files);
    expect([...dir.dirs.keys()].sort()).toEqual(['data', 'figures', 'runs', 'tables']);
    const back = await readCapsuleFolder(dir);
    expect([...back.keys()].sort()).toEqual([...files.keys()].sort());
    const read = await readCapsule(back);
    expect(read.runs).toHaveLength(1);
  });
});

/** An in-memory folder shaped like a File System Access directory handle. */
class MemDir implements CapsuleDir {
  readonly kind = 'directory' as const;
  readonly name: string;
  readonly dirs = new Map<string, MemDir>();
  readonly files = new Map<string, Uint8Array>();
  constructor(name: string) {
    this.name = name;
  }
  async getDirectoryHandle(name: string, o?: { create?: boolean }): Promise<MemDir> {
    let d = this.dirs.get(name);
    if (!d) {
      if (!o?.create) throw new DOMException(name, 'NotFoundError');
      d = new MemDir(name);
      this.dirs.set(name, d);
    }
    return d;
  }
  async getFileHandle(name: string) {
    const files = this.files;
    return {
      kind: 'file' as const,
      name,
      async getFile() {
        const b = files.get(name) ?? new Uint8Array();
        return { arrayBuffer: async () => b.slice().buffer };
      },
      async createWritable() {
        const parts: Uint8Array[] = [];
        return {
          async write(data: Uint8Array) {
            parts.push(data);
          },
          async close() {
            files.set(name, new Uint8Array(parts.flatMap((p) => Array.from(p))));
          },
        };
      },
    };
  }
  async *entries(): AsyncIterable<[string, MemDir | Awaited<ReturnType<MemDir['getFileHandle']>>]> {
    for (const [n, d] of this.dirs) yield [n, d];
    for (const n of this.files.keys()) yield [n, await this.getFileHandle(n)];
  }
}

async function deflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const s = new Blob([bytes as BlobPart])
    .stream()
    .pipeThrough(new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

function crcOf(s: string): number {
  let c = 0xffffffff;
  for (const b of new TextEncoder().encode(s)) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

/** A one-file zip with a given method, written by hand. */
function handZip(name: string, data: Uint8Array, size: number, method: number, crc: number) {
  const n = new TextEncoder().encode(name);
  const local = new Uint8Array(30 + n.length);
  const lv = new DataView(local.buffer);
  lv.setUint32(0, 0x04034b50, true);
  lv.setUint16(4, 20, true);
  lv.setUint16(8, method, true);
  lv.setUint32(14, crc, true);
  lv.setUint32(18, data.length, true);
  lv.setUint32(22, size, true);
  lv.setUint16(26, n.length, true);
  local.set(n, 30);
  const cd = new Uint8Array(46 + n.length);
  const cv = new DataView(cd.buffer);
  cv.setUint32(0, 0x02014b50, true);
  cv.setUint16(4, 20, true);
  cv.setUint16(6, 20, true);
  cv.setUint16(10, method, true);
  cv.setUint32(16, crc, true);
  cv.setUint32(20, data.length, true);
  cv.setUint32(24, size, true);
  cv.setUint16(28, n.length, true);
  cv.setUint32(42, 0, true);
  cd.set(n, 46);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, 1, true);
  ev.setUint16(10, 1, true);
  ev.setUint32(12, cd.length, true);
  ev.setUint32(16, local.length + data.length, true);
  const out = new Uint8Array(local.length + data.length + cd.length + end.length);
  out.set(local, 0);
  out.set(data, local.length);
  out.set(cd, local.length + data.length);
  out.set(end, local.length + data.length + cd.length);
  return out;
}

describe('opening a capsule zip', () => {
  it('takes off the one top folder the export writes', () => {
    const b = new Uint8Array([1]);
    const files = new Map([
      ['drain/capsule.json', b],
      ['drain/runs/r.json', b],
    ]);
    expect([...stripTopFolder(files).keys()]).toEqual(['capsule.json', 'runs/r.json']);
    const flat = new Map([
      ['capsule.json', b],
      ['runs/r.json', b],
    ]);
    expect(stripTopFolder(flat)).toBe(flat);
  });

  it('knows a zip by its first bytes', () => {
    expect(isZip(zipFiles([{ name: 'a', text: 'b' }]))).toBe(true);
    expect(isZip(new TextEncoder().encode('{"nodes":[]}'))).toBe(false);
  });
});
