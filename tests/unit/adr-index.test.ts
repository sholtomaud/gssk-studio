import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { adrIndex, readAdrs } from '../../scripts/adr-index.ts';

const adr = (n: string, title: string, status = 'accepted') =>
  `# ADR ${n} — ${title}\n\n**Status**: ${status} (issue #1)\n`;

/** The decision index and the SDK's types are generated, so no two PRs edit the same lines. */
describe('the decision index', () => {
  it('lists every decision by number, and says which are only proposed', () => {
    const text = adrIndex({
      '0002-b.md': adr('0002', 'Second', 'proposed'),
      '0001-a.md': adr('0001', 'First'),
    });
    expect(text.split('\n').filter((l) => l.startsWith('- '))).toEqual([
      '- [0001](0001-a.md): First',
      '- [0002](0002-b.md): Second (proposed)',
    ]);
  });

  it('refuses two decisions with one number, naming both', () => {
    expect(() =>
      adrIndex({ '0001-a.md': adr('0001', 'First'), '0001-b.md': adr('0001', 'Other') })
    ).toThrow(/0001-a\.md.*0001-b\.md/);
  });

  it('refuses a heading whose number is not the file’s, or a missing status', () => {
    expect(() => adrIndex({ '0002-a.md': adr('0001', 'First') })).toThrow(/0002-a\.md/);
    expect(() => adrIndex({ '0001-a.md': '# ADR 0001 — First\n' })).toThrow(/0001-a\.md.*Status/);
  });

  it('accepts the decisions in docs/adr', () => {
    const files = readAdrs();
    const listed = adrIndex(files).match(/^- /gm) ?? [];
    expect(listed.length).toBe(Object.keys(files).length);
    expect(listed.length).toBeGreaterThan(50);
  });
});

it('commits neither generated file', () => {
  const tracked = execFileSync(
    'git',
    ['ls-files', 'docs/adr/index.md', 'src/code/sdk-types.json'],
    { encoding: 'utf8' }
  );
  expect(tracked).toBe('');
});
