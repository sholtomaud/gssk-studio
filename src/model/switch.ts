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
 *
 * A switch with an on/off **pattern** (a forcing on the switch, ADR 0023)
 * reads the pattern instead of a sensor: on while its level at the playback
 * time is above 0.5. `tests/kernel/switch-pattern.test.ts` holds that to the
 * kernel's flow.
 */
import { PATTERN_THRESHOLD, patternLevel } from './pattern.ts';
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
  /** The node whose level it reads; for a pattern, the switch itself. */
  sensor: string;
  /** The sensor's level at this time, or the pattern's. */
  level: number;
  threshold: number;
  /** Set when an on/off pattern, not a sensor, sets it. */
  pattern?: true;
}

/**
 * A switch's state given every node's level at time `t`, or undefined when it
 * is not a switch, has no flow in, or the sensor's level (for a pattern, the
 * time) is unknown.
 */
export function switchState(
  m: StudioModel,
  switchId: string,
  levels: ReadonlyMap<string, number>,
  t?: number
): SwitchState | undefined {
  const n = m.nodes.find((x) => x.id === switchId);
  if (n?.type !== 'switch') return undefined;
  const inputs = switchInputs(m, switchId);
  if (!inputs) return undefined;
  if (n.forcing) {
    if (t === undefined || !Number.isFinite(t)) return undefined;
    const level = patternLevel(n.forcing, t, m.config);
    return {
      on: level > PATTERN_THRESHOLD,
      sensor: switchId,
      level,
      threshold: PATTERN_THRESHOLD,
      pattern: true,
    };
  }
  const level = levels.get(inputs.sensor);
  if (level === undefined || Number.isNaN(level)) return undefined;
  const threshold = n.params?.threshold ?? 0;
  return { on: level > threshold, sensor: inputs.sensor, level, threshold };
}
