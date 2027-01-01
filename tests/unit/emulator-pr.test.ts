import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

/**
 * scripts/emulator-pr.ts keeps one pull request open with latex-emulator's
 * latest build (ADR 0035). Run here as the workflow runs it, against a real
 * git remote and a stand-in `gh` that records what it is asked.
 */
const SCRIPT = resolve('scripts/emulator-pr.ts');
const VENDOR = 'vendor/latex-emulator';
const PIN = `${VENDOR}/EMULATOR_PIN.json`;
const sha = (c: string) => c.repeat(40);

let root: string;
let work: string;
let build: string;

const git = (...args: string[]) => execFileSync('git', args, { cwd: work, encoding: 'utf8' });

/** Write a vendored build: one file named for its content, and its pin. */
function writeBuild(dir: string, commit: string, content: string): void {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `main-${content}.js`), content);
  const sha256 = { [`main-${content}.js`]: content };
  writeFileSync(join(dir, 'EMULATOR_PIN.json'), JSON.stringify({ commit, sha256 }));
}

interface Pr {
  number: number;
  ref: string;
  state?: 'open' | 'closed';
  /** The repository its branch is in; null once a fork is deleted. */
  repo?: string | null;
}

function run(prs: Pr[] = [], failCreate = false) {
  const log = join(root, 'gh.log');
  rmSync(log, { force: true });
  const list = prs.map((p) => ({
    number: p.number,
    state: p.state ?? 'open',
    head: { ref: p.ref, repo: p.repo === null ? null : { full_name: p.repo ?? 'me/studio' } },
  }));
  writeFileSync(join(root, 'prs.json'), JSON.stringify(list));
  const r = spawnSync(process.execPath, [SCRIPT, build], {
    cwd: work,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${root}/bin:${process.env.PATH}`,
      GITHUB_REPOSITORY: 'me/studio',
      GH_DIR: root,
      GH_FAIL_CREATE: failCreate ? '1' : '',
    },
  });
  const calls = existsSync(log)
    ? readFileSync(log, 'utf8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as { method: string; path: string; body: Record<string, string> })
    : [];
  return { ...r, calls, wrote: calls.filter((c) => c.method !== 'GET') };
}

const branches = () =>
  git('ls-remote', '--heads', 'origin')
    .trim()
    .split('\n')
    .map((l) => l.split('refs/heads/')[1])
    .sort();
const pinOn = (branch: string) =>
  (JSON.parse(git('show', `origin/${branch}:${PIN}`)) as { commit: string }).commit;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'emulator-pr-'));
  work = join(root, 'work');
  build = join(root, 'build');
  mkdirSync(join(root, 'bin'));
  const gh = join(root, 'bin/gh');
  writeFileSync(
    gh,
    `#!/usr/bin/env node
const fs = require('node:fs');
const a = process.argv.slice(2);
const i = a.indexOf('-X');
const method = i < 0 ? 'GET' : a[i + 1];
const path = a.find((x) => x.startsWith('repos/'));
const body = a.includes('--input') ? JSON.parse(fs.readFileSync(0, 'utf8')) : {};
fs.appendFileSync(process.env.GH_DIR + '/gh.log', JSON.stringify({ method, path, body }) + '\\n');
if (method === 'GET') {
  const all = JSON.parse(fs.readFileSync(process.env.GH_DIR + '/prs.json', 'utf8'));
  process.stdout.write(JSON.stringify(path.includes('state=open') ? all.filter((p) => p.state === 'open') : all));
} else if (method === 'POST' && path.endsWith('/pulls')) {
  if (process.env.GH_FAIL_CREATE) { console.error('not permitted to create pull requests'); process.exit(1); }
  process.stdout.write(JSON.stringify({ number: 9, html_url: 'https://example.test/9' }));
}
`
  );
  chmodSync(gh, 0o755);
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', join(root, 'remote.git')]);
  execFileSync('git', ['clone', '-q', join(root, 'remote.git'), work], { stdio: 'ignore' });
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.test');
  git('checkout', '-q', '-B', 'main');
  writeBuild(join(work, VENDOR), sha('a'), 'one');
  git('add', '-A');
  git('commit', '-qm', 'first');
  git('push', '-q', 'origin', 'main');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** Main gains a commit pinning another build, as a merged update does. */
function mainMovesTo(commit: string, content: string): void {
  git('checkout', '-q', '-B', 'main', 'origin/main');
  writeBuild(join(work, VENDOR), commit, content);
  git('add', '-A');
  git('commit', '-qm', 'update');
  git('push', '-q', 'origin', 'main');
}

describe('emulator-pr', () => {
  it('opens a pull request with the new build, and starts CI on it', () => {
    writeBuild(build, sha('b'), 'two');
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    const branch = 'emulator-update/bbbbbbb';
    expect(branches()).toEqual([branch, 'main']);
    expect(pinOn(branch)).toBe(sha('b'));
    // The old build's files are gone, and nothing outside the folder changed.
    expect(git('diff', '--name-only', '--no-renames', 'origin/main', `origin/${branch}`)).toBe(
      `${PIN}\n${VENDOR}/main-one.js\n${VENDOR}/main-two.js\n`
    );
    expect(r.wrote.map((c) => `${c.method} ${c.path}`)).toEqual([
      'POST repos/me/studio/pulls',
      'POST repos/me/studio/actions/workflows/ci.yml/dispatches',
    ]);
    expect(r.wrote[0]!.body).toMatchObject({ head: branch, base: 'main' });
    expect(r.wrote[0]!.body.body).toContain(`compare/${sha('a')}...${sha('b')}`);
    expect(r.wrote[1]!.body).toEqual({ ref: branch });
  });

  it('does nothing when the new commits leave the build as it is', () => {
    writeBuild(build, sha('b'), 'one');
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(r.wrote).toEqual([]);
    expect(branches()).toEqual(['main']);
  });

  it('adds to the open pull request rather than opening another', () => {
    writeBuild(build, sha('b'), 'two');
    run();
    const branch = 'emulator-update/bbbbbbb';
    const before = git('rev-parse', `origin/${branch}`).trim();
    writeBuild(build, sha('c'), 'three');
    const r = run([{ number: 9, ref: branch }]);
    expect(r.status, r.stderr).toBe(0);
    expect(branches()).toEqual([branch, 'main']);
    expect(pinOn(branch)).toBe(sha('c'));
    // On top of the last commit, never a force-push.
    expect(git('rev-parse', `origin/${branch}~1`).trim()).toBe(before);
    expect(r.wrote.map((c) => `${c.method} ${c.path}`)).toEqual([
      'PATCH repos/me/studio/pulls/9',
      'POST repos/me/studio/actions/workflows/ci.yml/dispatches',
    ]);
    expect(r.wrote[0]!.body.title).toContain('ccccccc');
  });

  it('leaves the open pull request alone when it already has this build', () => {
    writeBuild(build, sha('b'), 'two');
    run();
    const r = run([{ number: 9, ref: 'emulator-update/bbbbbbb' }]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.wrote).toEqual([]);
  });

  it('replaces the open pull request when main has moved to another build, which would conflict', () => {
    writeBuild(build, sha('b'), 'two');
    run();
    mainMovesTo(sha('c'), 'three');
    writeBuild(build, sha('d'), 'four');
    const r = run([{ number: 9, ref: 'emulator-update/bbbbbbb' }]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.wrote.map((c) => `${c.method} ${c.path}`)).toEqual([
      'POST repos/me/studio/pulls',
      'PATCH repos/me/studio/pulls/9',
      'POST repos/me/studio/actions/workflows/ci.yml/dispatches',
    ]);
    expect(r.wrote[1]!.body).toEqual({ state: 'closed' });
    expect(pinOn('emulator-update/ddddddd')).toBe(sha('d'));
  });

  it('closes the open pull request when main already has the build', () => {
    writeBuild(build, sha('b'), 'two');
    run();
    mainMovesTo(sha('b'), 'two');
    const r = run([{ number: 9, ref: 'emulator-update/bbbbbbb' }]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.wrote).toMatchObject([
      { method: 'PATCH', path: 'repos/me/studio/pulls/9', body: { state: 'closed' } },
    ]);
  });

  it('does not reopen an update the maintainer closed', () => {
    writeBuild(build, sha('b'), 'two');
    const r = run([{ number: 9, ref: 'emulator-update/bbbbbbb', state: 'closed' }]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.wrote).toEqual([]);
    expect(branches()).toEqual(['main']);
  });

  it('ignores a fork’s branch of the same name', () => {
    writeBuild(build, sha('b'), 'two');
    const r = run([
      { number: 5, ref: 'emulator-update/bbbbbbb', repo: 'you/studio' },
      { number: 6, ref: 'emulator-update/bbbbbbb', repo: null },
    ]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.wrote[0]).toMatchObject({ method: 'POST', path: 'repos/me/studio/pulls' });
  });

  it('fails, leaving no branch behind, when it may not open pull requests', () => {
    writeBuild(build, sha('b'), 'two');
    const r = run([], true);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('Allow GitHub Actions to create and approve pull requests');
    expect(branches()).toEqual(['main']);
  });
});
