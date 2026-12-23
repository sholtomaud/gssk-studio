/**
 * The JSON the kernel is given (SPEC §7.1): the model without its editor-only
 * parts. The kernel would ignore `visual` and `_diagram`, but sending only
 * what it reads keeps the run manifest's model hash about the model, not the
 * layout — moving a symbol must not change a run's identity.
 */
import { carriersOf, conservedOf, unitOf } from './carriers.ts';
import { compileBilling } from './billing.ts';
import { capacityNodeId, ceilingOf, isSpill, refusedNodeId, refuseEdgeId } from './capacity.ts';
import { PATTERN_THRESHOLD, patternEdgeId, patternNodeId } from './pattern.ts';
import type { NodeType, StudioModel } from './types.ts';

/**
 * The member that holds a composite's state, by composite type. GSSK_Init
 * resolves a composite named as an edge END to its port, but not one named as
 * a CONTROL (kernel request K-1, SPEC §17): there the studio names the member
 * itself, `{instance}__{member}`, with the instance truncated as the kernel
 * truncates it.
 */
const STATE_MEMBER: Partial<Record<NodeType, string>> = {
  producer: 'body',
  consumer: 'body',
  misc_box: 'box',
};

export function memberId(instance: string, member: string): string {
  return `${instance.slice(0, 29)}__${member}`;
}

export interface KernelModel {
  metadata: { schema_version: 4; name: string };
  config: StudioModel['config'];
  nodes: Record<string, unknown>[];
  edges: Record<string, unknown>[];
  carriers?: { id: string; unit?: string; conserved: boolean }[];
}

function defined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/**
 * A switch with an on/off pattern (a forcing on the switch, ADR 0023). The
 * pinned kernel accepts a forcing on a switch but does not gate by it
 * (kernel request K-13, SPEC §17), so the pattern goes in as what it does gate
 * by: a hidden forced constant, wired in as the switch's sensor (its second
 * flow in, right after the flow it draws from), with threshold 0.5. A switch
 * with no flow in passes nothing either way and is sent as drawn.
 */
function patterned(m: StudioModel): Set<string> {
  const out = new Set<string>();
  for (const n of m.nodes)
    if (n.type === 'switch' && n.forcing && m.edges.some((e) => e.target === n.id)) out.add(n.id);
  return out;
}

/**
 * Storage ceilings (issue #84, ADR 0025). The pinned kernel has none (K-14,
 * SPEC §17), so a hard cap or a spill goes in as `subtract` logic,
 * J = k·max(0, Q − C), against a hidden constant `{id}__capacity` holding C:
 * a spill's overflow flows take it with their own k; a hard cap gets a hidden
 * flow `{id}__refuse` to a hidden sink `{id}__refused` with k = 1/dt, so the
 * excess goes as fast as it comes and the sink's level is the amount refused.
 */
function ceilings(m: StudioModel): {
  nodes: Record<string, unknown>[];
  edges: Record<string, unknown>[];
} {
  const nodes: Record<string, unknown>[] = [];
  const edges: Record<string, unknown>[] = [];
  const k = m.config.dt > 0 ? 1 / m.config.dt : 1;
  for (const n of m.nodes) {
    const c = ceilingOf(n);
    if (c === undefined) continue;
    const spills =
      n._capacity_kind === 'spill' && m.edges.some((e) => e.origin === n.id && isSpill(m, e));
    if (n._capacity_kind === 'spill' && !spills) continue;
    nodes.push({ id: capacityNodeId(n.id), type: 'constant', value: c });
    if (n._capacity_kind === 'hard') {
      nodes.push({ id: refusedNodeId(n.id), type: 'sink', value: 0 });
      edges.push({
        id: refuseEdgeId(n.id),
        origin: n.id,
        target: refusedNodeId(n.id),
        logic: 'subtract',
        params: { k, control_node: capacityNodeId(n.id) },
      });
    }
  }
  return { nodes, edges };
}

export function toKernelModel(m: StudioModel): KernelModel {
  const patterns = patterned(m);
  const caps = ceilings(m);
  const types = new Map(m.nodes.map((n) => [n.id, n.type]));
  /** A node reference the kernel reads as a level: a composite becomes its state member. */
  const level = (id: string | undefined): string | undefined => {
    if (id === undefined) return undefined;
    const t = types.get(id);
    const member = t ? STATE_MEMBER[t] : undefined;
    return member ? memberId(id, member) : id;
  };
  // Billed transactions (issue #79, ADR 0032): hidden amount owed, bill and payment.
  const billing = compileBilling(m, (id) => level(id)!);
  return {
    metadata: { schema_version: 4, name: m.metadata.name },
    config: { ...m.config },
    nodes: [
      ...m.nodes.map((n) =>
        patterns.has(n.id)
          ? defined({
              id: n.id,
              type: n.type,
              value: n.value,
              carrier: n.carrier,
              params: { ...n.params, threshold: PATTERN_THRESHOLD },
            })
          : defined({
              id: n.id,
              type: n.type,
              value: n.value,
              carrier: n.carrier,
              params:
                n.params && Object.keys(n.params).length
                  ? defined({ ...n.params, price_node: level(n.params.price_node) })
                  : undefined,
              forcing: n.forcing,
              quality_input: n.quality_input,
              output_mode: n.output_mode,
            })
      ),
      ...m.nodes
        .filter((n) => patterns.has(n.id))
        .map((n) => ({ id: patternNodeId(n.id), type: 'constant', value: 0, forcing: n.forcing })),
      ...caps.nodes,
      ...billing.nodes,
    ],
    edges: [
      ...m.edges.flatMap((e) => {
        const billed = billing.money.get(e.id);
        if (billed) return [billed];
        const spill = isSpill(m, e);
        const edge = defined({
          id: e.id,
          origin: e.origin,
          target: e.target,
          logic: spill ? 'subtract' : e.logic,
          carrier: e.carrier,
          params: spill
            ? { k: e.params.k, control_node: capacityNodeId(e.origin) }
            : defined({
                ...e.params,
                control_node: level(e.params.control_node),
                control_nodes: e.params.control_nodes?.map((c) => level(c)!),
                numerator_node: level(e.params.numerator_node),
              }),
          forcing: e.forcing,
          coupled_edge: e.coupled_edge,
          output_mode: e.output_mode,
        });
        const first = patterns.has(e.target) && m.edges.find((x) => x.target === e.target) === e;
        if (!first) return [edge];
        return [
          edge,
          {
            id: patternEdgeId(e.target),
            origin: patternNodeId(e.target),
            target: e.target,
            logic: 'linear',
            params: { k: 1 },
          },
        ];
      }),
      ...caps.edges,
      ...billing.edges,
    ],
    // Without a carrier list the kernel gets none, so older models keep their hash.
    // Built-in currencies a symbol or flow carries are sent as declared ones (ADR 0053).
    ...(carriersOf(m).length
      ? {
          carriers: carriersOf(m).map((c) =>
            defined({ id: c.id, unit: unitOf(c), conserved: conservedOf(c) })
          ) as { id: string; unit?: string; conserved: boolean }[],
        }
      : {}),
  };
}

/** The run manifest's model hash (FR-SIM-003): SHA-256 of the canonical kernel JSON. */
export async function kernelHash(m: StudioModel): Promise<string> {
  const bytes = new TextEncoder().encode(canonicalJson(toKernelModel(m)));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Canonical JSON: keys sorted, so equal models give equal strings and hashes. */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_k, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v
  );
}
