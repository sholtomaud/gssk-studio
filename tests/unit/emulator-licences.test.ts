import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The fonts in vendor/latex-emulator are redistributed, so the licence each
 * ships under goes with them: GUST for Latin Modern and TeX Gyre, the SIL Open
 * Font License for Libertine, Biolinum, Libertinus and Inconsolata (the ACM
 * class's). A new font family fails here until someone says whose it is.
 */
describe('vendor/latex-emulator carries its fonts’ licences', () => {
  const dir = 'vendor/latex-emulator';
  const fonts = readdirSync(`${dir}/assets`).filter((f) => f.endsWith('.woff2'));
  const GUST = /^(lm|latinmodern|termes)/;
  const OFL = /^(libertine|libertinus|biolinum|inconsolata)/;

  it('knows the licence of every font', () => {
    expect(fonts.length).toBeGreaterThan(0);
    expect(fonts.filter((f) => !GUST.test(f) && !OFL.test(f))).toEqual([]);
  });

  it('ships the Open Font License beside the fonts under it', () => {
    if (!fonts.some((f) => OFL.test(f))) return;
    expect(readFileSync(`${dir}/OFL-LIBERTINE.TXT`, 'utf8')).toContain('SIL OPEN FONT LICENSE');
  });
});
