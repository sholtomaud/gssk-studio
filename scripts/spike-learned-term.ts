/**
 * Issue #70 spike report: learn a missing outflow, name it with SINDy,
 * recalibrate it on the kernel. Prints what was recovered and how long each
 * stage took, for several noise seeds and for a control whose drawn model is
 * already complete (it should propose no new term). Not part of the app.
 *
 *   node scripts/spike-learned-term.ts
 */
import { readFileSync } from 'node:fs';
import { CalibrationSession, trajectories } from '../src/fit/calibrate.ts';
import { interpolate } from '../src/fit/stats.ts';
import { EXAMPLES } from '../src/model/examples/index.ts';
import { cloneModel, type StudioModel } from '../src/model/types.ts';
import { rng } from '../src/research/learned-term/mlp.ts';
import { integrate } from '../src/research/learned-term/ode.ts';
import { polynomialLibrary, stlsq } from '../src/research/learned-term/sindy.ts';
import { trainLearnedOutflow } from '../src/research/learned-term/train.ts';
import { GsskKernel, type GsskPin } from '../src/sim/gssk.ts';

const root = new URL('../', import.meta.url);
const buf = readFileSync(new URL('vendor/gssk/gssk.wasm', root));
const kernel = await GsskKernel.load(
  buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer,
  JSON.parse(readFileSync(new URL('vendor/gssk/GSSK_PIN.json', root), 'utf8')) as GsskPin
);

const INFLOW = 8;
const RELEASE = 0.05;
const TIMES = Array.from({ length: 51 }, (_, i) => i * 2);

function reduced(): StudioModel {
  const m = cloneModel(EXAMPLES[2]!.model);
  delete m._observations;
  m.nodes = m.nodes.filter((n) => n.id !== 'town');
  m.edges = m.edges.filter((e) => e.id !== 'supply');
  const r = m.nodes.find((n) => n.id === 'reservoir')!;
  r.value = 10;
  r.visual.capacity = 1000;
  m.edges.find((e) => e.id === 'release')!.params.k = RELEASE;
  return m;
}
function withEvaporation(m: StudioModel, k: number): StudioModel {
  const t = cloneModel(m);
  t.edges.push({
    id: 'evaporation',
    origin: 'reservoir',
    target: 'downstream',
    logic: 'interaction',
    params: { k, control_node: 'reservoir' },
  });
  return t;
}

const fmt = (x: number, d = 3) =>
  Math.abs(x) < 1e-3 && x !== 0 ? x.toExponential(d - 1) : x.toFixed(d);

for (const [evap, seeds] of [
  [0.0005, [70, 71, 72, 73, 74]],
  [0, [70, 71, 72]],
] as const) {
  console.log(
    `\nTrue model: release ${RELEASE}·S${evap ? ` + evaporation ${evap}·S²` : ' (drawn model complete)'}`
  );
  for (const seed of seeds) {
    const run = trajectories(kernel, withEvaporation(reduced(), evap), ['reservoir']);
    const r = rng(seed);
    const values = TIMES.map((t) => {
      const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
      return interpolate(run.times, run.series.get('reservoir')!, t) + 0.5 * z;
    });
    const m = reduced();
    m._observations = [{ id: 'g', name: 'gauge', target: 'reservoir', times: TIMES, values }];
    let t0 = performance.now();
    const base = new CalibrationSession(kernel, m, ['release']);
    while (!base.done) base.advance(0);
    const baseRmse = base.result().fits[0]!.after.rmse;
    const tBase = performance.now() - t0;
    t0 = performance.now();
    const tr = trainLearnedOutflow(
      { times: TIMES, values, inflow: INFLOW, s0: 10, dt: 0.1 },
      RELEASE
    );
    const tTrain = performance.now() - t0;
    t0 = performance.now();
    const xs = integrate((_t, y) => [INFLOW - tr.k * y[0]! - tr.g(y[0]!)], [10], 0, 0.1, TIMES).map(
      (y) => y[0]!
    );
    const xi = stlsq(
      polynomialLibrary(3, 'S'),
      xs,
      xs.map((s) => tr.k * s + tr.g(s)),
      0.1
    );
    const tSindy = performance.now() - t0;
    const terms = polynomialLibrary(3, 'S')
      .map((t, j) => (xi[j] ? `${fmt(xi[j]!)}·${t.name}` : ''))
      .filter(Boolean)
      .join(' + ');
    let final = '';
    let tRecal = 0;
    if (xi[2]) {
      t0 = performance.now();
      const p = withEvaporation(m, xi[2]!);
      p.edges.find((e) => e.id === 'release')!.params.k = xi[1] || RELEASE;
      const cal = new CalibrationSession(kernel, p, ['release', 'evaporation']);
      while (!cal.done) cal.advance(0);
      const c = cal.result();
      tRecal = performance.now() - t0;
      final = c.rates
        .map(
          (x) =>
            `${x.edgeId} ${fmt(x.after, 4)} [${x.interval ? x.interval.map((v) => fmt(v, 4)).join(', ') : '–'}]`
        )
        .join('; ');
      final += `; RMSE ${fmt(c.fits[0]!.after.rmse)}`;
    }
    console.log(
      `seed ${seed}: drawn-model RMSE ${fmt(baseRmse)} (${tBase.toFixed(0)} ms) | learned RMSE ${fmt(Math.sqrt(tr.sse / TIMES.length))} (${(tTrain / 1000).toFixed(1)} s) | SINDy: ${terms} (${tSindy.toFixed(0)} ms)${final ? ` | recalibrated: ${final} (${tRecal.toFixed(0)} ms)` : ''}`
    );
  }
}
