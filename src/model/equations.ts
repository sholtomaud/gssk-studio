/**
 * The model's equations, in standard LaTeX (issue #111): one balance per
 * stock, each flow written from its logic, and a table of every symbol.
 *
 * They are written from `toKernelModel`, the JSON the kernel integrates, so
 * a paper states the system that was run, including the studio's rewrites
 * for kernel gaps (a switch's pattern, a storage's ceiling). Each flow is
 * an expression tree that is both printed and evaluated
 * (`evaluateRates`); `tests/kernel/equations.test.ts` holds the evaluated
 * right-hand sides to the kernel's own derivatives for every bundled
 * example, so the printed maths cannot drift from the simulation.
 *
 * Formulas follow the kernel schema's EdgeLogic definitions
 * (`vendor/gssk/gssk.schema.json`, the same ones `catalogue.ts` LOGICS
 * summarises). Pure: no DOM, no kernel.
 */
import {
  accrueEdgeId,
  billedTransactions,
  dueNodeId,
  fixedEdgeId,
  oneNodeId,
  owedNodeId,
  priceNodeId,
  settledNodeId,
  usageNodeId,
} from './billing.ts';
import { capacityNodeId, refuseEdgeId, refusedNodeId } from './capacity.ts';
import { carrierUnit, timeUnitOf } from './units.ts';
import { findCarrier, unitOf } from './carriers.ts';
import { evaluateForcing } from './forcing.ts';
import { memberId, toKernelModel } from './kernel-json.ts';
import { PATTERN_THRESHOLD, patternEdgeId, patternNodeId } from './pattern.ts';
import { inputKey } from './provenance.ts';
import { rateUnit } from './unit-checks.ts';
import type { Forcing, ModelConfig, ModelEdge, NodeType, StudioModel } from './types.ts';

/** GSSK_RATIO_EPSILON: the floor a ratio's denominator falls back to. */
const RATIO_EPSILON = 1e-9;
/** Composite conductances the kernel uses when a model sets none (gssk.schema.json NodeParams). */
const DEFAULT_K_RESPIRATION = 0.05;
const DEFAULT_K_METABOLISM = 0.1;

/** A right-hand side: printed by `tex`, evaluated by `evaluate`. */
export type Expr =
  | { op: 'num'; value: number }
  /** A parameter: a symbol with a fixed value. */
  | { op: 'sym'; tex: string; value: number }
  /** A function of time: a forced level or rate, written out in `definitions`. */
  | { op: 'fn'; tex: string; forcing: Forcing }
  /** The level of a stock, the kernel's state. */
  | { op: 'level'; node: string; tex: string }
  | { op: 'mul'; args: Expr[] }
  | { op: 'sub'; a: Expr; b: Expr }
  /** ratio: num / max(den, floor). */
  | { op: 'div'; num: Expr; den: Expr; floor: Expr }
  /** limit: num / (1 + q/c), and 0 once c ≤ 1e-9. */
  | { op: 'sat'; num: Expr; q: Expr; c: Expr }
  | { op: 'max0'; arg: Expr }
  /** 1 while a > b, else 0 (or `then` while a > b). */
  | { op: 'gt'; a: Expr; b: Expr; then: Expr }
  /** A named quantity defined elsewhere (a switch's state s). */
  | { op: 'ref'; tex: string; expr: Expr };

export interface Balance {
  /** The kernel's state id, as `GSSK_GetNodeID` names it. */
  node: string;
  symbol: string;
  label: string;
  initial: number;
  terms: { sign: 1 | -1; flow: string }[];
}

export interface Flow {
  id: string;
  symbol: string;
  expr: Expr;
}

/** How a parameter's value was set (NFR-HON-002, ADR 0016). */
export type SetBy = 'assumption' | 'given' | 'calibrated' | 'from data';

export interface Parameter {
  symbol: string;
  meaning: string;
  value: number;
  unit: string;
  setBy: SetBy;
}

export interface ModelEquations {
  config: ModelConfig;
  balances: Balance[];
  flows: Flow[];
  /** Functions of time and switch states, written out beside the flows. */
  definitions: { lhs: string; rhs: string }[];
  parameters: Parameter[];
  /** What the generator cannot write yet, so a reader is never misled. */
  unsupported: string[];
}

const UNSUPPORTED: readonly NodeType[] = [
  'interaction',
  'gain',
  'loop_limited',
  'exchange',
  'misc_box',
];
const COMPOSITE: readonly NodeType[] = ['producer', 'consumer'];

/** LaTeX-safe text for \text{…}. */
export function texText(s: string): string {
  return s.replace(/[\\{}_&%$#^~]/g, (c) =>
    c === '\\'
      ? '\\textbackslash{}'
      : c === '~'
        ? '\\textasciitilde{}'
        : c === '^'
          ? '\\textasciicircum{}'
          : `\\${c}`
  );
}

/** A number as LaTeX: plain decimals, powers of ten as \times 10^{n}. */
export function texNumber(n: number): string {
  const s = String(+n.toPrecision(12));
  const m = /^(-?[\d.]+)e([+-]\d+)$/.exec(s);
  return m ? `${m[1]} \\times 10^{${Number(m[2])}}` : s;
}

const sub = (base: string, name: string) => `${base}_{\\text{${texText(name)}}}`;

/**
 * Stable, readable names from labels: Q_{Cistern}. Labels that collide get
 * their ids appended, so the choice never depends on the order of edits.
 */
function nameTable(entries: { id: string; label: string }[]): Map<string, string> {
  const count = new Map<string, number>();
  for (const e of entries) count.set(e.label, (count.get(e.label) ?? 0) + 1);
  return new Map(
    entries.map((e) => [e.id, (count.get(e.label) ?? 0) > 1 ? `${e.label} (${e.id})` : e.label])
  );
}

function setByOf(m: StudioModel, key: string): SetBy {
  const by = m._provenance?.[key]?.by;
  return by === 'calibration'
    ? 'calibrated'
    : by === 'data' || by === 'device'
      ? 'from data'
      : by === 'user'
        ? 'given'
        : 'assumption';
}

export function modelEquations(m: StudioModel): ModelEquations {
  const k = toKernelModel(m);
  const studioNode = new Map(m.nodes.map((n) => [n.id, n]));
  const studioEdge = new Map(m.edges.map((e) => [e.id, e]));
  const types = new Map<string, string>(k.nodes.map((n) => [String(n.id), String(n.type)]));
  // Billed transactions (ADR 0032): the kernel model's hidden owed, bill and paid
  // levels, and the price and usage they read, named after the money flow.
  const billed = billedTransactions(m).filter((b) => types.has(owedNodeId(b.money.id)));
  const billingLabel = new Map<string, string>();
  const billingSetBy = new Map<string, SetBy>();
  for (const { money, goods } of billed) {
    const id = money.id;
    billingLabel.set(owedNodeId(id), `${id} owed`);
    billingLabel.set(dueNodeId(id), `${id} bill due`);
    billingLabel.set(settledNodeId(id), `${id} paid`);
    billingLabel.set(priceNodeId(id), `${id} price`);
    billingLabel.set(oneNodeId(id), `${id} one`);
    billingLabel.set(usageNodeId(id), `${id} usage rate`);
    billingSetBy.set(accrueEdgeId(id), setByOf(m, inputKey('edge', goods.id, 'params.k')));
    billingSetBy.set(fixedEdgeId(id), 'given');
  }
  const labelOf = (id: string) => studioNode.get(id)?.visual.label || billingLabel.get(id) || id;
  const unsupported: string[] = [];
  for (const n of m.nodes)
    if (UNSUPPORTED.includes(n.type))
      unsupported.push(`${labelOf(n.id)} (${n.type}): its equations are not written yet`);
  const skip = new Set(m.nodes.filter((n) => UNSUPPORTED.includes(n.type)).map((n) => n.id));

  // Stocks: every node with a level the kernel integrates, in model order.
  const stocks: { id: string; label: string; initial: number }[] = [];
  for (const n of m.nodes) {
    if (n.type === 'storage' || n.type === 'sink')
      stocks.push({ id: n.id, label: labelOf(n.id), initial: n.value });
    else if (COMPOSITE.includes(n.type)) {
      stocks.push({ id: memberId(n.id, 'body'), label: labelOf(n.id), initial: n.value });
      stocks.push({ id: memberId(n.id, 'heat'), label: `${labelOf(n.id)} heat`, initial: 0 });
    }
    if (types.get(refusedNodeId(n.id)) === 'sink')
      stocks.push({ id: refusedNodeId(n.id), label: `${labelOf(n.id)} refused`, initial: 0 });
  }
  for (const { money } of billed)
    for (const id of [owedNodeId(money.id), dueNodeId(money.id), settledNodeId(money.id)])
      stocks.push({ id, label: labelOf(id), initial: 0 });
  const held = m.nodes.filter((n) => n.type === 'source' || n.type === 'constant');
  const heldBilling = k.nodes.filter(
    (n) => billingLabel.has(String(n.id)) && (n.type === 'source' || n.type === 'constant')
  ) as unknown as { id: string; value: number; forcing?: Forcing }[];
  const qNames = nameTable([
    ...stocks.map((s) => ({ id: s.id, label: s.label })),
    ...held.map((n) => ({ id: n.id, label: labelOf(n.id) })),
    ...heldBilling.map((n) => ({ id: n.id, label: labelOf(n.id) })),
  ]);
  const swNames = nameTable(
    m.nodes.filter((n) => n.type === 'switch').map((n) => ({ id: n.id, label: labelOf(n.id) }))
  );
  const Q = (id: string) => sub('Q', qNames.get(id) ?? id);

  const parameters: Parameter[] = [];
  const definitions: { lhs: string; rhs: string }[] = [];
  const param = (tex: string, value: number, meaning: string, unit: string, setBy: SetBy): Expr => {
    if (!parameters.some((p) => p.symbol === tex))
      parameters.push({ symbol: tex, meaning, value, unit, setBy });
    return { op: 'sym', tex, value };
  };
  const nodeUnit = (id: string) => {
    const c = findCarrier(m, studioNode.get(id)?.carrier);
    return c && carrierUnit(c) ? (unitOf(c) ?? '') : '';
  };
  const T = timeUnitOf(m) ? m.metadata._time_unit! : '';

  // The level a flow reads: a stock's state, a held node's value or forcing.
  const capacityOf = new Map(m.nodes.map((n) => [capacityNodeId(n.id), n.id]));
  const level = (id: string): Expr => {
    const storage = capacityOf.get(id);
    if (storage !== undefined) {
      const kn = k.nodes.find((n) => n.id === id)!;
      return param(
        sub('C', qNames.get(storage) ?? storage),
        Number(kn.value),
        `capacity of ${labelOf(storage)}`,
        nodeUnit(storage),
        setByOf(m, inputKey('node', storage, 'capacity'))
      );
    }
    const n = studioNode.get(id);
    if (n && (n.type === 'source' || n.type === 'constant')) {
      if (n.forcing) {
        const tex = `${Q(id)}(t)`;
        if (!definitions.some((d) => d.lhs === tex))
          definitions.push({ lhs: tex, rhs: forcingTex(n.forcing, m.config) });
        return { op: 'fn', tex, forcing: n.forcing };
      }
      return param(
        Q(id),
        n.value,
        labelOf(id),
        nodeUnit(id),
        setByOf(m, inputKey('node', id, 'value'))
      );
    }
    const b = heldBilling.find((x) => x.id === id);
    if (b?.forcing) {
      const tex = `${Q(id)}(t)`;
      if (!definitions.some((d) => d.lhs === tex))
        definitions.push({ lhs: tex, rhs: forcingTex(b.forcing, m.config) });
      return { op: 'fn', tex, forcing: b.forcing };
    }
    if (b) return param(Q(id), b.value, labelOf(id), '', 'given');
    return { op: 'level', node: id, tex: Q(id) };
  };
  /** An edge end, resolved to the composite's port as GSSK_Init does. */
  const port = (id: string) => {
    const t = types.get(id);
    return t === 'producer' || t === 'consumer' ? memberId(id, 'body') : id;
  };

  const flows: Flow[] = [];
  const terms = new Map<string, { sign: 1 | -1; flow: string }[]>(stocks.map((s) => [s.id, []]));
  const addFlow = (id: string, symbol: string, expr: Expr, from: string, to: string) => {
    flows.push({ id, symbol, expr });
    terms.get(from)?.push({ sign: -1, flow: symbol });
    terms.get(to)?.push({ sign: 1, flow: symbol });
  };

  const edgeMeaning = (id: string, origin: string, target: string) =>
    `${id}: ${labelOf(origin)} to ${labelOf(target)}`;

  for (const e of k.edges as unknown as ModelEdge[]) {
    if (e.id === patternEdgeId(e.target)) continue;
    if (types.get(e.origin) === 'switch' || types.get(e.target) === 'switch') continue;
    if (skip.has(e.origin) || skip.has(e.target)) continue;
    const se = studioEdge.get(e.id);
    const refused = m.nodes.find((n) => refuseEdgeId(n.id) === e.id);
    const meaning = refused
      ? `${labelOf(refused.id)}: refused above its capacity (1/Δt)`
      : edgeMeaning(e.id, e.origin, e.target);
    const origin = port(e.origin);
    const target = port(e.target);
    const q0 = level(origin);
    const kField = inputKey('edge', e.id, 'params.k');
    const kUnit = se
      ? (rateUnit(m, se.logic === 'constant' ? se : { ...se, logic: 'linear' }) ?? '')
      : '';
    const kExpr: Expr = e.forcing
      ? (() => {
          const tex = `${sub('k', e.id)}(t)`;
          definitions.push({ lhs: tex, rhs: forcingTex(e.forcing!, m.config) });
          return { op: 'fn', tex, forcing: e.forcing! } as Expr;
        })()
      : param(
          sub('k', e.id),
          e.params.k,
          meaning,
          kUnit,
          billingSetBy.get(e.id) ?? setByOf(m, kField)
        );
    const control = e.params.control_node;
    let expr: Expr;
    switch (e.logic) {
      case 'constant':
        expr = kExpr;
        break;
      case 'linear':
        expr = { op: 'mul', args: [kExpr, q0] };
        break;
      case 'interaction':
        expr = {
          op: 'mul',
          args: [
            kExpr,
            q0,
            ...[control, ...(e.params.control_nodes ?? [])]
              .filter((c) => c !== undefined)
              .map(level),
          ],
        };
        break;
      case 'limit': {
        const c =
          control !== undefined
            ? level(control)
            : param(
                sub('C', e.id),
                e.params.threshold ?? 0,
                `${meaning}, half-saturation`,
                nodeUnit(e.origin),
                setByOf(m, inputKey('edge', e.id, 'params.threshold'))
              );
        expr = { op: 'sat', num: { op: 'mul', args: [kExpr, q0] }, q: q0, c };
        break;
      }
      case 'threshold': {
        const theta = param(
          sub('\\theta', e.id),
          e.params.threshold ?? 0,
          `${meaning}, threshold`,
          nodeUnit(e.origin),
          setByOf(m, inputKey('edge', e.id, 'params.threshold'))
        );
        expr = { op: 'gt', a: q0, b: theta, then: kExpr };
        break;
      }
      case 'ratio': {
        const num = e.params.numerator_node !== undefined ? level(e.params.numerator_node) : q0;
        const floor =
          (e.params.threshold ?? 0) > 0
            ? param(
                sub('\\varepsilon', e.id),
                e.params.threshold!,
                `${meaning}, floor`,
                '',
                setByOf(m, inputKey('edge', e.id, 'params.threshold'))
              )
            : param(
                '\\varepsilon',
                RATIO_EPSILON,
                'floor of a ratio’s denominator (GSSK_RATIO_EPSILON)',
                '',
                'given'
              );
        expr = {
          op: 'div',
          num: { op: 'mul', args: [kExpr, num] },
          den: level(control ?? origin),
          floor,
        };
        break;
      }
      case 'reversible':
        expr = { op: 'mul', args: [kExpr, { op: 'sub', a: q0, b: level(target) }] };
        break;
      case 'subtract':
        expr = {
          op: 'max0',
          arg: { op: 'mul', args: [kExpr, { op: 'sub', a: q0, b: level(control ?? origin) }] },
        };
        break;
    }
    addFlow(e.id, sub('J', e.id), expr, origin, target);
  }

  // Composites' own pathways (gssk.schema.json NodeParams).
  for (const n of m.nodes) {
    if (!COMPOSITE.includes(n.type)) continue;
    const body = memberId(n.id, 'body');
    const producer = n.type === 'producer';
    const name = `${labelOf(n.id)} ${producer ? 'respiration' : 'metabolism'}`;
    const field = producer ? 'k_respiration' : 'k_metabolism';
    const kv = n.params?.[field] ?? (producer ? DEFAULT_K_RESPIRATION : DEFAULT_K_METABOLISM);
    const kExpr = param(
      sub('k', name),
      kv,
      `${name}: ${labelOf(n.id)} to its heat`,
      T ? `1/${T}` : '',
      setByOf(m, inputKey('node', n.id, `params.${field}`))
    );
    addFlow(
      `${n.id}:${field}`,
      sub('J', name),
      { op: 'mul', args: [kExpr, level(body)] },
      body,
      memberId(n.id, 'heat')
    );
  }

  // Switches: k·s·Q of the first flow in, s on while the sensor is above θ.
  for (const n of m.nodes) {
    if (n.type !== 'switch') continue;
    const ins = (k.edges as unknown as ModelEdge[]).filter((e) => e.target === n.id);
    const outs = (k.edges as unknown as ModelEdge[]).filter((e) => e.origin === n.id);
    const name = swNames.get(n.id) ?? n.id;
    if (ins.length === 0 || outs.length !== 1) {
      if (outs.length > 1)
        unsupported.push(`${labelOf(n.id)} (switch): more than one flow out is not written yet`);
      continue;
    }
    const from = port(ins[0]!.origin);
    const sensorId = ins[1]?.origin ?? ins[0]!.origin;
    const kn = k.nodes.find((x) => x.id === n.id) as {
      params?: { k?: number; threshold?: number };
    };
    const s = sub('s', name);
    let state: Expr;
    if (sensorId === patternNodeId(n.id)) {
      const p = `${sub('p', name)}(t)`;
      definitions.push({ lhs: p, rhs: forcingTex(n.forcing!, m.config) });
      definitions.push({
        lhs: `${s}(t)`,
        rhs: `\\begin{cases} 1 & ${p} > ${PATTERN_THRESHOLD} \\\\ 0 & \\text{otherwise} \\end{cases}`,
      });
      state = {
        op: 'ref',
        tex: `${s}(t)`,
        expr: {
          op: 'gt',
          a: { op: 'fn', tex: p, forcing: n.forcing! },
          b: { op: 'num', value: PATTERN_THRESHOLD },
          then: { op: 'num', value: 1 },
        },
      };
    } else {
      const sensor = level(port(sensorId));
      const theta = param(
        sub('\\theta', name),
        kn.params?.threshold ?? 0,
        `${labelOf(n.id)}: on above`,
        nodeUnit(sensorId),
        setByOf(m, inputKey('node', n.id, 'params.threshold'))
      );
      definitions.push({
        lhs: s,
        rhs: `\\begin{cases} 1 & ${tex(sensor)} > ${tex(theta)} \\\\ 0 & \\text{otherwise} \\end{cases}`,
      });
      state = {
        op: 'ref',
        tex: s,
        expr: { op: 'gt', a: sensor, b: theta, then: { op: 'num', value: 1 } },
      };
    }
    const kExpr = param(
      sub('k', name),
      kn.params?.k ?? 0,
      `${labelOf(n.id)}: passes while on`,
      T ? `1/${T}` : '',
      setByOf(m, inputKey('node', n.id, 'params.k'))
    );
    addFlow(
      n.id,
      sub('J', name),
      { op: 'mul', args: [state, kExpr, level(from)] },
      from,
      port(outs[0]!.target)
    );
  }

  return {
    config: { ...m.config },
    balances: stocks.map((s) => ({
      node: s.id,
      symbol: Q(s.id),
      label: s.label,
      initial: s.initial,
      terms: terms.get(s.id) ?? [],
    })),
    flows,
    definitions,
    parameters,
    unsupported,
  };
}

/** LaTeX for an expression. */
export function tex(e: Expr): string {
  const wrap = (x: Expr) => (x.op === 'sub' ? `(${tex(x)})` : tex(x));
  switch (e.op) {
    case 'num':
      return texNumber(e.value);
    case 'sym':
    case 'fn':
    case 'level':
    case 'ref':
      return e.tex;
    case 'mul':
      return e.args.map(wrap).join(' ');
    case 'sub':
      return `${tex(e.a)} - ${tex(e.b)}`;
    case 'div':
      return `\\frac{${tex(e.num)}}{\\max(${tex(e.den)}, ${tex(e.floor)})}`;
    case 'sat':
      return `\\frac{${tex(e.num)}}{1 + ${tex(e.q)}/${tex(e.c)}}`;
    case 'max0':
      return `\\max\\bigl(0, ${tex(e.arg)}\\bigr)`;
    case 'gt':
      return `\\begin{cases} ${tex(e.then)} & ${tex(e.a)} > ${tex(e.b)} \\\\ 0 & \\text{otherwise} \\end{cases}`;
  }
}

/** An expression's value for these stock levels at time t. */
export function evaluate(
  e: Expr,
  levels: ReadonlyMap<string, number>,
  t: number,
  cfg: ModelConfig
): number {
  const ev = (x: Expr) => evaluate(x, levels, t, cfg);
  switch (e.op) {
    case 'num':
    case 'sym':
      return e.value;
    case 'fn':
      return evaluateForcing(e.forcing, t, cfg);
    case 'level':
      return levels.get(e.node) ?? 0;
    case 'ref':
      return ev(e.expr);
    case 'mul':
      return e.args.reduce((p, x) => p * ev(x), 1);
    case 'sub':
      return ev(e.a) - ev(e.b);
    case 'div':
      return ev(e.num) / Math.max(ev(e.den), ev(e.floor));
    case 'sat': {
      const c = ev(e.c);
      return c <= 1e-9 ? 0 : ev(e.num) / (1 + ev(e.q) / c);
    }
    case 'max0':
      return Math.max(0, ev(e.arg));
    case 'gt':
      return ev(e.a) > ev(e.b) ? ev(e.then) : 0;
  }
}

/** dQ/dt of every stock, by the printed equations, for these levels at time t. */
export function evaluateRates(
  eq: ModelEquations,
  levels: ReadonlyMap<string, number>,
  t: number
): Map<string, number> {
  const rates = new Map(eq.flows.map((f) => [f.symbol, evaluate(f.expr, levels, t, eq.config)]));
  return new Map(
    eq.balances.map((b) => [
      b.node,
      b.terms.reduce((s, x) => s + x.sign * (rates.get(x.flow) ?? 0), 0),
    ])
  );
}

/** A forcing waveform as a function of t, by the kernel's formulas (gssk.schema.json Forcing). */
export function forcingTex(f: Forcing, cfg: ModelConfig): string {
  const n = (v: number | undefined) => texNumber(v ?? 0);
  const tOn = f.t_on ?? cfg.t_start;
  const tau = tOn === 0 ? 't' : `(t - ${n(tOn)})`;
  const phased = f.phase ? `(${tau === 't' ? 't' : tau} - ${n(f.phase)})` : tau;
  const cases = (rows: [string, string][]) =>
    `\\begin{cases} ${rows.map(([v, c]) => `${v} & ${c}`).join(' \\\\ ')} \\end{cases}`;
  const frac = `${phased}/${n(f.period)}`;
  const fracPart = `\\bigl(${frac} - \\lfloor ${frac} \\rfloor\\bigr)`;
  let body: string;
  switch (f.waveform) {
    case 'step':
      body = cases([
        [n(f.v0), `t < ${n(tOn)}`],
        [n(f.v1), '\\text{otherwise}'],
      ]);
      break;
    case 'impulse':
      body = cases([
        [`${n(f.area)}/\\Delta t`, `${n(tOn)} \\le t < ${n(tOn)} + \\Delta t`],
        ['0', '\\text{otherwise}'],
      ]);
      break;
    case 'ramp':
      body = cases([
        [n(f.v0), `t < ${n(tOn)}`],
        [`${n(f.v0)} + ${n(f.slope)} ${tau}`, '\\text{otherwise}'],
      ]);
      break;
    case 'exponential':
      body = cases([
        [n(f.v0), `t < ${n(tOn)}`],
        [`${n(f.v0)} \\exp\\bigl(${n(f.rate)} ${tau}\\bigr)`, '\\text{otherwise}'],
      ]);
      break;
    case 'sine':
      body = `${n(f.mean)} + ${n(f.amplitude)} \\sin\\bigl(2\\pi ${frac}\\bigr)`;
      break;
    case 'square':
      body = cases([
        [`${n(f.mean)} + ${n(f.amplitude)}`, `${fracPart} < ${n(f.duty ?? 0.5)}`],
        [`${n(f.mean)} - ${n(f.amplitude)}`, '\\text{otherwise}'],
      ]);
      break;
    case 'sawtooth':
      body = `${n(f.mean)} + ${n(f.amplitude)} \\bigl(2 ${fracPart} - 1\\bigr)`;
      break;
    case 'jitter':
      body = `${n(f.mean)} + ${n(f.amplitude)} (2u - 1), \\quad u \\text{ uniform on } [0, 1) \\text{, drawn each step}`;
      break;
    case 'table':
      body = tableTex(f);
      break;
  }
  if (f.min !== undefined) body = `\\max\\bigl(${n(f.min)}, ${body}\\bigr)`;
  if (f.max !== undefined) body = `\\min\\bigl(${n(f.max)}, ${body}\\bigr)`;
  return body;
}

function tableTex(f: Forcing): string {
  const ts = f.times ?? [];
  const vs = f.values ?? [];
  const len = Math.min(ts.length, vs.length);
  if (len === 0) return '0';
  const n = texNumber;
  if (f.interpolation !== 'step') {
    const pts = ts.slice(0, len).map((t, i) => `(${n(t)}, ${n(vs[i]!)})`);
    return `\\text{linear through } ${pts.join(', ')}${f.extrapolation === 'cycle' ? ' \\text{, repeating}' : ''}`;
  }
  const rows: string[] = [`${n(vs[0]!)} & t < ${n(ts[1] ?? ts[0]!)}`];
  for (let i = 1; i < len - 1; i++)
    rows.push(`${n(vs[i]!)} & ${n(ts[i]!)} \\le t < ${n(ts[i + 1]!)}`);
  if (len > 1) rows.push(`${n(vs[len - 1]!)} & ${n(ts[len - 1]!)} \\le t`);
  const cycle =
    f.extrapolation === 'cycle'
      ? ` \\quad \\text{repeating every } ${n(ts[len - 1]! - ts[0]!)}`
      : '';
  return `\\begin{cases} ${rows.join(' \\\\ ')} \\end{cases}${cycle}`;
}

/** The balances (numbered, labelled eq:<stock id>) and the flows, definitions and initial levels. */
export function equationsLatex(eq: ModelEquations): string {
  const label = (id: string) => `eq:${id.replace(/[^A-Za-z0-9_:-]/g, '-')}`;
  const balance = (b: Balance) => {
    const rhs = b.terms.length
      ? b.terms
          .map((x, i) => (i === 0 ? (x.sign < 0 ? '-' : '') : x.sign < 0 ? ' - ' : ' + ') + x.flow)
          .join('')
      : '0';
    return `  \\frac{d${b.symbol}}{dt} &= ${rhs} \\label{${label(b.node)}}`;
  };
  const lines = [
    '\\begin{align}',
    eq.balances.map(balance).join(' \\\\\n'),
    '\\end{align}',
    '\\begin{align*}',
    [
      ...eq.flows.map((f) => `  ${f.symbol} &= ${tex(f.expr)}`),
      ...eq.definitions.map((d) => `  ${d.lhs} &= ${d.rhs}`),
      ...eq.balances.map((b) => `  ${b.symbol}(0) &= ${texNumber(b.initial)}`),
    ].join(' \\\\\n'),
    '\\end{align*}',
  ];
  return `${lines.join('\n')}\n`;
}

/** The table of every symbol (booktabs): symbol, meaning, value, unit, how it was set. */
export function parameterTableLatex(eq: ModelEquations): string {
  const rows = eq.parameters.map(
    (p) =>
      `  $${p.symbol}$ & ${texText(p.meaning)} & ${texNumber(p.value)} & ${texText(p.unit)} & ${p.setBy} \\\\`
  );
  return [
    '\\begin{tabular}{llrll}',
    '  \\toprule',
    '  Symbol & Meaning & Value & Unit & Set by \\\\',
    '  \\midrule',
    ...rows,
    '  \\bottomrule',
    '\\end{tabular}',
    '',
  ].join('\n');
}

/**
 * The equations, any notes on what is not written yet, and the parameter
 * table, headed by a comment naming the model and its hash (the run
 * manifest's), so a copy pasted into a paper can be marked stale when the
 * model changes.
 */
export function equationsDocument(m: StudioModel, modelHash: string): string {
  const eq = modelEquations(m);
  return [
    `% Equations of “${m.metadata.name}”, model ${modelHash}`,
    '% Generated by GSSK Studio from what the kernel runs. Needs amsmath and booktabs.',
    ...eq.unsupported.map((u) => `% Not written yet: ${u}`),
    equationsLatex(eq),
    parameterTableLatex(eq),
  ].join('\n');
}
