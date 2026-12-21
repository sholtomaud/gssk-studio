/**
 * Turn the verification suite's JSON (issue #102) into `report.tex` and
 * `report.csv`, and, with --pdf, `report.pdf` through pdflatex.
 *
 *   VERIFY_REPORT=verification/report.json npx vitest run tests/kernel/verification.test.ts
 *   node scripts/report.ts verification/report.json verification [--pdf]
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { reportCsv, reportTex, type VerificationReport } from '../src/verify/report.ts';

const [input, outDir = '.', ...flags] = process.argv.slice(2);
if (!input) {
  console.error('usage: node scripts/report.ts <report.json> [out-dir] [--pdf]');
  process.exit(2);
}
const report = JSON.parse(readFileSync(input, 'utf8')) as VerificationReport;
writeFileSync(join(outDir, 'report.tex'), reportTex(report));
writeFileSync(join(outDir, 'report.csv'), reportCsv(report));
const failed = report.rows.filter((r) => !r.pass);
console.log(
  `report.tex: ${report.rows.length} checks, ${failed.length} failed, ${report.comparisons.length} figures`
);
if (flags.includes('--pdf')) {
  // Twice, for the longtable's column widths.
  for (let i = 0; i < 2; i++) {
    execFileSync('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', 'report.tex'], {
      cwd: outDir,
      stdio: i ? 'inherit' : 'ignore',
    });
  }
  console.log(`report.pdf written to ${outDir}`);
}
if (failed.length) process.exitCode = 1;
