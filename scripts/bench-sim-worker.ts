/** A Node worker thread serving the sim API, for `bench-pool.ts` (#59). */
import { readFileSync } from 'node:fs';
import { parentPort } from 'node:worker_threads';
import { GsskKernel, type GsskPin } from '../src/sim/gssk.ts';
import { expose, type Endpoint } from '../src/workers/rpc.ts';
import { createSimApi } from '../src/workers/sim-api.ts';

const root = new URL('../', import.meta.url);
const pin = JSON.parse(readFileSync(new URL('vendor/gssk/GSSK_PIN.json', root), 'utf8')) as GsskPin;
const buf = readFileSync(new URL('vendor/gssk/gssk.wasm', root));
const kernel = GsskKernel.load(
  buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer,
  pin
);
const port = parentPort!;
expose(
  createSimApi(() => kernel),
  {
    postMessage: (m) => port.postMessage(m),
    addEventListener: (_t, l) => port.on('message', (data) => l({ data } as MessageEvent)),
  } satisfies Endpoint
);
