import { describe, expect, it } from 'vitest';
import {
  describeBound,
  fmt,
  judge,
  makeRow,
  reportCsv,
  reportTex,
  texEscape,
  type VerificationReport,
} from '../../src/verify/report.ts';

const report = (): VerificationReport => ({
  report_version: 1,
  kernel: {
    version: '5.3.0',
    sha256: 'a'.repeat(64),
    repo: 'https://example.org/gssk',
    commit: 'b'.repeat(40),
  },
  studio: { commit: 'c'.repeat(40) },
  date: '2026-12-21T00:00:00.000Z',
  node: 'v22.18.0',
  rows: [
    makeRow({
      id: 'drain/rk4/relative-error',
      requirement: 'NFR-VER-001',
      case: 'drain',
      method: 'rk4',
      dt: 0.1,
      quantity: 'relative error at t = 1',
      expected: 0,
      source: 'closed form V0·e^(−kt)',
      observed: 2.7e-8,
      bound: { op: '<', limit: 2e-6 },
    }),
    makeRow({
      id: 'fill/expm/K-15-order',
      requirement: 'K-15 (open)',
      case: 'fill_constant & 100%',
      method: 'expm',
      dt: null,
      quantity: 'order (dt 0.1 → 0.05)',
      expected: 1,
      source: 'H = δx − γ ln x',
      observed: 1.4,
      bound: { op: 'between', lo: 0.95, hi: 1.05 },
    }),
  ],
  comparisons: [
    {
      id: 'drain',
      label: 'drain: closed form',
      method: 'rk4',
      dt: 0.5,
      t: [0, 0.5, 1],
      observed: [10, 7.79, 6.07],
      exact: [10, 7.788, 6.065],
    },
  ],
});

describe('kernel verification report (issue #102)', () => {
  it('judges each kind of bound, and never passes a non-finite value', () => {
    expect(judge(1, { op: '<', limit: 2 })).toBe(true);
    expect(judge(2, { op: '<', limit: 2 })).toBe(false);
    expect(judge(2, { op: '<=', limit: 2 })).toBe(true);
    expect(judge(3, { op: '>', limit: 2 })).toBe(true);
    expect(judge(1, { op: 'between', lo: 0.9, hi: 1.1 })).toBe(true);
    expect(judge(1.2, { op: 'between', lo: 0.9, hi: 1.1 })).toBe(false);
    expect(judge(4, { op: '=', want: 4 })).toBe(true);
    expect(judge(NaN, { op: '>', limit: 0 })).toBe(false);
    expect(judge(Infinity, { op: '>', limit: 0 })).toBe(false);
  });

  it('writes the row’s tolerance and verdict from its bound', () => {
    const [a, b] = report().rows;
    expect(a).toMatchObject({ tolerance: '< 2.000e-6', pass: true });
    expect(b).toMatchObject({ tolerance: '0.95 to 1.05', pass: false });
    expect(describeBound({ op: '=', want: 4 })).toBe('= 4');
    expect(fmt(null)).toBe('');
    expect(fmt(0)).toBe('0');
    expect(fmt(4.0300812)).toBe('4.03008');
    expect(fmt(1e-12)).toBe('1.000e-12');
  });

  it('report.tex is an article with booktabs, the header, every row and a figure', () => {
    const tex = reportTex(report());
    expect(tex).toMatch(/^\\documentclass\[10pt,a4paper\]\{article\}/);
    expect(tex).toContain('\\usepackage{booktabs}');
    expect(tex).toContain('\\toprule');
    expect(tex).toContain('GSSK 5.3.0');
    expect(tex).toContain(`\\texttt{${'a'.repeat(64)}}`);
    expect(tex).toContain(`Studio commit & \\texttt{${'c'.repeat(40)}}`);
    expect(tex).toContain('Checks & 1 of 2 pass');
    expect(tex).toContain('$2.700\\times10^{-8}$');
    expect(tex).toContain('\\textbf{FAIL}');
    expect(tex).toContain('\\addplot[thick,black] coordinates {(0,10) (0.5,7.788) (1,6.065)};');
    expect(tex.trimEnd().endsWith('\\end{document}')).toBe(true);
  });

  it('escapes LaTeX specials and maps the suite’s symbols', () => {
    expect(texEscape('fill_constant & 100% #1 {x} $y ~ ^')).toBe(
      'fill\\_constant \\& 100\\% \\#1 \\{x\\} \\$y \\textasciitilde{} \\textasciicircum{}'
    );
    expect(texEscape('a\\b')).toBe('a\\textbackslash{}b');
    expect(texEscape('δx − γ·y → z')).toBe('$\\delta$x $-$ $\\gamma$$\\cdot$y $\\to$ z');
    expect(texEscape('Lotka–Volterra ≤ ≥ ×')).toBe('Lotka--Volterra $\\le$ $\\ge$ $\\times$');
    expect(texEscape('é')).toBe('?');
    // Nothing left that pdflatex would read as a command or a math shift by accident.
    const tex = reportTex(report());
    expect(tex).toContain('fill\\_constant \\& 100\\%');
  });

  it('writes the rows as CSV for a capsule’s tables', () => {
    const [head, first, second] = reportCsv(report()).trim().split('\n');
    expect(head).toBe(
      'id,requirement,case,method,dt,quantity,expected,source,observed,tolerance,pass'
    );
    expect(first).toBe(
      'drain/rk4/relative-error,NFR-VER-001,drain,rk4,0.1,relative error at t = 1,0,closed form V0·e^(−kt),2.7e-8,< 2.000e-6,true'
    );
    expect(second).toContain(',,order (dt 0.1 → 0.05),1,');
  });
});
