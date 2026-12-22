import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hashTree, PIN_FILE } from '../../scripts/emulator-files.ts';

/**
 * The Write pane's latex-emulator (ADR 0035) is a build pinned by commit and
 * SHA-256, like vendor/gssk: every vendored file is pinned and unchanged.
 * Update it with `npm run emulator:update -- <commit>`, never by hand.
 */
describe('vendor/latex-emulator matches its pin', () => {
  const dir = 'vendor/latex-emulator';
  const pin = JSON.parse(readFileSync(`${dir}/${PIN_FILE}`, 'utf8')) as {
    repo: string;
    commit: string;
    sha256: Record<string, string>;
  };

  it('names the emulator repository and a full commit', () => {
    expect(pin.repo).toBe('https://github.com/sholtomaud/latex-emulator');
    expect(pin.commit).toMatch(/^[0-9a-f]{40}$/);
  });

  it('every file is pinned with its hash, and nothing else is vendored', () => {
    expect(hashTree(dir)).toEqual(pin.sha256);
  });

  it('carries the licences of the fonts and dictionaries it ships', () => {
    expect(Object.keys(pin.sha256)).toEqual(
      expect.arrayContaining(['GUST-FONT-LICENSE.TXT', 'en_US.LICENSE', 'en_GB.LICENSE'])
    );
  });
});
