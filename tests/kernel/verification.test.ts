/**
 * Verification: does the pinned kernel solve the equations it says it solves?
 *
 * Every case here has an answer that does not come from the kernel: a closed-form
 * solution, a quantity the equations conserve, or an independent solver
 * (docs/verification/reference-solution.py, SciPy DOP853 at 1e-13). None of it
 * needs real-world data; that is validation, and the cistern example does it.
 * See docs/verification/README.md for what each case proves.
 *
 * Where the kernel falls short, the test pins what it does today and names the
 * request in SPEC §17 (K-15, K-16), so it fails when the kernel changes.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { GsskKernel } from '../../src/sim/gssk.ts';
import { loadKernel } from './helpers.ts';
import { verificationReport } from './report.ts';

/** Every check also goes into the CI report (issue #102); the expects below are the tests. */
const rec = verificationReport();
const REQ = 'NFR-VER-001';

let kernel: GsskKernel;
beforeAll(async () => {
  kernel = await loadKernel();
});

type Method = 'euler' | 'rk4' | 'expm' | 'auto';

interface KNode {
  id: string;
  type: 'source' | 'storage' | 'sink';
  value: number;
}
interface KEdge {
  id: string;
  origin: string;
  target: string;
  logic: string;
  params: Record<string, unknown>;
}

interface Trace {
  /** Time after each step, starting with t_start. */
  times: number[];
  /** State after each step, by node id. */
  states: Map<string, number>[];
  /** Steps on which auto mode's two solvers disagreed. */
  divergentSteps: number;
}

/** Run a kernel model step by step, keeping every state. */
function simulate(nodes: KNode[], edges: KEdge[], method: Method, dt: number, tEnd: number): Trace {
  const model = {
    metadata: { schema_version: 4, name: 'verification' },
    config: { t_start: 0, t_end: tEnd, dt, method },
    nodes,
    edges,
  };
  const inst = kernel.init(JSON.stringify(model));
  const read = () => new Map(inst.nodeIds.map((id, i) => [id, inst.state()[i]!]));
  const trace: Trace = { times: [inst.time], states: [read()], divergentSteps: 0 };
  try {
    const steps = Math.round(tEnd / dt);
    for (let i = 0; i < steps; i++) {
      if (inst.step()) trace.divergentSteps++;
      trace.times.push(inst.time);
      trace.states.push(read());
    }
  } finally {
    inst.free();
  }
  return trace;
}

const at = (trace: Trace, id: string, step = trace.states.length - 1) =>
  trace.states[step]!.get(id)!;
const lastT = (trace: Trace) => trace.times.at(-1)!;

/** Observed order of accuracy from the errors at dt and dt/2: log2(e(dt) / e(dt/2)). */
const order = (coarse: number, fine: number) => Math.log2(Math.abs(coarse) / Math.abs(fine));

const node = (id: string, type: KNode['type'], value: number): KNode => ({ id, type, value });
const edge = (
  id: string,
  origin: string,
  target: string,
  logic: string,
  params: Record<string, unknown>
): KEdge => ({ id, origin, target, logic, params });

// ── Analytic cases ────────────────────────────────────────────────────────────

/** A tank draining through a linear outlet: dV/dt = −kV, so V = V0·e^(−kt). */
const drain = {
  nodes: [node('tank', 'storage', 10), node('out', 'sink', 0)],
  edges: [edge('drain', 'tank', 'out', 'linear', { k: 0.5 })],
  exact: (t: number) => 10 * Math.exp(-0.5 * t),
  source: 'closed form V0·e^(−kt)',
  tEnd: 1,
};

/**
 * A tank filled at a steady rate J and draining linearly: dV/dt = J − kV, so
 * V = J/k + (V0 − J/k)·e^(−kt). Here J = 3, k = 0.5: it settles at 6.
 */
const fill = {
  nodes: [node('mains', 'source', 1), node('tank', 'storage', 10), node('out', 'sink', 0)],
  edges: [
    edge('in', 'mains', 'tank', 'constant', { k: 3 }),
    edge('drain', 'tank', 'out', 'linear', { k: 0.5 }),
  ],
  exact: (t: number) => 6 + 4 * Math.exp(-0.5 * t),
  source: 'closed form J/k + (V0 − J/k)·e^(−kt)',
  tEnd: 1,
};

/**
 * An RC circuit charging from a battery E through R, with a leak R2 across the
 * capacitor (C = 1 so its charge is its voltage): dq/dt = (E − q)/R − q/R2.
 * With E = 2, 1/R = 1/R2 = 0.5: dq/dt = 1 − q, so q = 1 + (q0 − 1)·e^(−t).
 */
const rc = {
  nodes: [node('battery', 'source', 2), node('cap', 'storage', 10), node('ground', 'sink', 0)],
  edges: [
    edge('charge', 'battery', 'cap', 'reversible', { k: 0.5 }),
    edge('leak', 'cap', 'ground', 'linear', { k: 0.5 }),
  ],
  exact: (t: number) => 1 + 9 * Math.exp(-t),
  source: 'closed form 1 + (q0 − 1)·e^(−t)',
  tEnd: 1,
};

/**
 * Logistic growth: dN/dt = rN − (r/K)N², so N = K / (1 + ((K − N0)/N0)·e^(−rt)).
 * Growth is a work gate on a unit source, crowding a work gate on N itself.
 */
const logistic = {
  nodes: [node('sun', 'source', 1), node('N', 'storage', 5), node('dead', 'sink', 0)],
  edges: [
    edge('grow', 'sun', 'N', 'interaction', { k: 0.8, control_node: 'N' }),
    edge('crowd', 'N', 'dead', 'interaction', { k: 0.8 / 100, control_node: 'N' }),
  ],
  exact: (t: number) => 100 / (1 + (95 / 5) * Math.exp(-0.8 * t)),
  source: 'closed form K / (1 + ((K − N0)/N0)·e^(−rt))',
  tEnd: 10,
};

const ANALYTIC = { drain, fill, rc, logistic } as const;

describe('verification: analytic solutions', () => {
  for (const [name, c] of Object.entries(ANALYTIC)) {
    const target = c.nodes.find((n) => n.type === 'storage')!.id;
    const error = (method: Method, dt: number) => {
      const r = simulate(c.nodes, c.edges, method, dt, c.tEnd);
      return at(r, target) - c.exact(lastT(r));
    };

    const orders = (method: Method, e: [number, number, number], lo: number, hi: number) => {
      [
        [0.1, 0.05, e[0], e[1]],
        [0.05, 0.025, e[1], e[2]],
      ].forEach(([a, b, ea, eb]) =>
        rec.row({
          id: `${name}/${method}/order-${a}`,
          requirement: REQ,
          case: name,
          method,
          dt: null,
          quantity: `order of accuracy (dt ${a} → ${b})`,
          expected: method === 'rk4' ? 4 : 1,
          source: c.source,
          observed: order(ea!, eb!),
          bound: { op: 'between', lo, hi },
        })
      );
    };

    it(`${name}: RK4 matches the closed form and converges at fourth order`, () => {
      const [e1, e2, e3] = [0.1, 0.05, 0.025].map((dt) => error('rk4', dt)) as [
        number,
        number,
        number,
      ];
      rec.row({
        id: `${name}/rk4/relative-error`,
        requirement: REQ,
        case: name,
        method: 'rk4',
        dt: 0.1,
        quantity: `relative error at t = ${c.tEnd}`,
        expected: 0,
        source: c.source,
        observed: Math.abs(e1) / c.exact(c.tEnd),
        bound: { op: '<', limit: 2e-6 },
      });
      orders('rk4', [e1, e2, e3], 3.8, 4.2);
      const r = simulate(c.nodes, c.edges, 'rk4', 0.1, c.tEnd);
      rec.comparison({
        id: name,
        label: `${name}: ${c.source}, against the kernel's RK4 at dt = 0.1`,
        method: 'rk4',
        dt: 0.1,
        t: r.times,
        observed: r.states.map((st) => st.get(target)!),
        exact: r.times.map((t) => c.exact(t)),
      });
      // The leading RK4 error term is about (k·dt)^5/120 a step.
      expect(Math.abs(e1) / c.exact(c.tEnd)).toBeLessThan(2e-6);
      expect(order(e1, e2)).toBeGreaterThan(3.8);
      expect(order(e1, e2)).toBeLessThan(4.2);
      expect(order(e2, e3)).toBeGreaterThan(3.8);
      expect(order(e2, e3)).toBeLessThan(4.2);
    });

    it(`${name}: Euler converges at first order`, () => {
      const [e1, e2, e3] = [0.1, 0.05, 0.025].map((dt) => error('euler', dt)) as [
        number,
        number,
        number,
      ];
      orders('euler', [e1, e2, e3], 0.9, 1.1);
      expect(order(e1, e2)).toBeGreaterThan(0.9);
      expect(order(e1, e2)).toBeLessThan(1.1);
      expect(order(e2, e3)).toBeGreaterThan(0.9);
      expect(order(e2, e3)).toBeLessThan(1.1);
    });
  }

  it('expm is sixth order on a linear drain, as a Padé (3,3) exponential should be', () => {
    const errors = [1, 0.5, 0.25].map((dt) => {
      const r = simulate(drain.nodes, drain.edges, 'expm', dt, drain.tEnd);
      return at(r, 'tank') - drain.exact(lastT(r));
    }) as [number, number, number];
    for (const [i, a, b] of [
      [0, 1, 0.5],
      [1, 0.5, 0.25],
    ] as const) {
      rec.row({
        id: `drain/expm/order-${a}`,
        requirement: REQ,
        case: 'drain',
        method: 'expm',
        dt: null,
        quantity: `order of accuracy (dt ${a} → ${b})`,
        expected: 6,
        source: 'closed form V0·e^(−kt); Padé (3,3) is sixth order',
        observed: order(errors[i], errors[i + 1]!),
        bound: { op: '>', limit: 5.8 },
      });
    }
    expect(order(errors[0], errors[1])).toBeGreaterThan(5.8);
    expect(order(errors[1], errors[2])).toBeGreaterThan(5.8);
    // At an ordinary step it is exact to rounding.
    const r = simulate(drain.nodes, drain.edges, 'expm', 0.05, drain.tEnd);
    rec.row({
      id: 'drain/expm/abs-error',
      requirement: REQ,
      case: 'drain',
      method: 'expm',
      dt: 0.05,
      quantity: 'absolute error at t = 1',
      expected: 0,
      source: drain.source,
      observed: Math.abs(at(r, 'tank') - drain.exact(lastT(r))),
      bound: { op: '<', limit: 1e-12 },
    });
    expect(Math.abs(at(r, 'tank') - drain.exact(lastT(r)))).toBeLessThan(1e-12);
  });

  it('expm is as accurate when the inflow is linear in a source', () => {
    const nodes = [node('mains', 'source', 2), node('tank', 'storage', 10), node('out', 'sink', 0)];
    const edges = [
      edge('in', 'mains', 'tank', 'linear', { k: 1.5 }),
      edge('drain', 'tank', 'out', 'linear', { k: 0.5 }),
    ];
    const r = simulate(nodes, edges, 'expm', 0.05, 1);
    rec.row({
      id: 'fill-linear/expm/abs-error',
      requirement: REQ,
      case: 'fill (linear inflow)',
      method: 'expm',
      dt: 0.05,
      quantity: 'absolute error at t = 1',
      expected: 0,
      source: fill.source,
      observed: Math.abs(at(r, 'tank') - fill.exact(lastT(r))),
      bound: { op: '<', limit: 1e-12 },
    });
    expect(Math.abs(at(r, 'tank') - fill.exact(lastT(r)))).toBeLessThan(1e-12);
  });

  it('K-15 (open): expm adds a constant inflow outside the exponential, so it is only first order', () => {
    // The same tank, filled by a constant-logic edge instead of a linear one.
    // Exact integration gives 6 + 4e^(−t/2); expm gives e^(−k·dt)·V + J·dt each
    // step. When this fails, the kernel has fixed it: tighten to the test above.
    const errors = [0.1, 0.05, 0.025].map((dt) => {
      const r = simulate(fill.nodes, fill.edges, 'expm', dt, fill.tEnd);
      return at(r, 'tank') - fill.exact(lastT(r));
    }) as [number, number, number];
    rec.row({
      id: 'fill/expm/K-15-order',
      requirement: 'K-15 (open)',
      case: 'fill (constant inflow)',
      method: 'expm',
      dt: null,
      quantity: 'order of accuracy (dt 0.1 → 0.05)',
      expected: 1,
      source: `${fill.source}; pins the kernel's first order until K-15 is fixed`,
      observed: order(errors[0], errors[1]),
      bound: { op: 'between', lo: 0.95, hi: 1.05 },
    });
    expect(errors[0]).toBeGreaterThan(0.05);
    expect(order(errors[0], errors[1])).toBeCloseTo(1, 1);
    expect(order(errors[1], errors[2])).toBeCloseTo(1, 1);
  });

  it('threshold: a tank pours at a fixed rate until its level reaches the sill, then stops', () => {
    // V = 10 − 2t until V = 4 at t = 3; a fixed step can pass the sill by at most one step's flow.
    const nodes = [node('tank', 'storage', 10), node('out', 'sink', 0)];
    const edges = [edge('pour', 'tank', 'out', 'threshold', { k: 2, threshold: 4 })];
    for (const dt of [0.1, 0.01]) {
      const r = simulate(nodes, edges, 'rk4', dt, 5);
      r.states.forEach((s, i) => {
        const t = r.times[i]!;
        if (t < 3 - dt) expect(s.get('tank')).toBeCloseTo(10 - 2 * t, 9);
      });
      rec.row({
        id: `threshold/rk4/overshoot-${dt}`,
        requirement: REQ,
        case: 'threshold',
        method: 'rk4',
        dt,
        quantity: 'sill (4) minus final level',
        expected: null,
        source: 'V = 10 − 2t to the sill, then stop, within one step',
        observed: 4 - at(r, 'tank'),
        bound: { op: 'between', lo: -1e-12, hi: 2 * dt + 1e-9 },
      });
      expect(at(r, 'tank')).toBeLessThanOrEqual(4);
      expect(at(r, 'tank')).toBeGreaterThan(4 - 2 * dt - 1e-9);
      expect(at(r, 'tank') + at(r, 'out')).toBeCloseTo(10, 12);
    }
  });

  it('expm linearises nonlinear logic, so on logistic growth it is first order', () => {
    // As the schema documents ("limit edges linearised"): pinned so the accuracy
    // the studio quotes for expm stays honest.
    const errors = [0.1, 0.05].map((dt) => {
      const r = simulate(logistic.nodes, logistic.edges, 'expm', dt, logistic.tEnd);
      return at(r, 'N') - logistic.exact(lastT(r));
    }) as [number, number];
    rec.row({
      id: 'logistic/expm/order',
      requirement: REQ,
      case: 'logistic',
      method: 'expm',
      dt: null,
      quantity: 'order of accuracy (dt 0.1 → 0.05)',
      expected: 1,
      source: `${logistic.source}; expm linearises nonlinear logic`,
      observed: order(errors[0], errors[1]),
      bound: { op: 'between', lo: 0.95, hi: 1.05 },
    });
    expect(order(errors[0], errors[1])).toBeCloseTo(1, 1);
  });
});

// ── A conserved quantity ──────────────────────────────────────────────────────

/**
 * Lotka–Volterra: x' = αx − βxy, y' = δxy − γy. No closed form, but
 * H = δx − γ·ln x + βy − α·ln y is constant along every exact orbit, so any
 * drift in H is solver error.
 */
describe('verification: Lotka–Volterra keeps its invariant', () => {
  const [alpha, beta, gamma, delta] = [1, 0.1, 1.5, 0.075];
  const nodes = [
    node('sun', 'source', 1),
    node('prey', 'storage', 10),
    node('predator', 'storage', 5),
    node('dead', 'sink', 0),
  ];
  const edges = [
    edge('breed', 'sun', 'prey', 'interaction', { k: alpha, control_node: 'prey' }),
    edge('eaten', 'prey', 'dead', 'interaction', { k: beta, control_node: 'predator' }),
    edge('hunt', 'sun', 'predator', 'interaction', {
      k: delta,
      control_nodes: ['prey', 'predator'],
    }),
    edge('starve', 'predator', 'dead', 'linear', { k: gamma }),
  ];
  const H = (x: number, y: number) =>
    delta * x - gamma * Math.log(x) + beta * y - alpha * Math.log(y);
  const H0 = H(10, 5);
  const drift = (method: Method, dt: number) => {
    const r = simulate(nodes, edges, method, dt, 20);
    let worst = 0;
    for (const s of r.states)
      worst = Math.max(worst, Math.abs(H(s.get('prey')!, s.get('predator')!) - H0));
    return worst;
  };

  it('RK4 holds H to 1e-8 over several cycles, and the drift falls at fourth order', () => {
    const [d1, d2] = [drift('rk4', 0.02), drift('rk4', 0.01)] as [number, number];
    const lv = 'invariant H = δx − γ ln x + βy − α ln y';
    rec.row({
      id: 'lotka-volterra/rk4/drift',
      requirement: REQ,
      case: 'Lotka–Volterra',
      method: 'rk4',
      dt: 0.02,
      quantity: 'largest drift in H to t = 20',
      expected: 0,
      source: lv,
      observed: d1,
      bound: { op: '<', limit: 1e-8 },
    });
    rec.row({
      id: 'lotka-volterra/rk4/order',
      requirement: REQ,
      case: 'Lotka–Volterra',
      method: 'rk4',
      dt: null,
      quantity: 'order of the drift (dt 0.02 → 0.01)',
      expected: 4,
      source: lv,
      observed: order(d1, d2),
      bound: { op: '>', limit: 3.7 },
    });
    expect(d1).toBeLessThan(1e-8);
    expect(order(d1, d2)).toBeGreaterThan(3.7);
  });

  it('Euler drifts, and halving the step halves the drift', () => {
    const [d1, d2] = [drift('euler', 0.02), drift('euler', 0.01)] as [number, number];
    rec.row({
      id: 'lotka-volterra/euler/order',
      requirement: REQ,
      case: 'Lotka–Volterra',
      method: 'euler',
      dt: null,
      quantity: 'order of the drift (dt 0.02 → 0.01)',
      expected: 1,
      source: 'invariant H = δx − γ ln x + βy − α ln y',
      observed: order(d1, d2),
      bound: { op: 'between', lo: 0.9, hi: 1.3 },
    });
    expect(order(d1, d2)).toBeGreaterThan(0.9);
    expect(order(d1, d2)).toBeLessThan(1.3);
  });
});

// ── Every logic at once: mass balance and an independent solver ───────────────

/**
 * Seven of the eight edge logics in one network (threshold, a jump, is left
 * out because a fixed step cannot converge smoothly across it):
 * constant, linear, limit, interaction, subtract, reversible, ratio.
 */
const MIXED_NODES = [
  node('src', 'source', 4),
  node('A', 'storage', 1),
  node('B', 'storage', 2),
  node('C', 'storage', 3),
  node('D', 'storage', 0.5),
  node('S', 'sink', 0),
];
const MIXED_EDGES = [
  edge('feed', 'src', 'A', 'constant', { k: 2 }),
  edge('uptake', 'A', 'B', 'limit', { k: 0.6, threshold: 5 }),
  edge('graze', 'B', 'C', 'interaction', { k: 0.02, control_node: 'C' }),
  edge('topup', 'src', 'C', 'subtract', { k: 0.3, control_node: 'C' }),
  edge('lossC', 'C', 'S', 'linear', { k: 0.1 }),
  edge('mix', 'B', 'D', 'reversible', { k: 0.2 }),
  edge('share', 'D', 'S', 'ratio', { k: 0.5, control_node: 'A' }),
  edge('lossA', 'A', 'S', 'linear', { k: 0.05 }),
];
const STOCKS = ['A', 'B', 'C', 'D', 'S'] as const;

/** docs/verification/reference-solution.py: SciPy DOP853, rtol = atol = 1e-13. */
const REFERENCE: Record<number, readonly number[]> = {
  5: [
    4.53046895066452, 4.5426833685042824, 3.518821196968237, 1.786975402419504, 3.2353362115128212,
  ],
  10: [5.624272745904898, 6.856677175484396, 4.12531769889551, 3.58075384844127, 7.725348016453541],
  20: [
    6.237167642059399, 8.272724870881213, 7.441572728561408, 5.692768233716358, 20.26813600996124,
  ],
  40: [
    6.369652097510697, 5.26773401707441, 14.257660596189302, 4.046812020359407, 57.970510754045804,
  ],
};

/** Largest relative error against the reference over every stock and checkpoint. */
function referenceError(method: Method, dt: number): number {
  const r = simulate(MIXED_NODES, MIXED_EDGES, method, dt, 40);
  let worst = 0;
  for (const [t, want] of Object.entries(REFERENCE)) {
    const step = Math.round(Number(t) / dt);
    STOCKS.forEach((id, j) => {
      worst = Math.max(worst, Math.abs(at(r, id, step) - want[j]!) / Math.abs(want[j]!));
    });
  }
  return worst;
}

describe('verification: mass balance', () => {
  // Without the subtract top-up, the only thing entering is the constant feed of
  // 2 per unit time, and sinks keep what reaches them. So at every step the stocks
  // must sum to their start plus 2t: nothing created, nothing lost.
  const closedEdges = MIXED_EDGES.filter((e) => e.id !== 'topup');
  const start = 1 + 2 + 3 + 0.5;

  for (const method of ['euler', 'rk4', 'expm', 'auto'] as const) {
    it(`${method}: what is stored equals what came in, at every step`, () => {
      const r = simulate(MIXED_NODES, closedEdges, method, 0.05, 40);
      let worst = 0;
      r.states.forEach((s, i) => {
        const stored = STOCKS.reduce((sum, id) => sum + s.get(id)!, 0);
        const expected = start + 2 * r.times[i]!;
        worst = Math.max(worst, Math.abs(stored - expected) / expected);
      });
      rec.row({
        id: `mass-balance/${method}`,
        requirement: REQ,
        case: 'mass balance',
        method,
        dt: 0.05,
        quantity: 'largest relative imbalance, every step to t = 40',
        expected: 0,
        source: 'stored = start + what came in (seven logics, one network)',
        observed: worst,
        bound: { op: '<', limit: 1e-12 },
      });
      r.states.forEach((s, i) => {
        const stored = STOCKS.reduce((sum, id) => sum + s.get(id)!, 0);
        const expected = start + 2 * r.times[i]!;
        expect(Math.abs(stored - expected) / expected, `t=${r.times[i]}`).toBeLessThan(1e-12);
      });
    });
  }

  it('a source is a boundary: it is never drawn down', () => {
    const r = simulate(MIXED_NODES, MIXED_EDGES, 'rk4', 0.05, 40);
    for (const s of r.states) expect(s.get('src')).toBe(4);
  });
});

const SCIPY = 'SciPy DOP853, rtol = atol = 1e-13 (docs/verification/reference-solution.py)';

describe('verification: an independent solver agrees', () => {
  it('RK4 at dt = 0.01 matches SciPy to 1e-8 on every stock up to t = 40', () => {
    rec.row({
      id: 'reference/rk4/error',
      requirement: REQ,
      case: 'independent solver',
      method: 'rk4',
      dt: 0.01,
      quantity: 'largest relative error, every stock and checkpoint',
      expected: 0,
      source: SCIPY,
      observed: referenceError('rk4', 0.01),
      bound: { op: '<', limit: 1e-8 },
    });
    expect(referenceError('rk4', 0.01)).toBeLessThan(1e-8);
  });

  it('RK4 converges toward the reference as the step shrinks', () => {
    const [e1, e2] = [referenceError('rk4', 0.1), referenceError('rk4', 0.05)] as [number, number];
    rec.row({
      id: 'reference/rk4/order',
      requirement: REQ,
      case: 'independent solver',
      method: 'rk4',
      dt: null,
      quantity: 'order of accuracy (dt 0.1 → 0.05)',
      expected: 4,
      source: SCIPY,
      observed: order(e1, e2),
      bound: { op: '>', limit: 3 },
    });
    expect(e1).toBeLessThan(5e-6);
    // Fourth order away from the subtract clamp's corner, a little less across it.
    expect(order(e1, e2)).toBeGreaterThan(3);
  });

  it('Euler converges toward the reference at first order', () => {
    const [e1, e2] = [referenceError('euler', 0.1), referenceError('euler', 0.01)];
    rec.row({
      id: 'reference/euler/ratio',
      requirement: REQ,
      case: 'independent solver',
      method: 'euler',
      dt: null,
      quantity: 'error ratio (dt 0.1 → 0.01)',
      expected: 10,
      source: SCIPY,
      observed: e1 / e2,
      bound: { op: 'between', lo: 9, hi: 11 },
    });
    expect(e1 / e2).toBeGreaterThan(9);
    expect(e1 / e2).toBeLessThan(11);
    expect(e2).toBeLessThan(1e-3);
  });

  it('K-16 (open): auto gets less accurate as the step shrinks', () => {
    // Auto keeps the expm result whenever expm and RK4 agree within a per-step
    // tolerance (1e-6). At a small step each step's disagreement passes, so auto
    // keeps the first-order expm result, and its accumulated error ends up
    // larger than at a step ten times bigger, where it fell back to RK4.
    // When this fails, the kernel has fixed it: assert auto converges instead.
    const coarse = referenceError('auto', 0.01);
    const fine = referenceError('auto', 0.001);
    rec.row({
      id: 'reference/auto/K-16',
      requirement: 'K-16 (open)',
      case: 'independent solver',
      method: 'auto',
      dt: 0.001,
      quantity: 'largest relative error (worse than at dt 0.01)',
      expected: null,
      source: `${SCIPY}; pins the kernel's behaviour until K-16 is fixed`,
      observed: fine,
      bound: { op: '>', limit: 1e-5 },
    });
    expect(coarse).toBeLessThan(1e-8);
    expect(fine).toBeGreaterThan(1e-5);
  });
});
