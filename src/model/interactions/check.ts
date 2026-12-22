/**
 * Which flows can interact (issue #75, ADR 0049). Units can't say whether a
 * physical mechanism couples two inputs (J = k·A·B is always dimensionally
 * consistent), so a process is checked by what its flows are and by the
 * conservation laws. Each check passes, warns or fails, with a reason:
 *
 * 1. donor: some input brings available energy;
 * 2. mechanism: a named class whose preconditions the carriers meet;
 * 3. mass: a declared balance closes by species, a reaction by element;
 * 4. energy: in = product + used energy (first law);
 * 5. second-law: a heat sink with flow, product energy below energy in,
 *    efficiency below the mechanism's limit;
 * 6. hierarchy: on a run, the product's transformity above its main input's.
 *
 * A check with nothing to go on is left out, so a model that says nothing
 * about its physics gets no complaints but the heat sink. Emergy is not
 * balanced (it follows the algebra, #76). The checks decide; an assistant's
 * proposal never marks itself valid (NFR-HON-002). Pure and DOM-free.
 */
import { emergyByAlgebra, hierarchyProblems } from '../emergy/algebra.ts';
import { toEmergyGraph } from '../emergy/model.ts';
import { pathways, processesOf } from '../processes.ts';
import type { Issue } from '../validate.ts';
import type {
  Carrier,
  EnergyForm,
  MechanismClass,
  Phase,
  Process,
  ProcessMechanism,
  StudioModel,
} from '../types.ts';
import { matchLibrary } from './library.ts';

export type CheckName = 'donor' | 'mechanism' | 'mass' | 'energy' | 'second-law' | 'hierarchy';

export interface CheckResult {
  check: CheckName;
  status: 'pass' | 'warn' | 'fail';
  reason: string;
}

/** Each mechanism class: the energy forms that can drive it, and what it is. */
export const MECHANISMS: Record<
  MechanismClass,
  {
    title: string;
    donors: readonly EnergyForm[];
    changesPhase: boolean;
    limit?: number;
    limitWhy?: string;
  }
> = {
  radiative: { title: 'radiative absorption', donors: ['radiant'], changesPhase: true },
  heat: {
    title: 'heat transfer and phase change',
    donors: ['thermal', 'radiant', 'chemical', 'electrical'],
    changesPhase: true,
  },
  chemical: {
    title: 'chemical or biochemical reaction',
    donors: ['chemical', 'thermal', 'electrical', 'radiant'],
    changesPhase: false,
  },
  mechanical: {
    title: 'mechanical work',
    donors: ['mechanical', 'electrical'],
    changesPhase: false,
  },
  biological: {
    title: 'biological production',
    donors: ['radiant', 'chemical'],
    changesPhase: false,
    limit: 0.06,
    limitWhy:
      'the theoretical ceiling of photosynthesis, about 6 % of sunlight (Zhu, Long and Ort 2008)',
  },
  labour: {
    title: 'human labour and assets acting on materials',
    donors: ['chemical', 'electrical', 'mechanical'],
    changesPhase: false,
  },
  control: {
    title: 'control by information or money',
    donors: [],
    changesPhase: false,
  },
};

const ELEMENT = /([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g;

/** A chemical formula by element: `Ca(OH)2` → { Ca: 1, O: 2, H: 2 }. */
export function parseFormula(formula: string): Record<string, number> {
  if (!/^[A-Z][A-Za-z0-9()]*$/.test(formula)) throw new Error(`“${formula}” is not a formula`);
  const stack: Record<string, number>[] = [{}];
  let consumed = 0;
  for (const m of formula.matchAll(ELEMENT)) {
    consumed += m[0].length;
    const top = stack[stack.length - 1]!;
    if (m[1]) top[m[1]] = (top[m[1]] ?? 0) + (m[2] ? Number(m[2]) : 1);
    else if (m[3]) stack.push({});
    else if (m[4]) {
      const group = stack.pop();
      const outer = stack[stack.length - 1];
      if (!group || !outer) throw new Error(`“${formula}” has an unmatched “)”`);
      const times = m[5] ? Number(m[5]) : 1;
      for (const [el, x] of Object.entries(group)) outer[el] = (outer[el] ?? 0) + x * times;
    }
  }
  if (stack.length !== 1 || consumed !== formula.length)
    throw new Error(`“${formula}” is not a formula`);
  return stack[0]!;
}

function elements(side: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [sp, coeff] of Object.entries(side))
    for (const [el, x] of Object.entries(parseFormula(sp))) out[el] = (out[el] ?? 0) + x * coeff;
  return out;
}

const near = (a: number, b: number) =>
  Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** Where two sides differ, as “O: 2 in, 4 out”. */
function mismatch(a: Record<string, number>, b: Record<string, number>): string[] {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((k) => !near(a[k] ?? 0, b[k] ?? 0))
    .map((k) => `${k}: ${a[k] ?? 0} in, ${b[k] ?? 0} out`);
}

interface Input {
  node: string;
  label: string;
  carrier?: Carrier;
}

function carrierOf(m: StudioModel, id: string | undefined): Carrier | undefined {
  return id ? m.carriers?.find((c) => c.id === id) : undefined;
}

/** A process's inputs, main input first, each with its carrier (the node's, else its flow's). */
function inputsOf(m: StudioModel, p: Process): Input[] {
  const ways = pathways(m, p.id);
  const ids = [p.input, ...p.controls.map((c) => c.node)].filter((x): x is string => !!x);
  return ids.map((id) => {
    const n = m.nodes.find((x) => x.id === id);
    const flow = id === p.input ? (ways.product ?? ways.heat) : ways.uses.get(id);
    return {
      node: id,
      label: n?.visual.label ?? id,
      carrier: carrierOf(m, n?.carrier) ?? carrierOf(m, flow?.carrier),
    };
  });
}

const isDonor = (c: Carrier | undefined) =>
  c?._role === 'donor' ||
  (c?._role === undefined && c?._energy_form !== undefined && c._energy_form !== 'none');

/** The checks on one process; with a run's flows, the energy hierarchy too. */
export function checkInteraction(
  m: StudioModel,
  p: Process,
  flows?: ReadonlyMap<string, number>
): CheckResult[] {
  const out: CheckResult[] = [];
  const mech = p.mechanism;
  const inputs = inputsOf(m, p);
  const product = m.nodes.find((n) => n.id === p.target);
  const productCarrier =
    carrierOf(m, product?.carrier) ?? carrierOf(m, pathways(m, p.id).product?.carrier);
  const described = inputs.filter(
    (i) => i.carrier?._energy_form !== undefined || i.carrier?._role !== undefined
  );

  // 1. An energy donor.
  const donors = inputs.filter((i) => isDonor(i.carrier));
  if (donors.length)
    out.push({
      check: 'donor',
      status: 'pass',
      reason: `${donors.map((d) => d.label).join(', ')} bring${donors.length === 1 ? 's' : ''} available energy.`,
    });
  else if (described.length === inputs.length && inputs.length > 0)
    out.push({
      check: 'donor',
      status: 'fail',
      reason: `No energy donor: none of ${inputs.map((i) => i.label).join(', ')} brings available energy, so nothing drives production.`,
    });
  else if (described.length || mech)
    out.push({
      check: 'donor',
      status: 'warn',
      reason: `Say what energy ${inputs
        .filter((i) => !described.includes(i))
        .map((i) => i.label)
        .join(
          ', '
        )} bring${inputs.length - described.length === 1 ? 's' : ''} (their carrier’s energy form or role).`,
    });

  // 2. A mechanism of a known class.
  const forms = inputs.map((i) => i.carrier?._energy_form ?? 'none');
  const phaseChange = inputs.some(
    (i) =>
      !!productCarrier?._species &&
      i.carrier?._species === productCarrier._species &&
      !!i.carrier?._phase &&
      !!productCarrier._phase &&
      i.carrier._phase !== productCarrier._phase
  );
  if (mech) {
    const spec = MECHANISMS[mech.class];
    const problems: string[] = [];
    if (
      spec.donors.length &&
      !inputs.some((i) => spec.donors.includes(i.carrier?._energy_form as EnergyForm))
    )
      problems.push(`${spec.title} needs a ${spec.donors.join(', ')} input, and none is`);
    if (phaseChange && !spec.changesPhase)
      problems.push(
        `${spec.title} can’t change ${productCarrier!._species} from ${inputs.find((i) => i.carrier?._species === productCarrier!._species)!.carrier!._phase} to ${productCarrier!._phase}: that takes heat or radiation`
      );
    const gaps: string[] = [];
    if (mech.class === 'chemical' && !mech.reaction)
      gaps.push('give the reaction’s equation, so it can be balanced by element');
    if (!mech.citation) gaps.push('cite where the mechanism comes from');
    out.push(
      problems.length
        ? { check: 'mechanism', status: 'fail', reason: `${problems.join('; ')}.` }
        : gaps.length
          ? { check: 'mechanism', status: 'warn', reason: `${spec.title}: ${gaps.join('; ')}.` }
          : { check: 'mechanism', status: 'pass', reason: `${spec.title} (${mech.citation}).` }
    );
  } else if (described.length) {
    const matches = matchLibrary(forms, productCarrier?._phase as Phase | undefined);
    out.push({
      check: 'mechanism',
      status: 'warn',
      reason: matches.length
        ? `No mechanism named. It looks like ${matches.map((e) => `${e.title.toLowerCase()} (${e.mechanism})`).join(' or ')}: name one, with a citation.`
        : 'No mechanism named, and none in the library fits: name one, with a citation, or it stays an assumption.',
    });
  }

  // 3. Mass continuity.
  if (mech?.reaction || mech?.mass) {
    const problems: string[] = [];
    try {
      if (mech.reaction) {
        const d = mismatch(elements(mech.reaction.reactants), elements(mech.reaction.products));
        if (d.length) problems.push(`the reaction does not balance (${d.join('; ')})`);
      }
    } catch (e) {
      problems.push((e as Error).message);
    }
    if (mech.mass) {
      const d = mismatch(mech.mass.in, mech.mass.out);
      if (d.length) problems.push(`mass is not conserved (${d.join('; ')})`);
    }
    out.push(
      problems.length
        ? { check: 'mass', status: 'fail', reason: `${problems.join('; ')}.` }
        : { check: 'mass', status: 'pass', reason: 'Mass balances by species and element.' }
    );
  }

  // 4. Energy continuity (first law).
  const en = mech?.energy;
  if (en) {
    out.push(
      near(en.in, en.product + en.heat)
        ? { check: 'energy', status: 'pass', reason: 'Energy in = product + used energy.' }
        : {
            check: 'energy',
            status: 'fail',
            reason: `Energy in (${en.in}) is not product (${en.product}) + used energy (${en.heat}).`,
          }
    );
  }

  // 5. Second law.
  const ways = pathways(m, p.id);
  const sink = p.sink && m.nodes.some((n) => n.id === p.sink && n.type === 'sink');
  const second: string[] = [];
  if (!sink || !ways.heat || !(ways.heat.params.k > 0))
    second.push('it has no heat sink with flow: every real process degrades some energy');
  if (en) {
    const eff = en.in > 0 ? en.product / en.in : Infinity;
    if (!(en.heat > 0) || eff >= 1)
      second.push('its product has as much energy as went in, or more');
    else {
      const limit = MECHANISMS[mech!.class].limit;
      if (limit !== undefined && eff > limit)
        second.push(
          `its efficiency ${eff.toFixed(3)} is above ${MECHANISMS[mech!.class].limitWhy}`
        );
      const t = mech!.temperatures;
      if (t && t.hot > t.cold && t.cold > 0) {
        const carnot = 1 - t.cold / t.hot;
        if (eff > carnot)
          second.push(
            `its efficiency ${eff.toFixed(3)} is above the Carnot limit ${carnot.toFixed(3)} for ${t.hot} K and ${t.cold} K`
          );
      }
    }
  }
  out.push(
    second.length
      ? { check: 'second-law', status: 'fail', reason: `Second law: ${second.join('; ')}.` }
      : { check: 'second-law', status: 'pass', reason: 'Used energy goes to a heat sink.' }
  );

  // 6. Energy hierarchy, on a run.
  if (flows && m.nodes.some((n) => n.quality_input !== undefined)) {
    const g = toEmergyGraph(m, flows);
    const probs = hierarchyProblems(g, emergyByAlgebra(g)).filter((x) => x.node === p.id);
    out.push(
      probs.length
        ? {
            check: 'hierarchy',
            status: 'fail',
            reason: `Its product’s transformity (${probs[0]!.productTransformity.toPrecision(3)}) is below its main input’s (${probs[0]!.inputTransformity.toPrecision(3)}): energy from nowhere, or an input left out.`,
          }
        : { check: 'hierarchy', status: 'pass', reason: 'Transformity rises through it.' }
    );
  }
  return out;
}

/** The checks on every process, as model issues (FR-VAL-001): a fail warns, a warn informs. */
export function interactionIssues(m: StudioModel): Issue[] {
  const issues: Issue[] = [];
  for (const p of processesOf(m)) {
    if (!p.input || !p.target) continue;
    const product = pathways(m, p.id).product;
    for (const r of checkInteraction(m, p)) {
      if (r.status === 'pass') continue;
      issues.push({
        severity: r.status === 'fail' ? 'warning' : 'info',
        code: `interaction-${r.check}`,
        message: `${p.label ?? 'Interaction'}: ${r.reason}`,
        ...(product ? { ref: { kind: 'edge' as const, id: product.id } } : {}),
      });
    }
  }
  return issues;
}

export type { ProcessMechanism };

const isRec = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const amounts = (v: unknown): Record<string, number> | undefined => {
  if (!isRec(v)) return undefined;
  const out = Object.fromEntries(
    Object.entries(v).filter((kv): kv is [string, number] => fin(kv[1]))
  );
  return Object.keys(out).length ? out : undefined;
};

/** A process's mechanism from a file, or undefined if it isn't one (issue #75). */
export function parseMechanism(raw: unknown): ProcessMechanism | undefined {
  if (!isRec(raw) || !Object.hasOwn(MECHANISMS, raw.class as string)) return undefined;
  const out: ProcessMechanism = { class: raw.class as MechanismClass };
  if (typeof raw.citation === 'string' && raw.citation) out.citation = raw.citation;
  if (typeof raw.library === 'string' && raw.library) out.library = raw.library;
  if (isRec(raw.reaction)) {
    const reactants = amounts(raw.reaction.reactants);
    const products = amounts(raw.reaction.products);
    if (reactants && products) out.reaction = { reactants, products };
  }
  if (isRec(raw.mass)) {
    const i = amounts(raw.mass.in);
    const o = amounts(raw.mass.out);
    if (i && o) out.mass = { in: i, out: o };
  }
  const e = raw.energy;
  if (isRec(e) && fin(e.in) && fin(e.product) && fin(e.heat))
    out.energy = {
      in: e.in,
      product: e.product,
      heat: e.heat,
      ...(typeof e.unit === 'string' && e.unit ? { unit: e.unit } : {}),
    };
  const t = raw.temperatures;
  if (isRec(t) && fin(t.hot) && fin(t.cold)) out.temperatures = { hot: t.hot, cold: t.cold };
  return out;
}
