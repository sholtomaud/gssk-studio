/**
 * Device data (issue #103): the device record, the one line protocol every
 * transport speaks, the stream's files in the backup folder, the SD-card
 * import through the measurement method's transform, and provenance.
 */
import { describe, expect, it } from 'vitest';
import {
  deviceDirName,
  deviceRef,
  normaliseDevice,
  parseDeviceRef,
  transformReading,
  type DeviceRecord,
} from '../../src/devices/record.ts';
import { createLineFramer, parseLine, toReadings } from '../../src/devices/protocol.ts';
import {
  STREAM_HEADER,
  appendReadings,
  dayFileName,
  parseStreamCsv,
  readStream,
  streamCsv,
  type StreamDir,
  type StreamFile,
} from '../../src/devices/stream-files.ts';
import { deviceObservation, streamsOf } from '../../src/devices/observations.ts';
import { simulatedLines } from '../../src/devices/simulated.ts';
import { normaliseModel } from '../../src/model/io.ts';
import { emptyModel } from '../../src/model/types.ts';

const ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

const device = (over: Partial<DeviceRecord> = {}): DeviceRecord => ({
  id: ID,
  name: 'Cistern gauge',
  firmware: { version: '1.2.0', hash: 'ab12cd34' },
  sensor: { model: 'HC-SR04', quantity: 'water depth', unit: 'cm' },
  method: {
    name: 'Ultrasonic distance to depth',
    rawUnit: 'mm',
    gain: -0.1,
    offset: 40,
    calibration: 'Against a ruler, 2026-12-01',
  },
  sampleRateHz: 1,
  createdAt: '2026-12-21T00:00:00.000Z',
  ...over,
});

/** An in-memory folder with the File System Access calls the stream uses. */
class FakeDir implements StreamDir {
  readonly kind = 'directory' as const;
  readonly dirs = new Map<string, FakeDir>();
  readonly files = new Map<string, string>();
  readonly name: string;
  writes = 0;
  constructor(name: string) {
    this.name = name;
  }
  async getDirectoryHandle(name: string, o?: { create?: boolean }): Promise<FakeDir> {
    let d = this.dirs.get(name);
    if (!d) {
      if (!o?.create) throw new DOMException(name, 'NotFoundError');
      d = new FakeDir(name);
      this.dirs.set(name, d);
    }
    return d;
  }
  async getFileHandle(name: string, o?: { create?: boolean }): Promise<StreamFile> {
    if (!this.files.has(name) && !o?.create) throw new DOMException(name, 'NotFoundError');
    if (!this.files.has(name)) this.files.set(name, '');
    const files = this.files;
    const dir = this;
    return {
      kind: 'file',
      name,
      async getFile() {
        const text = files.get(name) ?? '';
        return { text: async () => text, size: new TextEncoder().encode(text).length };
      },
      async createWritable(opts?: { keepExistingData?: boolean }) {
        let pending = opts?.keepExistingData ? (files.get(name) ?? '') : '';
        let at = new TextEncoder().encode(pending).length;
        return {
          async seek(p: number) {
            at = p;
          },
          async write(data: string) {
            const bytes = new TextEncoder().encode(pending);
            const head = new TextDecoder().decode(bytes.slice(0, at));
            pending = head + data;
            at += new TextEncoder().encode(data).length;
          },
          async close() {
            dir.writes++;
            files.set(name, pending);
          },
        };
      },
    };
  }
  async *entries(): AsyncIterable<[string, FakeDir | StreamFile]> {
    for (const [n, d] of this.dirs) yield [n, d];
    for (const n of this.files.keys()) yield [n, await this.getFileHandle(n)];
  }
}

describe('device record (issue #103)', () => {
  it('keeps a well-formed record and refuses one without a sensor unit', () => {
    expect(normaliseDevice(device())).toEqual(device());
    expect(() => normaliseDevice({ ...device(), sensor: { model: 'x', quantity: 'y' } })).toThrow(
      /unit/
    );
    expect(() => normaliseDevice({ ...device(), sampleRateHz: 0 })).toThrow(/sample rate/);
    expect(() =>
      normaliseDevice({ ...device(), method: { ...device().method, gain: 'x' } })
    ).toThrow(/gain/);
  });

  it('names its folder by slug and id, so a rename keeps the same files', () => {
    expect(deviceDirName(device())).toBe(`cistern-gauge-${ID}`);
  });

  it('turns a raw reading into the measured quantity by the method’s transform', () => {
    // 150 mm to the water surface: 40 − 0.1 × 150 = 25 cm deep.
    expect(transformReading(device().method, 150)).toBeCloseTo(25);
  });

  it('round-trips the reference a mark or a series carries', () => {
    const ref = deviceRef(device());
    expect(parseDeviceRef(JSON.parse(JSON.stringify(ref)))).toEqual(ref);
    expect(parseDeviceRef({ id: ID })).toBeUndefined();
  });
});

describe('line protocol (issue #103)', () => {
  it('reads `t,value,unit`, `t,value` and JSON lines', () => {
    expect(parseLine('1.5,150,mm')).toEqual({ ok: true, line: { t: 1.5, value: 150, unit: 'mm' } });
    expect(parseLine(' 2 , 151 ')).toEqual({ ok: true, line: { t: 2, value: 151 } });
    expect(parseLine('{"t":3,"value":152,"unit":"mm"}')).toEqual({
      ok: true,
      line: { t: 3, value: 152, unit: 'mm' },
    });
    expect(parseLine('{"t":4,"v":153}')).toEqual({ ok: true, line: { t: 4, value: 153 } });
  });

  it('skips blank lines, comments and a heading row', () => {
    expect(parseLine('')).toBeNull();
    expect(parseLine('# gssk-device 1.2.0')).toBeNull();
    expect(parseLine('t,value,unit')).toBeNull();
  });

  it('says what is wrong with a bad line', () => {
    expect(parseLine('abc,1')).toEqual({ ok: false, error: expect.stringMatching(/time/) });
    expect(parseLine('1,abc')).toEqual({ ok: false, error: expect.stringMatching(/value/) });
    expect(parseLine('{"t":1}')).toEqual({ ok: false, error: expect.stringMatching(/value/) });
    expect(parseLine('{broken')).toEqual({ ok: false, error: expect.stringMatching(/JSON/) });
  });

  it('frames lines across chunks, bytes and CRLF, as a transport delivers them', () => {
    const f = createLineFramer();
    const enc = new TextEncoder();
    expect(f.push(enc.encode('1,15'))).toEqual([]);
    expect(f.push('0,mm\r\n2,1')).toEqual(['1,150,mm']);
    // A multi-byte character split between two chunks.
    const bytes = enc.encode('51,µm\n');
    expect(f.push(bytes.slice(0, 4))).toEqual([]);
    expect(f.push(bytes.slice(4))).toEqual(['2,151,µm']);
    expect(f.flush()).toEqual([]);
    f.push('3,152');
    expect(f.flush()).toEqual(['3,152']);
  });

  it('drops a runaway line instead of growing without bound', () => {
    const f = createLineFramer(16);
    expect(f.push('x'.repeat(40))).toEqual([]);
    expect(f.push('\n1,2\n')).toEqual(['1,2']);
    expect(f.dropped).toBe(1);
  });

  it('turns lines into readings: transformed, stamped, with errors counted', () => {
    const at = new Date('2026-12-21T10:00:00Z');
    const { readings, errors } = toReadings(device(), ['1,150,mm', 'bad', '2,140'], at);
    expect(errors).toHaveLength(1);
    expect(readings).toEqual([
      { time: '2026-12-21T10:00:00.000Z', t: 1, reading: 150, value: 25, unit: 'cm' },
      { time: '2026-12-21T10:00:00.000Z', t: 2, reading: 140, value: 26, unit: 'cm' },
    ]);
  });
});

describe('stream files (issue #103, FR-LIB-003)', () => {
  const r = (time: string, t: number, reading: number) => ({
    time,
    t,
    reading,
    value: transformReading(device().method, reading),
    unit: 'cm',
  });

  it('files readings by UTC day under data/<device>/', () => {
    expect(dayFileName('2026-12-21T23:59:59.000Z')).toBe('2026-12-21.csv');
    expect(streamCsv([r('2026-12-21T10:00:00.000Z', 1, 150)])).toBe(
      `${STREAM_HEADER}\n2026-12-21T10:00:00.000Z,1,150,25,cm\n`
    );
  });

  it('appends chunks to the day’s file, writing the heading once, and reads them back', async () => {
    const root = new FakeDir('backup');
    await appendReadings(root, device(), [
      r('2026-12-21T23:59:58.000Z', 1, 150),
      r('2026-12-21T23:59:59.000Z', 2, 149),
    ]);
    await appendReadings(root, device(), [r('2026-12-22T00:00:00.000Z', 3, 148)]);
    await appendReadings(root, device(), [r('2026-12-22T00:00:01.000Z', 4, 147)]);
    const dir = root.dirs.get('data')!.dirs.get(deviceDirName(device()))!;
    expect([...dir.files.keys()].sort()).toEqual(['2026-12-21.csv', '2026-12-22.csv']);
    expect(dir.files.get('2026-12-22.csv')).toBe(
      `${STREAM_HEADER}\n2026-12-22T00:00:00.000Z,3,148,25.2,cm\n2026-12-22T00:00:01.000Z,4,147,25.3,cm\n`
    );
    const back = await readStream(root, device());
    expect(back.map((x) => x.t)).toEqual([1, 2, 3, 4]);
    expect(back[3]!.value).toBeCloseTo(25.3);
  });

  it('reads nothing for a device the folder has no data for', async () => {
    expect(await readStream(new FakeDir('empty'), device())).toEqual([]);
  });

  it('imports an SD card’s CSV through the measurement method’s transform', () => {
    const sd = '# written by the cistern gauge\nt,value,unit\n0,400,mm\n1,350,mm\n2,,mm\n';
    const { readings, errors } = parseStreamCsv(sd, device(), new Date('2026-12-20T08:00:00Z'));
    expect(errors).toEqual(['Row 5: no value.']);
    expect(readings.map((x) => [x.t, x.reading, x.value])).toEqual([
      [0, 400, 0],
      [1, 350, 5],
    ]);
    // No wall-clock time on the card: stamped with the import's start.
    expect(readings[0]!.time).toBe('2026-12-20T08:00:00.000Z');
  });

  it('re-imports its own files, re-deriving the value from the raw reading', () => {
    const own = `${STREAM_HEADER}\n2026-12-21T10:00:00.000Z,1,150,999,cm\n`;
    const { readings } = parseStreamCsv(own, device(), new Date());
    expect(readings).toEqual([
      { time: '2026-12-21T10:00:00.000Z', t: 1, reading: 150, value: 25, unit: 'cm' },
    ]);
  });

  it('refuses a file with no time column', () => {
    expect(() => parseStreamCsv('a,b\n1,2\n', device(), new Date())).toThrow(/time/);
  });
});

describe('provenance and run manifest (issue #103, NFR-HON-001)', () => {
  const readings = [0, 1, 2].map((t) => ({
    time: '2026-12-21T10:00:00.000Z',
    t,
    reading: 150 - t,
    value: 25 + t / 10,
    unit: 'cm',
  }));

  it('makes an observation series that carries its device record', () => {
    const m = emptyModel();
    const o = deviceObservation(m, device(), readings, 'tank');
    expect(o.times).toEqual([0, 1, 2]);
    expect(o.values).toEqual([25, 25.1, 25.2]);
    expect(o.unit).toBe('cm');
    expect(o.device).toEqual(deviceRef(device()));
    expect(o.source).toBe('device: Cistern gauge');
  });

  it('keeps the device on a saved and reloaded model, and lists it as a stream', () => {
    const m = emptyModel();
    m._observations = [deviceObservation(m, device(), readings, null)];
    m._provenance = {
      'node:tank:value': { by: 'device', at: '2026-12-21T10:00:00Z', device: deviceRef(device()) },
    };
    const { model } = normaliseModel(JSON.parse(JSON.stringify(m)));
    expect(model._observations?.[0]?.device).toEqual(deviceRef(device()));
    expect(streamsOf(model)).toEqual([
      {
        series: model._observations![0]!.id,
        device: ID,
        name: 'Cistern gauge',
        firmware: '1.2.0',
        firmwareHash: 'ab12cd34',
        method: 'Ultrasonic distance to depth',
        points: 3,
      },
    ]);
  });

  it('lists no streams for a model without device data', () => {
    expect(streamsOf(emptyModel())).toEqual([]);
  });
});

describe('simulated device (issue #103)', () => {
  it('is deterministic for a seed (NFR-DET-001) and speaks the line protocol', () => {
    const a = simulatedLines(7, 0, 5);
    expect(simulatedLines(7, 0, 5)).toEqual(a);
    expect(simulatedLines(8, 0, 5)).not.toEqual(a);
    expect(a.every((l) => parseLine(l)?.ok)).toBe(true);
    expect(parseLine(a[2]!)).toMatchObject({ ok: true, line: { t: 2, unit: 'mm' } });
  });
});

describe('input origin of a device-bound symbol (issue #103)', () => {
  it('reads as real data from the named device', async () => {
    const { inputOrigin } = await import('../../src/model/input-origin.ts');
    const m = emptyModel();
    m.nodes.push({
      id: 'tank',
      type: 'storage',
      value: 0,
      visual: { x: 0, y: 0 },
    } as unknown as (typeof m.nodes)[number]);
    m._provenance = {
      'node:tank:value': { by: 'device', at: '2026-12-21T10:00:00Z', device: deviceRef(device()) },
    };
    const o = inputOrigin(m, m.nodes[0]!);
    expect(o?.kind).toBe('data');
    expect(o?.detail).toBe(
      'value: water depth from device Cistern gauge (firmware 1.2.0, Ultrasonic distance to depth), read 2026-12-21 10:00 UTC'
    );
  });
});
