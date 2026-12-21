/**
 * Reading what a building block carries (ADR 0017) from untrusted JSON: a
 * placed block's `_block` and `ports` on its group, and a block file's codes.
 * Shared by the model file reader and the block file reader.
 */
import {
  TRUST_LEVELS,
  type BlockCodes,
  type BlockPort,
  type PlacedBlock,
  type TrustLevel,
} from './types.ts';

type Json = Record<string, unknown>;

const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);
const strs = (v: unknown): string[] | undefined => {
  if (!Array.isArray(v)) return undefined;
  const out = v.filter((x): x is string => typeof x === 'string' && x !== '');
  return out.length ? out : undefined;
};

export function isTrustLevel(v: unknown): v is TrustLevel {
  return TRUST_LEVELS.includes(v as TrustLevel);
}

export function parseCodes(raw: unknown): BlockCodes | undefined {
  if (!isObj(raw)) return undefined;
  const out: BlockCodes = {};
  for (const k of ['sna', 'anzsic', 'isic', 'gics'] as const)
    if (str(raw[k])) out[k] = str(raw[k])!;
  for (const k of ['cpc', 'coicop'] as const) if (strs(raw[k])) out[k] = strs(raw[k])!;
  return Object.keys(out).length ? out : undefined;
}

/** Ports on symbols that exist, once each. */
export function parsePorts(raw: unknown, nodeIds: ReadonlySet<string>): BlockPort[] {
  const out: BlockPort[] = [];
  for (const rp of Array.isArray(raw) ? raw : []) {
    if (!isObj(rp)) continue;
    const node = str(rp.node);
    if (!node || !nodeIds.has(node) || out.some((p) => p.node === node)) continue;
    const direction = rp.direction === 'in' || rp.direction === 'out' ? rp.direction : 'both';
    out.push({
      node,
      ...(str(rp.label) ? { label: str(rp.label) } : {}),
      ...(str(rp.carrier) ? { carrier: str(rp.carrier) } : {}),
      direction,
    });
  }
  return out;
}

/** A group's `_block` and `ports`, as a model file stores them. */
export function placedBlockOf(
  rg: Json,
  nodeIds: ReadonlySet<string>
): { _block?: PlacedBlock; ports?: BlockPort[] } {
  const out: { _block?: PlacedBlock; ports?: BlockPort[] } = {};
  const rb = rg._block;
  if (isObj(rb) && str(rb.id) && str(rb.version) && str(rb.hash)) {
    const b: PlacedBlock = { id: str(rb.id)!, version: str(rb.version)!, hash: str(rb.hash)! };
    if (isTrustLevel(rb.trust)) b.trust = rb.trust;
    const codes = parseCodes(rb.codes);
    if (codes) b.codes = codes;
    if (strs(rb.references)) b.references = strs(rb.references)!;
    if (str(rb.population)) b.population = str(rb.population)!;
    const measures = parseMeasures(rb.measures);
    if (measures.length) b.measures = measures;
    out._block = b;
  }
  const ports = parsePorts(rg.ports, nodeIds);
  if (ports.length) out.ports = ports;
  return out;
}

/** A block's measures: data columns and what each observes or drives. */
export function parseMeasures(
  raw: unknown
): { column: string; target: string; unit?: string; label?: string }[] {
  const out: { column: string; target: string; unit?: string; label?: string }[] = [];
  for (const rm of Array.isArray(raw) ? raw : []) {
    if (!isObj(rm) || !str(rm.column) || !str(rm.target)) continue;
    out.push({
      column: str(rm.column)!,
      target: str(rm.target)!,
      ...(str(rm.unit) ? { unit: str(rm.unit) } : {}),
      ...(str(rm.label) ? { label: str(rm.label) } : {}),
    });
  }
  return out;
}
