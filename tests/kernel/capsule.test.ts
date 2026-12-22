import { beforeAll, describe, expect, it } from 'vitest';
import { buildCapsule, readCapsule, runFileText } from '../../src/capsule/capsule.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import { cloneModel } from '../../src/model/types.ts';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { runModel } from '../../src/sim/run.ts';
import { unzipFiles, zipFiles } from '../../src/store/zip.ts';
import { loadKernel, pin } from './helpers.ts';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

describe('a capsule of a real run (issue #95)', () => {
  it('round trips the Reservoir example through a zip, results byte for byte', async () => {
    const model = cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model);
    const run = await runModel(kernel, model);
    const input = {
      id: '1c9b1e0e-2f43-4b8e-8f0e-6a3d5b2c7d10',
      title: model.metadata.name,
      licence: 'CC-BY-4.0',
      created: '2026-12-21T00:00:00.000Z',
      generator: { name: 'gssk-studio', version: '0.1.0' },
      kernel: { version: pin.version, sha256: pin.sha256['gssk.wasm']! },
      model,
      runs: [run],
    };
    const files = await buildCapsule(input);
    const zip = zipFiles([...files].map(([name, bytes]) => ({ name, bytes })));
    const read = await readCapsule(await unzipFiles(zip));

    expect(await kernelHash(read.model)).toBe(run.manifest.modelHash);
    expect(runFileText(read.runs[0]!)).toBe(runFileText(run));
    // Re-running the capsule's model on the pinned kernel repeats the recorded results (R3).
    const again = await runModel(kernel, read.model);
    expect(Array.from(again.nodes[1]!.values)).toEqual(Array.from(read.runs[0]!.nodes[1]!.values));

    const rebuilt = await buildCapsule({ ...input, model: read.model, runs: read.runs });
    for (const [path, bytes] of files) expect(rebuilt.get(path), path).toEqual(bytes);
    expect([...files.keys()].some((p) => /^tables\/run-[0-9a-f]{12}-fit\.csv$/.test(p))).toBe(true);
  });
});
