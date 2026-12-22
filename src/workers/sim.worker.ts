/**
 * The `sim` worker (SPEC §4). Verifies the pinned kernel against its SHA-256
 * before instantiating it (NFR-KER-001) and runs models off the UI thread.
 * The API itself is in `sim-api.ts`, so a pool (#59) and Node benchmarks
 * serve the same methods.
 */
import wasmUrl from '../../vendor/gssk/gssk.wasm?url';
import pinJson from '../../vendor/gssk/GSSK_PIN.json' with { type: 'json' };
import { GsskKernel, type GsskPin } from '../sim/gssk.ts';
import { createSimApi } from './sim-api.ts';
import { expose, type Endpoint } from './rpc.ts';

const pin = pinJson as GsskPin;
let kernel: Promise<GsskKernel> | null = null;

function getKernel(): Promise<GsskKernel> {
  kernel ??= (async () => {
    const res = await fetch(wasmUrl);
    if (!res.ok) throw new Error(`gssk.wasm: HTTP ${res.status}`);
    return GsskKernel.load(await res.arrayBuffer(), pin);
  })();
  // A failed load is not cached, so a retry fetches again.
  kernel.catch(() => (kernel = null));
  return kernel;
}

const api = createSimApi(getKernel);

export type SimApi = typeof api;
export type { CalibrationProgress, RunProgress, ShapeProgress } from './sim-api.ts';

expose(api, self as unknown as Endpoint);
