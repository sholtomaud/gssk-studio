/**
 * The assistant's data tools (issue #53, FR-AST-001, ADR 0040): find a series
 * and bind it to a symbol, as a person does in the inspector. DOM-free.
 *
 * - A source is used only while the person has it on; no tool can turn one on,
 *   and none sees a key.
 * - Every request goes through the data egress gate, which asks the person.
 * - Values come from the source (NFR-HON-002): they are marked `by: "data"`,
 *   and the binding records that the assistant made it. A scale or offset is
 *   the assistant's own number, so it needs a reason and is marked as such.
 * - Results are summaries (range, count, unit, hash), never whole series.
 * - An edit lands on the turn's draft, for the card the person applies.
 */
import {
  applySeries,
  bindingProblems,
  removeBinding,
  scalingWords,
  seriesInModelTime,
  seriesName,
  setBinding,
} from '../data/bindings.ts';
import { DataEgressRefused } from '../data/egress.ts';
import { DEFAULT_KM, distanceKm, MAX_KM, placeQuery } from '../data/place.ts';
import { sourceById, SOURCES } from '../data/registry.ts';
import {
  STEPS,
  type Series,
  type SeriesRequest,
  type Site,
  type SourceDescriptor,
  type Step,
  type Variable,
} from '../data/types.ts';
import { uniqueId } from '../model/ids.ts';
import {
  BINDING_ROLES,
  GAP_FILLS,
  type BindingRole,
  type DataBinding,
  type GapFill,
  type StudioModel,
} from '../model/types.ts';
import { conversionFactor, parseUnit, timeUnitOf } from '../model/units.ts';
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

/** The app's data sources as the tools reach them: through its settings, gate and cache. */
interface DataDeps {
  isOn: (sourceId: string) => boolean;
  search: (source: SourceDescriptor, query: string) => Promise<Site[]>;
  variables: (source: SourceDescriptor, site: string) => Promise<Variable[]>;
  /** `fresh` skips the cache. */
  fetch: (source: SourceDescriptor, req: SeriesRequest, fresh: boolean) => Promise<Series>;
}

export interface DataAccess extends DataDeps {
  /** What the sources have said so far, so a name is the source's and nothing is asked twice. */
  known: {
    siteNames: Map<string, string>;
    variables: Map<string, Variable[]>;
    /** Each site a search returned, by source and id, for describe_site (issue #56). */
    sites: Map<string, Site>;
  };
}

export function dataAccess(deps: DataDeps): DataAccess {
  return { ...deps, known: { siteNames: new Map(), variables: new Map(), sites: new Map() } };
}

const SOURCE = oneOf(
  SOURCES.map((x) => x.id),
  'The data source (list_data_sources says which are on)'
);

export const DATA_TOOLS: readonly ToolSpec[] = [
  {
    name: 'list_data_sources',
    description:
      'The data sources the app knows (river flows and levels, rainfall, prices, the person’s own local server): which are on, what each measures and in which unit, its licence and limits, whether it can be searched by location, and today’s date. Only the person can turn a source on, in Settings → Data sources: if the one needed is off, tell them so.',
    parameters: schema({}),
  },
  {
    name: 'search_data_source',
    description:
      'Search a source that is on for sites or tickers by name or code, or near a location (nearest first), or, with site, list the series that site offers. The person approves each request. Use the ids it returns; never guess one.',
    parameters: schema({
      source: SOURCE,
      query: optStr(
        'A name or code; with a location, keep only sites whose name or measurements contain these words, such as “rainfall”; or null'
      ),
      latitude: optNum('Decimal degrees, to search near a location; or null'),
      longitude: optNum('Decimal degrees, west negative; or null'),
      within_km: optNum(`How far from the location (default ${DEFAULT_KM}, at most ${MAX_KM})`),
      site: optStr('A site id, to list its series instead of searching; or null'),
    }),
  },
  {
    name: 'bind_data_source',
    description:
      'Bind a symbol or flow to a source’s series and fetch it (the person approves the request). Roles: observation (any symbol or flow: a series to fit and compare with), forcing (a source or constant: the series drives it), initial (a storage: starts at the series’ first value). The values are the source’s, marked as data, not your assumption. Model time 0 is the start of from, so give every binding in a model the same from. Needs the model’s time unit. Returns a summary: the range, count, unit and hash.',
    parameters: schema({
      target: str('The symbol id or flow id'),
      role: oneOf(BINDING_ROLES, 'What the series is used as'),
      source: SOURCE,
      site: str('The site id, from search_data_source'),
      variable: str('The series id at that site, from search_data_source'),
      from: str('Start date, YYYY-MM-DD (00:00 UTC)'),
      to: str('End date, YYYY-MM-DD (00:00 UTC)'),
      step: oneOf(STEPS, 'raw as recorded, or aggregated by hour, day or month'),
      unit: optStr('Convert to this UCUM unit, or null to keep the source’s'),
      scale: optNum('Multiply by this after converting, or null. Your own number: say why'),
      offset: optNum('Then add this, or null. Your own number: say why'),
      fill: optOneOf(
        GAP_FILLS,
        'Gaps: drop, hold the last value, or join linearly; null for the role’s default'
      ),
      why: optStr('Why this scale or offset, in a few words; needed when you set one'),
    }),
  },
  {
    name: 'unbind_data_source',
    description:
      'Remove a binding and what it set (its observations or its forcing; a storage keeps its starting value). describe_model lists the bindings.',
    parameters: schema({ binding: str('The binding id') }),
  },
  {
    name: 'fetch_bound_data',
    description:
      'Fetch bound series again from their sources (the person approves each request) and set what they bind. Says which changed. The range is the binding’s own; to move it, bind again.',
    parameters: schema({ binding: optStr('A binding id, or null for every binding') }),
  },
];

export interface DataOutcome {
  result: Record<string, unknown>;
  /** The draft it makes, and its line on the card. */
  edit?: { model: StudioModel; step: string };
}

const MAX_SITES = 20;
export const day = (t: number) => new Date(t).toISOString().slice(0, 10);
export const siteKey = (source: string, site: string) => `${source}\n${site}`;
/** Text from a source, kept short: it is outside content going back to the model. */
export const clip = (text: string) => (text.length > 120 ? `${text.slice(0, 119)}…` : text);

/** The person's “no”, which is not to be asked again; any other failure is itself. */
export class Declined extends Error {}

/** A request's answer, or a refusal the assistant can act on. */
export async function request<T>(source: SourceDescriptor, work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (err) {
    if (err instanceof DataEgressRefused && err.message === 'Not fetched.')
      throw new Declined(
        `The person chose not to send this request to ${source.name}. Do not try again unless they ask.`
      );
    throw err;
  }
}

export function sourceOn(data: DataAccess, id: string | undefined): SourceDescriptor {
  const source = id ? sourceById(id) : undefined;
  if (!source)
    refuse(
      `There is no data source “${id ?? ''}”. Use one of: ${SOURCES.map((x) => x.id).join(', ')}.`
    );
  if (!data.isOn(source.id))
    refuse(
      `${source.name} is turned off. Only the person can turn it on, in Settings → Data sources; ask them to.`
    );
  return source;
}

export async function variablesAt(
  data: DataAccess,
  source: SourceDescriptor,
  site: string
): Promise<Variable[]> {
  const key = siteKey(source.id, site);
  const known = data.known.variables.get(key);
  if (known) return known;
  const found = await request(source, () => data.variables(source, site));
  data.known.variables.set(key, found);
  return found;
}

/** The model's bindings as describe_model lists them. */
export function describeBindings(m: StudioModel): unknown[] {
  return (m._bindings ?? []).map((b) => ({
    binding: b.id,
    target: b.target,
    role: b.role,
    source: b.source,
    series: clip(seriesName(b)),
    from: day(b.from),
    to: day(b.to),
    step: b.step,
    ...(b.transform ? { transform: b.transform } : {}),
    ...(b.by ? { by: b.by } : {}),
    ...(b.fetched
      ? { fetched: b.fetched.at, points: b.fetched.points, sha256: b.fetched.sha256 }
      : { fetched: null }),
  }));
}

function range(values: readonly number[]) {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max, first: values[0], last: values.at(-1) };
}

/** What a tool says of a series: its range, count, units and hash, never its values. */
export function summary(m: StudioModel, b: DataBinding, series: Series): Record<string, unknown> {
  const used = seriesInModelTime(m, b, series);
  return {
    binding: b.id,
    target: b.target,
    role: b.role,
    series: clip(seriesName(b)),
    fetched: {
      points: series.t.length,
      gaps: series.v.filter((v) => v === null).length,
      unit: series.unit,
      from: day(series.t[0]!),
      to: day(series.t.at(-1)!),
    },
    used: { points: used.values.length, unit: used.unit, ...range(used.values) },
    model_time: { from: used.times[0], to: used.times.at(-1), unit: m.metadata._time_unit },
    sha256: series.provenance.sha256,
    retrieved: series.provenance.retrievedAt,
    licence: series.provenance.licence,
    attribution: series.provenance.attribution,
  };
}

export const requestOf = (b: DataBinding): SeriesRequest => ({
  site: b.site,
  variable: b.variable,
  from: b.from,
  to: b.to,
  step: b.step,
});

function targetLabel(m: StudioModel, target: string): string {
  if (target.startsWith('flow:')) return `flow ${target.slice(5)}`;
  return `“${m.nodes.find((x) => x.id === target)?.visual.label ?? target}”`;
}

const ROLE_WORDS: Record<BindingRole, string> = {
  observation: 'observations',
  forcing: 'its forcing',
  initial: 'its initial value',
};

export function dateOf(a: Args, key: string): number {
  const text = s(a, key) ?? '';
  const t = /^\d{4}-\d\d-\d\d$/.test(text) ? Date.parse(`${text}T00:00:00Z`) : Number.NaN;
  // Date.parse may roll 31 February over into March.
  if (!Number.isFinite(t) || day(t) !== text) refuse(`${key} must be a date, YYYY-MM-DD.`);
  return t;
}

function oneOfArg<T extends string>(a: Args, key: string, values: readonly T[]): T {
  const v = s(a, key);
  if (!values.includes(v as T)) refuse(`${key} must be one of: ${values.join(', ')}.`);
  return v as T;
}

/** Run one data tool on the draft. Refuses (with the reason) rather than fail the turn. */
export async function runDataTool(
  ctx: { draft: StudioModel; data?: DataAccess; now?: () => string },
  name: string,
  a: Args
): Promise<DataOutcome> {
  const data = ctx.data;
  // Removing a binding reaches no source.
  if (name === 'unbind_data_source') return unbind(ctx.draft, s(a, 'binding'));
  if (!data) refuse('Data sources are not available here.');
  const now = ctx.now?.() ?? new Date().toISOString();
  try {
    switch (name) {
      case 'list_data_sources':
        return { result: list(data, now) };
      case 'search_data_source':
        return { result: await search(data, a) };
      case 'bind_data_source':
        return await bind(ctx.draft, data, a, now);
      default:
        return await refresh(ctx.draft, data, s(a, 'binding'), now);
    }
  } catch (err) {
    refuse(err instanceof Error ? err.message : String(err));
  }
}

function list(data: DataAccess, now: string): Record<string, unknown> {
  return {
    today: now.slice(0, 10),
    sources: SOURCES.map((x) => ({
      id: x.id,
      name: x.name,
      on: data.isOn(x.id),
      about: x.about,
      measures: x.quantities.map((q) => `${q.name} (${q.unit})`),
      searchable_by_location: !!x.searchesNear,
      licence: x.licence.name,
      terms: x.terms,
      // No source with a key can be turned on until keys can be stored (issue #51).
      key: x.needsKey ? 'needed, none stored' : 'not needed',
    })),
    note: 'Only the person can turn a source on, in Settings → Data sources.',
  };
}

async function search(data: DataAccess, a: Args): Promise<Record<string, unknown>> {
  const source = sourceOn(data, s(a, 'source'));
  const siteId = s(a, 'site')?.trim();
  if (siteId) {
    const series = await variablesAt(data, source, siteId);
    return {
      site: siteId,
      series: series.slice(0, 50).map((v) => ({ id: v.id, name: clip(v.name), unit: v.unit })),
      ...(series.length ? {} : { note: 'That site offers no series the studio can read.' }),
    };
  }
  const words = s(a, 'query')?.trim() ?? '';
  const lat = n(a, 'latitude');
  const lon = n(a, 'longitude');
  if ((lat === undefined) !== (lon === undefined))
    refuse('A location needs both latitude and longitude.');
  const here = lat !== undefined && lon !== undefined ? { lat, lon } : undefined;
  if (here && !source.searchesNear)
    refuse(`${source.name} cannot be searched by location; search it by name.`);
  if (here && (Math.abs(here.lat) > 90 || Math.abs(here.lon) > 180))
    refuse('That is not a latitude and longitude in decimal degrees.');
  if (!here && !words) refuse('Give a query, a location or a site.');
  const km = Math.min(MAX_KM, Math.max(0.1, n(a, 'within_km') ?? DEFAULT_KM));
  const found = await request(source, () =>
    data.search(source, here ? placeQuery({ ...here, km }) : words)
  );
  for (const x of found) {
    data.known.siteNames.set(siteKey(source.id, x.id), x.name);
    data.known.sites.set(siteKey(source.id, x.id), x);
  }
  // A place search takes no words, so they are matched here, on names and what is measured.
  const has = (x: Site) =>
    [x.name, ...(x.offers ?? [])].join(' ').toLowerCase().includes(words.toLowerCase());
  const matching = here && words ? found.filter(has) : found;
  const offers = [...new Set(found.flatMap((x) => x.offers ?? []))].slice(0, 30).map(clip);
  return {
    found: matching.length,
    sites: matching.slice(0, MAX_SITES).map((x) => ({
      id: x.id,
      name: clip(x.name),
      ...(x.offers?.length ? { measures: x.offers.slice(0, 10).map(clip) } : {}),
      ...(here && x.lat !== undefined && x.lon !== undefined
        ? { km: Math.round(distanceKm(here, { lat: x.lat, lon: x.lon }) * 10) / 10 }
        : {}),
    })),
    ...(!matching.length && found.length
      ? {
          note: `${found.length} sites there, none matching “${words}”.${offers.length ? ` They measure: ${offers.join(', ')}.` : ''}`,
        }
      : {}),
  };
}

async function bind(m: StudioModel, data: DataAccess, a: Args, now: string): Promise<DataOutcome> {
  const source = sourceOn(data, s(a, 'source'));
  const given = s(a, 'target') ?? '';
  const isNode = m.nodes.some((x) => x.id === given);
  const target = !isNode && m.edges.some((e) => e.id === given) ? `flow:${given}` : given;
  const role = oneOfArg(a, 'role', BINDING_ROLES);
  const site = s(a, 'site')?.trim() || refuse('Give a site id, from search_data_source.');
  const variable = s(a, 'variable')?.trim() ?? '';
  const why = s(a, 'why')?.trim();
  const unit = s(a, 'unit')?.trim();
  const scale = n(a, 'scale');
  const offset = n(a, 'offset');
  const fill = a.fill == null ? undefined : oneOfArg<GapFill>(a, 'fill', GAP_FILLS);
  const transform: NonNullable<DataBinding['transform']> = {
    ...(unit ? { unit } : {}),
    ...(scale !== undefined ? { scale } : {}),
    ...(offset !== undefined ? { offset } : {}),
    ...(fill ? { fill } : {}),
  };
  const scaling = scalingWords(transform);
  if (scaling && !why)
    refuse('A scale or offset is your own number, not the source’s: say why you chose it.');

  // A forcing or initial value holds one series; the same series twice is one observation.
  const old = (m._bindings ?? []).find(
    (b) =>
      b.target === target &&
      b.role === role &&
      (role !== 'observation' ||
        (b.source === source.id && b.site === site && b.variable === variable))
  );
  const b: DataBinding = {
    id: old?.id ?? uniqueId('bind', new Set((m._bindings ?? []).map((x) => x.id))),
    target,
    role,
    source: source.id,
    site,
    variable,
    from: dateOf(a, 'from'),
    to: dateOf(a, 'to'),
    step: oneOfArg<Step>(a, 'step', STEPS),
    by: 'assistant',
    ...(Object.keys(transform).length ? { transform } : {}),
  };
  // Everything that can be refused without the network is, before the person is asked.
  const problems = bindingProblems(m, b);
  if (problems.length) refuse(problems.join(' '));
  if (!timeUnitOf(m)) refuse('Set the model’s time unit first, with set_time_unit.');

  const offered = await variablesAt(data, source, site);
  const v = offered.find((x) => x.id === variable);
  if (!v)
    refuse(
      `${site} offers no series “${variable}”. It offers: ${
        offered
          .slice(0, 20)
          .map((x) => `${x.id} (${clip(x.name)}, ${x.unit})`)
          .join('; ') || 'none the studio can read'
      }.`
    );
  if (unit && unit !== v.unit) {
    const f = parseUnit(v.unit);
    const t = parseUnit(unit);
    if (!f.ok || !t.ok || conversionFactor(f.unit, t.unit) === undefined)
      refuse(`The series is in ${v.unit}, which cannot be converted to ${unit}.`);
  }
  b.variableName = v.name;
  const siteName = data.known.siteNames.get(siteKey(source.id, site));
  if (siteName) b.siteName = siteName;

  const series = await request(source, () => data.fetch(source, requestOf(b), false));
  const next = applySeries(setBinding(m, b), b.id, series, now, why);
  const others = [
    ...new Set(
      (m._bindings ?? []).filter((x) => x.id !== b.id && x.from !== b.from).map((x) => day(x.from))
    ),
  ];
  return {
    result: {
      ...summary(m, b, series),
      ...(others.length
        ? {
            note: `Other bindings start on ${others.join(', ')}, and each binding’s start is model time 0, so the series do not line up. Bind them with the same from.`,
          }
        : {}),
    },
    edit: {
      model: next,
      step: `${old ? 'Rebind' : 'Bind'} ${targetLabel(m, target)} to ${seriesName(b)} as ${ROLE_WORDS[role]} (${source.name}, ${day(b.from)} to ${day(b.to)})${scaling ? `, ${scaling}: ${why}` : ''}`,
    },
  };
}

function findBinding(m: StudioModel, id: string | undefined): DataBinding {
  const all = m._bindings ?? [];
  const b = all.find((x) => x.id === id);
  if (!b)
    refuse(
      all.length
        ? `There is no binding “${id ?? ''}”. The model has: ${all.map((x) => `${x.id} (${x.target})`).join(', ')}.`
        : 'Nothing in this model is bound to a data source.'
    );
  return b;
}

function unbind(m: StudioModel, id: string | undefined): DataOutcome {
  const b = findBinding(m, id);
  return {
    result: { unbound: b.id, target: b.target, role: b.role },
    edit: {
      model: removeBinding(m, b.id),
      step: `Unbind ${targetLabel(m, b.target)} from ${seriesName(b)}`,
    },
  };
}

async function refresh(
  m: StudioModel,
  data: DataAccess,
  id: string | undefined,
  now: string
): Promise<DataOutcome> {
  const which = id ? [findBinding(m, id)] : (m._bindings ?? []);
  if (!which.length) refuse('Nothing in this model is bound to a data source.');
  let next = m;
  const refreshed: Record<string, unknown>[] = [];
  const failed: { binding: string; error: string }[] = [];
  for (const b of which) {
    try {
      const source = sourceOn(data, b.source);
      const series = await request(source, () => data.fetch(source, requestOf(b), true));
      next = applySeries(next, b.id, series, now);
      refreshed.push({
        ...summary(m, b, series),
        changed: series.provenance.sha256 !== b.fetched?.sha256,
      });
    } catch (err) {
      failed.push({ binding: b.id, error: err instanceof Error ? err.message : String(err) });
      if (err instanceof Declined) break;
    }
  }
  if (!refreshed.length) refuse(failed.map((f) => `${f.binding}: ${f.error}`).join(' '));
  return {
    result: { refreshed, ...(failed.length ? { failed } : {}) },
    edit: {
      model: next,
      step: `Refresh bound data: ${which
        .filter((b) => refreshed.some((r) => r.binding === b.id))
        .map(seriesName)
        .join('; ')}`,
    },
  };
}
