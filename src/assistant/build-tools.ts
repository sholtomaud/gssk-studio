/**
 * Building a model from a data source (issue #56, ADR 0040): survey a site
 * with describe_site, then build_from_data turns one plan (nested groups,
 * symbols, flows, bindings and roll-ups) into the turn's draft as one step.
 * DOM-free. Offered in the chat only, like the other data tools.
 *
 * - The plan is built on a copy: every binding's series is checked to exist
 *   before any is fetched, and a refusal anywhere leaves the draft alone.
 * - Every request goes through the data gate, which asks the person.
 * - Bound values are data (`by: "data"`); every other number in the plan is
 *   the assistant's assumption, marked with its reason (NFR-HON-002).
 */
import { tidyLayout } from '../diagram/layout.ts';
import { applySeries, setBinding } from '../data/bindings.ts';
import { distanceKm } from '../data/place.ts';
import { setRollup } from '../data/rollup.ts';
import { STEPS, type Series, type Site, type Step } from '../data/types.ts';
import { isNodeType, symbolFor } from '../model/catalogue.ts';
import { groupNodes } from '../model/groups.ts';
import { uniqueId } from '../model/ids.ts';
import { addNode, connect, findEdge, findNode } from '../model/ops.ts';
import { inputKey, markInputs } from '../model/provenance.ts';
import {
  BINDING_ROLES,
  EDGE_LOGICS,
  GAP_FILLS,
  ROLLUP_RULES,
  type DataBinding,
  type EdgeLogic,
  type Provenance,
  type Rollup,
  type RollupRule,
  type StudioModel,
} from '../model/types.ts';
import { timeUnitOf } from '../model/units.ts';
import {
  clip,
  dateOf,
  request,
  requestOf,
  siteKey,
  sourceOn,
  summary,
  variablesAt,
  type DataAccess,
} from './data-tools.ts';
import {
  n,
  oneOf,
  optNum,
  optOneOf,
  optStr,
  refuse,
  s,
  schema,
  str,
  type Args,
  type ToolSpec,
} from './tool-schema.ts';

/** How much one plan may bind and add. */
export const MAX_BUILD_BINDINGS = 12;
export const MAX_BUILD_SYMBOLS = 40;

export const BUILD_TOOLS: readonly ToolSpec[] = [
  {
    name: 'describe_site',
    description:
      'Survey a site before building: the series it offers (id, name, unit), its location where the source gave one, and the other sites your searches this turn returned, nearest first, with their distance in km. The person approves the request for its series.',
    parameters: schema({
      source: str('The data source id'),
      site: str('A site id, from search_data_source'),
    }),
  },
  {
    name: 'build_from_data',
    description: `Build a model from one data source in one step, as a plan: groups (nested by parent, packed or not), symbols in them, flows, bindings of symbols or flows to the source's series, and roll-ups of bound observations to a group. The ids in the plan are yours; the result maps them to the model's. Survey first with search_data_source and describe_site, and use only ids they returned. Every bound value comes from a fetch (the person approves the requests); every other number you give (a value, a k) is marked as your assumption, with its why. At most ${MAX_BUILD_BINDINGS} bindings and ${MAX_BUILD_SYMBOLS} symbols. Needs the model's time unit. Nothing is built if any part is refused. Then run_model and report what the checks and roll-ups say.`,
    parameters: schema({
      name: optStr('A name for what is built, such as the catchment'),
      source: str('The data source id, for every binding'),
      from: str('Start date, YYYY-MM-DD (00:00 UTC): model time 0 for every binding'),
      to: str('End date, YYYY-MM-DD (00:00 UTC)'),
      step: oneOf(STEPS, 'raw as recorded, or aggregated by hour, day or month'),
      groups: {
        type: 'array',
        items: schema({
          id: str('Your id for the group'),
          label: str('Its name'),
          parent: optStr('Your id of the group it sits in, or null'),
          packed: { type: 'boolean', description: 'Draw it packed, as one symbol' },
        }),
      },
      symbols: {
        type: 'array',
        items: schema({
          id: str('Your id for the symbol'),
          type: str('A symbol type, as add_symbol takes'),
          label: str('Its name'),
          group: optStr('Your id of its group, or null'),
          value: optNum('A starting value, or null; bindings set theirs from data'),
          why: optStr('Why that value'),
        }),
      },
      flows: {
        type: 'array',
        items: schema({
          id: str('Your id for the flow'),
          from: str('Your symbol id'),
          to: str('Your symbol id'),
          logic: optOneOf(EDGE_LOGICS, 'The flow logic, or null for the default'),
          k: optNum('Its rate, or null'),
          why: optStr('Why that rate'),
        }),
      },
      bindings: {
        type: 'array',
        items: schema({
          target: str('Your symbol id, or flow:<your flow id> to observe a flow'),
          role: oneOf(BINDING_ROLES, 'What the series is used as'),
          site: str('The site id'),
          variable: str('The series id at that site'),
          unit: optStr('Convert to this UCUM unit, or null'),
          fill: optOneOf(GAP_FILLS, 'Gaps: drop, hold or join; null for the role’s default'),
        }),
      },
      rollups: {
        type: 'array',
        items: schema({
          group: str('Your group id'),
          rule: optOneOf(ROLLUP_RULES, 'sum, mean, weighted, max or min; null for the default'),
          members: {
            type: 'array',
            items: { type: 'string' },
            description: 'Your ids of symbols in the group bound as observation',
          },
          weights: {
            type: ['array', 'null'],
            items: { type: 'number' },
            description: 'For weighted: one weight per member (an area), in order',
          },
        }),
      },
    }),
  },
];

export interface BuildOutcome {
  result: Record<string, unknown>;
  edit?: { model: StudioModel; step: string };
}

type Ctx = {
  draft: StudioModel;
  data?: DataAccess;
  now?: () => string;
  author: Pick<Provenance, 'provider' | 'model'>;
};

export async function runBuildTool(ctx: Ctx, name: string, a: Args): Promise<BuildOutcome> {
  const data = ctx.data;
  if (!data) refuse('Data sources are not available here.');
  const now = ctx.now?.() ?? new Date().toISOString();
  try {
    if (name === 'describe_site') return { result: await describeSite(data, a) };
    return await build(ctx, data, a, now);
  } catch (err) {
    refuse(err instanceof Error ? err.message : String(err));
  }
}

async function describeSite(data: DataAccess, a: Args): Promise<Record<string, unknown>> {
  const source = sourceOn(data, s(a, 'source'));
  const id = s(a, 'site')?.trim() || refuse('Give a site id, from search_data_source.');
  const site: Site = data.known.sites.get(siteKey(source.id, id)) ?? { id, name: id };
  const series = await variablesAt(data, source, id);
  const at = site.lat !== undefined && site.lon !== undefined ? site : undefined;
  const nearby = at
    ? [...data.known.sites.entries()]
        .filter(([k, x]) => k.startsWith(`${source.id}\n`) && x.id !== id)
        .flatMap(([, x]) =>
          x.lat !== undefined && x.lon !== undefined
            ? [
                {
                  id: x.id,
                  name: clip(x.name),
                  km: distanceKm(at as Required<Site>, x as Required<Site>),
                },
              ]
            : []
        )
        .sort((p, q) => p.km - q.km)
        .slice(0, 10)
        .map((x) => ({ ...x, km: Math.round(x.km * 10) / 10 }))
    : [];
  return {
    site: {
      id: site.id,
      name: clip(site.name),
      ...(at ? { lat: at.lat, lon: at.lon } : {}),
    },
    series: series.slice(0, 50).map((v) => ({ id: v.id, name: clip(v.name), unit: v.unit })),
    nearby,
    ...(at
      ? {}
      : { note: 'The source gave no location for this site, so nothing is listed near it.' }),
  };
}

const list = (a: Args, k: string): Args[] =>
  Array.isArray(a[k])
    ? (a[k] as unknown[]).filter((x): x is Args => !!x && typeof x === 'object')
    : [];
const plural = (k: number, one: string) => `${k} ${one}${k === 1 ? '' : 's'}`;

async function build(ctx: Ctx, data: DataAccess, a: Args, now: string): Promise<BuildOutcome> {
  const source = sourceOn(data, s(a, 'source'));
  const groups = list(a, 'groups');
  const symbols = list(a, 'symbols');
  const flows = list(a, 'flows');
  const binds = list(a, 'bindings');
  const rollups = list(a, 'rollups');
  if (!symbols.length) refuse('A plan needs at least one symbol.');
  if (symbols.length > MAX_BUILD_SYMBOLS)
    refuse(`A plan may add at most ${MAX_BUILD_SYMBOLS} symbols; this one has ${symbols.length}.`);
  if (binds.length > MAX_BUILD_BINDINGS)
    refuse(
      `A plan may bind at most ${MAX_BUILD_BINDINGS} series; this one has ${binds.length}. Build part of it, then bind the rest.`
    );
  if (!timeUnitOf(ctx.draft)) refuse('Set the model’s time unit first, with set_time_unit.');
  const from = dateOf(a, 'from');
  const to = dateOf(a, 'to');
  const step = s(a, 'step') as Step;
  if (!STEPS.includes(step)) refuse(`step must be one of: ${STEPS.join(', ')}.`);
  const mark = (why: string | undefined): Provenance => ({
    by: 'assistant',
    at: now,
    ...ctx.author,
    ...(why ? { why } : {}),
  });

  let m = ctx.draft;
  // Symbols, placed by the tidy at the end.
  const symId = new Map<string, string>();
  const groupOf = new Map<string, string>();
  for (const x of symbols) {
    const pid = s(x, 'id') ?? '';
    const type = s(x, 'type') ?? '';
    if (!pid || symId.has(pid))
      refuse(`Each symbol needs its own id; “${pid}” is missing or repeated.`);
    if (!isNodeType(type) || !symbolFor(type).palette)
      refuse(`“${type}” is not a symbol type you can add (symbol “${pid}”).`);
    const added = addNode(m, type, { x: 0, y: 0 }, s(x, 'label') ?? symbolFor(type).label);
    m = added.model;
    symId.set(pid, added.id);
    const value = n(x, 'value');
    if (value !== undefined) {
      findNode(m, added.id)!.value = value;
      markInputs(m, [inputKey('node', added.id, 'value')], mark(s(x, 'why')));
    }
    const g = s(x, 'group');
    if (g) groupOf.set(pid, g);
  }
  const sym = (pid: string | undefined, what: string): string =>
    (pid ? symId.get(pid) : undefined) ??
    refuse(`${what} names “${pid ?? ''}”, which is not a symbol in the plan.`);
  // Flows.
  const flowIds: Record<string, string> = {};
  for (const x of flows) {
    const pid = s(x, 'id') ?? '';
    const c = connect(m, sym(s(x, 'from'), `Flow “${pid}”`), sym(s(x, 'to'), `Flow “${pid}”`));
    if (!c.id) refuse(`Could not connect “${s(x, 'from')}” to “${s(x, 'to')}”.`);
    m = c.model;
    const e = findEdge(m, c.id)!;
    const logic = s(x, 'logic');
    if (logic) {
      if (!EDGE_LOGICS.includes(logic as EdgeLogic)) refuse(`“${logic}” is not a flow logic.`);
      e.logic = logic as EdgeLogic;
    }
    const k = n(x, 'k');
    if (k !== undefined) {
      e.params.k = k;
      markInputs(m, [inputKey('edge', c.id, 'params.k')], mark(s(x, 'why')));
    }
    flowIds[pid || c.id] = c.id;
  }
  // Groups, deepest first, so an outer group takes its inner ones whole.
  const planGroups = new Map(groups.map((g) => [s(g, 'id') ?? '', g]));
  const parentOf = (pid: string) => s(planGroups.get(pid) ?? {}, 'parent') ?? undefined;
  const depth = (pid: string, path: string[] = []): number => {
    const parent = parentOf(pid);
    if (!parent) return 0;
    if (!planGroups.has(parent))
      refuse(`Group “${pid}” sits in “${parent}”, which is not a group in the plan.`);
    if (path.includes(pid)) refuse(`Group “${pid}” sits inside itself.`);
    return 1 + depth(parent, [...path, pid]);
  };
  for (const [pid, g] of groupOf)
    if (!planGroups.has(g))
      refuse(`Symbol “${pid}” is in “${g}”, which is not a group in the plan.`);
  const within = (pid: string, gid: string): boolean => {
    for (let cur = groupOf.get(pid); cur; cur = parentOf(cur)) if (cur === gid) return true;
    return false;
  };
  const groupId = new Map<string, string>();
  for (const pid of [...planGroups.keys()].sort((p, q) => depth(q) - depth(p))) {
    const g = planGroups.get(pid)!;
    const members = [...symId.keys()].filter((x) => within(x, pid)).map((x) => symId.get(x)!);
    if (!members.length) refuse(`Group “${pid}” has no symbols in it.`);
    const made = groupNodes(m, members, s(g, 'label') ?? pid, g.packed !== false);
    if (!made.id) refuse(`Could not make group “${pid}”.`);
    m = made.model;
    groupId.set(pid, made.id);
  }
  // Bindings: all checked, and every series found at its site, before any is fetched.
  const planned: DataBinding[] = [];
  const taken = new Set((m._bindings ?? []).map((b) => b.id));
  for (const x of binds) {
    const named = s(x, 'target') ?? '';
    const target = named.startsWith('flow:')
      ? `flow:${flowIds[named.slice(5)] ?? refuse(`A binding names “${named}”, which is not a flow in the plan.`)}`
      : sym(named, 'A binding');
    const role = s(x, 'role');
    if (!BINDING_ROLES.includes(role as DataBinding['role']))
      refuse(`role must be one of: ${BINDING_ROLES.join(', ')}.`);
    const fill = s(x, 'fill');
    if (fill && !GAP_FILLS.includes(fill as (typeof GAP_FILLS)[number]))
      refuse(`fill must be one of: ${GAP_FILLS.join(', ')}.`);
    const unit = s(x, 'unit')?.trim();
    const site = s(x, 'site')?.trim() || refuse('Each binding names a site.');
    const variable = s(x, 'variable')?.trim() || refuse('Each binding names a series.');
    const id = uniqueId('bind', taken);
    taken.add(id);
    const transform: NonNullable<DataBinding['transform']> = {
      ...(unit ? { unit } : {}),
      ...(fill ? { fill: fill as (typeof GAP_FILLS)[number] } : {}),
    };
    const b: DataBinding = {
      id,
      target,
      role: role as DataBinding['role'],
      source: source.id,
      site,
      variable,
      from,
      to,
      step,
      by: 'assistant',
      ...(Object.keys(transform).length ? { transform } : {}),
    };
    m = setBinding(m, b);
    planned.push(b);
  }
  for (const b of planned) {
    const offered = await variablesAt(data, source, b.site);
    const v = offered.find((x) => x.id === b.variable);
    if (!v)
      refuse(
        `${b.site} offers no series “${b.variable}”. It offers: ${
          offered
            .slice(0, 20)
            .map((x) => `${x.id} (${x.unit})`)
            .join('; ') || 'none the studio can read'
        }.`
      );
    b.variableName = v.name;
    const siteName = data.known.siteNames.get(siteKey(source.id, b.site));
    if (siteName) b.siteName = siteName;
    m = setBinding(m, b);
  }
  // Roll-ups: members are observation bindings of symbols in the group.
  const pending: Rollup[] = [];
  for (const [i, x] of rollups.entries()) {
    const gp = s(x, 'group') ?? '';
    const gid =
      groupId.get(gp) ??
      refuse(`Roll-up ${i + 1} names “${gp}”, which is not a group in the plan.`);
    const names = Array.isArray(x.members)
      ? x.members.filter((v): v is string => typeof v === 'string')
      : [];
    const members = names.map((pid) => {
      const target = sym(pid, `Roll-up ${i + 1}`);
      const b =
        planned.find((p) => p.target === target && p.role === 'observation') ??
        refuse(
          `Roll-up ${i + 1}: “${pid}” is not bound as an observation, and only observations roll up.`
        );
      return `data-${b.id}`;
    });
    const rule = (s(x, 'rule') ?? 'mean') as RollupRule;
    if (!ROLLUP_RULES.includes(rule)) refuse(`“${rule}” is not a roll-up rule.`);
    const r: Rollup = { id: `rollup-${gid}`, group: gid, rule, members };
    if (rule === 'weighted') {
      const w = Array.isArray(x.weights) ? x.weights : [];
      if (w.length !== members.length) refuse(`Roll-up ${i + 1} needs one weight per member.`);
      r.weights = Object.fromEntries(members.map((id, j) => [id, Number(w[j])]));
    }
    pending.push(r);
  }
  // Fetch each series (the person approves), then set what it binds.
  const fetched: Record<string, unknown>[] = [];
  for (const b of planned) {
    const series: Series = await request(source, () => data.fetch(source, requestOf(b), false));
    m = applySeries(m, b.id, series, now);
    fetched.push(summary(m, b, series));
  }
  for (const r of pending) m = setRollup(m, r);
  m = tidyLayout(m);
  return {
    result: {
      symbols: Object.fromEntries(symId),
      flows: flowIds,
      groups: Object.fromEntries(groupId),
      bindings: fetched,
      rollups: pending.map((r) => r.id),
    },
    edit: {
      model: m,
      step: `Build “${s(a, 'name') ?? 'model'}” from ${source.name}: ${plural(symbols.length, 'symbol')}, ${plural(flows.length, 'flow')}, ${plural(groups.length, 'group')}, ${plural(planned.length, 'binding')}, ${plural(pending.length, 'roll-up')}`,
    },
  };
}
