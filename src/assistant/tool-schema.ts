/**
 * What the assistant's tool files share: a tool's shape, the helpers that
 * write its strict JSON Schema, how arguments are read, and how a tool
 * refuses. DOM-free.
 */

/** A tool as offered to a provider: name, what it does, and a strict JSON Schema for its arguments. */
export interface ToolSpec {
  name: string;
  description: string;
  parameters: JsonSchema;
}

export interface JsonSchema {
  type: 'object';
  properties: Record<string, unknown>;
  required: string[];
  additionalProperties: false;
}

export const str = (description: string) => ({ type: 'string', description });
export const num = (description: string) => ({ type: 'number', description });
export const optNum = (description: string) => ({ type: ['number', 'null'], description });
export const optStr = (description: string) => ({ type: ['string', 'null'], description });
export const oneOf = (values: readonly string[], description: string) => ({
  type: 'string',
  enum: [...values],
  description,
});
export const optOneOf = (values: readonly string[], description: string) => ({
  type: ['string', 'null'],
  enum: [...values, null],
  description,
});

/** Strict: every property listed and required; optional ones take null. */
export function schema(properties: Record<string, unknown>): JsonSchema {
  return {
    type: 'object',
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  };
}

// ---- arguments and refusals ----

export type Args = Record<string, unknown>;

export const s = (a: Args, k: string): string | undefined =>
  typeof a[k] === 'string' ? (a[k] as string) : undefined;
export const n = (a: Args, k: string): number | undefined =>
  typeof a[k] === 'number' && Number.isFinite(a[k]) ? (a[k] as number) : undefined;

export class Refused extends Error {}

export function refuse(message: string): never {
  throw new Refused(message);
}
