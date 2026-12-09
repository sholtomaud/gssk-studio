/**
 * A switch's on/off state at a point in a run (FR-RES-003). The kernel's
 * `switch` node holds no state of its own, so the studio works it out from
 * the same rule the kernel applies (GSSK `compute_switch_node`):
 *
 * - the switch's first flow in is what it passes, and its second flow in, if
 *   any, is its sensor; with one flow in, that flow is both;
 * - it is **on** while the sensor's level Q is strictly above the switch's
 *   `threshold` (unset: 0), and then passes k·Q of what it draws from;
 * - it is **off** otherwise, and passes nothing.
 *
 * "On" means flowing: a closed switch in Odum's (electrical) reading, an open
 * tap in a plumber's, which is why the studio says on/off and never
 * open/closed. `tests/kernel/switch.test.ts` holds this rule to the kernel's.
 */
import type { StudioModel } from './types.ts';

export interface SwitchInputs {
  /** The node the switch draws from: the origin of its first flow in. */
  flow: string;
  /** The node whose level the switch reads: its second flow in's origin, or `flow`. */
  sensor: string;
}

/** Where a switch draws from and what it reads, in the order the kernel sees its flows in. */
export function switchInputs(m: StudioModel, switchId: string): SwitchInputs | undefined {
  const ins = m.edges.filter((e) => e.target === switchId);
  const flow = ins[0]?.origin;
  if (flow === undefined) return undefined;
  return { flow, sensor: ins[1]?.origin ?? flow };
}

export interface SwitchState {
  on: boolean;
  sensor: string;
  /** The sensor's level at this time. */
  level: number;
  threshold: number;
}

/**
 * A switch's state given every node's level at one time, or undefined when
 * it is not a switch, has no flow in, or the sensor's level is unknown.
 */
export function switchState(
  m: StudioModel,
  switchId: string,
  levels: ReadonlyMap<string, number>
): SwitchState | undefined {
  const n = m.nodes.find((x) => x.id === switchId);
  if (n?.type !== 'switch') return undefined;
  const inputs = switchInputs(m, switchId);
  if (!inputs) return undefined;
  const level = levels.get(inputs.sensor);
  if (level === undefined || Number.isNaN(level)) return undefined;
  const threshold = n.params?.threshold ?? 0;
  return { on: level > threshold, sensor: inputs.sensor, level, threshold };
}
