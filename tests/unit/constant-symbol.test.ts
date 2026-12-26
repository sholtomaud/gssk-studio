/**
 * A constant is drawn as Odum's source (ADR 0053): a fixed force from outside,
 * a circle with its label, not a box with a k in it. Every flow has its own k,
 * so k never needs a symbol of its own.
 */
import { describe, expect, it } from 'vitest';
import { symbolFor } from '../../src/model/catalogue.ts';
import { SYMBOL_DEFS } from '../../src/diagram/symbols.ts';
import { defaultIconChoice } from '../../src/diagram/icons.ts';

describe('a constant is drawn as a source', () => {
  it('uses the source’s symbol and size, and says what it is', () => {
    const c = symbolFor('constant');
    const s = symbolFor('source');
    expect(c.symbol).toBe(s.symbol);
    expect(c.half).toEqual(s.half);
    expect(c.label).toBe('Constant source');
    expect(c.palette).toBe(false);
  });

  it('no symbol draws a k as if the rate were a node', () => {
    expect(SYMBOL_DEFS).not.toContain('odum-constant');
    expect(SYMBOL_DEFS).not.toMatch(/>k<\/text>/);
  });
});

describe('the icon picker’s first choice', () => {
  it('says it is the default picture for the symbol, not a symbol of its own', () => {
    expect(defaultIconChoice('constant')).toBe('Default picture (Constant)');
    expect(defaultIconChoice('storage')).toBe('Default picture (Tank)');
  });
});
