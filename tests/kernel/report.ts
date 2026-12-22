/**
 * The verification suite's report (issue #102). Each check records a row as
 * it runs; when VERIFY_REPORT names a file, the rows are written there as
 * JSON with a header (kernel pin, studio commit, date, Node.js), for
 * `scripts/report.ts` to turn into `report.tex`. Without it, nothing is written.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { afterAll } from 'vitest';
import {
  makeRow,
  REPORT_VERSION,
  type CheckRow,
  type Comparison,
  type RowInput,
  type VerificationReport,
} from '../../src/verify/report.ts';
import { pin } from './helpers.ts';

function studioCommit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

export interface Recorder {
  /** Record a check and return its observed value, for the test's own expect. */
  row(r: RowInput): number;
  comparison(c: Comparison): void;
}

export function verificationReport(): Recorder {
  const rows: CheckRow[] = [];
  const comparisons: Comparison[] = [];
  afterAll(() => {
    const out = process.env.VERIFY_REPORT;
    if (!out) return;
    const report: VerificationReport = {
      report_version: REPORT_VERSION,
      kernel: {
        version: pin.version,
        sha256: pin.sha256['gssk.wasm']!,
        repo: pin.repo,
        commit: pin.commit,
      },
      studio: { commit: studioCommit() },
      date: new Date().toISOString(),
      node: process.version,
      rows,
      comparisons,
    };
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
  });
  return {
    row(r) {
      rows.push(makeRow(r));
      return r.observed;
    },
    comparison(c) {
      comparisons.push(c);
    },
  };
}
