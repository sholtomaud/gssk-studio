#!/usr/bin/env node
/**
 * Keep one pull request open with latex-emulator's latest build (ADR 0035):
 *
 *   node scripts/emulator-pr.ts <dir holding a fresh vendor/latex-emulator>
 *
 * Run by .github/workflows/emulator-update.yml in a full clone. It commits the
 * build to the open update's branch, or to a new one cut from main, and does
 * nothing when the build is the one already there. It never force-pushes and
 * never merges: each update is reviewed like any other change.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { PIN_FILE } from './emulator-files.ts';

const VENDOR = 'vendor/latex-emulator';
const PREFIX = 'emulator-update/';
const EMULATOR = 'https://github.com/sholtomaud/latex-emulator';
/** ci.yml runs on a branch when asked; GitHub holds a bot's pull_request runs for approval. */
const CI = 'ci.yml';

interface Pin {
  commit: string;
  sha256: Record<string, string>;
}
interface Pull {
  number: number;
  head: { ref: string; repo: { full_name: string } | null };
}

const repo = process.env.GITHUB_REPOSITORY;
const build = process.argv[2];
if (!repo || !build) throw new Error('usage: GITHUB_REPOSITORY=… emulator-pr.ts <build dir>');

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const pinAt = (ref: string) => JSON.parse(git('show', `${ref}:${VENDOR}/${PIN_FILE}`)) as Pin;
const sameBuild = (a: Pin, b: Pin) => isDeepStrictEqual(a.sha256, b.sha256);

function api(method: string, path: string, body?: object): unknown {
  const args = ['api', '-X', method, `repos/${repo}/${path}`, ...(body ? ['--input', '-'] : [])];
  const out = execFileSync('gh', method === 'GET' ? ['api', `repos/${repo}/${path}`] : args, {
    encoding: 'utf8',
    ...(body ? { input: JSON.stringify(body) } : {}),
  });
  return out ? JSON.parse(out) : null;
}
/** Update pull requests from this repository; a fork can name its branch anything. */
const updates = (query: string) =>
  (api('GET', `pulls?per_page=100&${query}`) as Pull[]).filter(
    (p) => p.head.repo?.full_name === repo && p.head.ref.startsWith(PREFIX)
  );

const next = JSON.parse(readFileSync(join(build, PIN_FILE), 'utf8')) as Pin;
if (!/^[0-9a-f]{40}$/.test(next.commit)) throw new Error('The build’s pin names no commit');
const short = next.commit.slice(0, 7);
git('fetch', '--quiet', 'origin');
const main = pinAt('origin/main');

function describePr(replaces: number | null): { title: string; body: string } {
  return {
    title: `feat(write): update latex-emulator to ${short}`,
    body: `## What changes

Updates Write's pinned latex-emulator ([what changed there](${EMULATOR}/compare/${main.commit}...${next.commit})). Everything in this pull request is build output under \`${VENDOR}/\`, written by \`npm run emulator:update\` (ADR 0035).
${replaces ? `\nReplaces #${replaces}, which was cut before \`main\` moved to another build.\n` : ''}
While it is open, later latex-emulator builds are added to it. Closing it skips this build; the next one opens a new pull request.

## Checks

CI was started on the branch, and its results are on the latest commit. GitHub also holds the pull request's own runs, \`proof-gate\` among them, until someone with write access approves them below.

_Opened by the Emulator update workflow._
`,
  };
}

/** Commit the build on top of \`from\` and push it to \`branch\`. */
function push(from: string, branch: string): void {
  git('checkout', '--quiet', '--detach', from);
  rmSync(VENDOR, { recursive: true, force: true });
  cpSync(build!, VENDOR, { recursive: true });
  git('add', '--all', '--', VENDOR);
  git('commit', '--quiet', '-m', `feat(write): update latex-emulator to ${short} (ADR 0035)`);
  git('push', '--quiet', 'origin', `HEAD:refs/heads/${branch}`);
}

function update(): string {
  const open = updates('state=open')[0];
  if (sameBuild(next, main)) {
    if (!open) return 'main already has this build.';
    api('PATCH', `pulls/${open.number}`, { state: 'closed' });
    return `main already has this build: closed #${open.number}.`;
  }
  if (open) {
    const head = `origin/${open.head.ref}`;
    const cutFrom = pinAt(git('merge-base', 'origin/main', head));
    if (sameBuild(cutFrom, main)) {
      if (sameBuild(next, pinAt(head))) return `#${open.number} already has this build.`;
      push(head, open.head.ref);
      api('PATCH', `pulls/${open.number}`, describePr(null));
      api('POST', `actions/workflows/${CI}/dispatches`, { ref: open.head.ref });
      return `Updated #${open.number} to ${short}.`;
    }
    // Main's build has changed since the branch was cut, so the two conflict: start again below.
  }
  const branch = `${PREFIX}${short}`;
  const owner = repo!.split('/')[0];
  const past = updates(`state=all&head=${owner}:${branch}`).find((p) => p.head.ref === branch);
  if (past) return `#${past.number} was already opened for ${short}.`;
  push('origin/main', branch);
  let pr: { number: number };
  try {
    pr = api('POST', 'pulls', {
      ...describePr(open?.number ?? null),
      head: branch,
      base: 'main',
    }) as { number: number };
  } catch (err) {
    git('push', '--quiet', 'origin', '--delete', branch);
    console.error(
      `Could not open the pull request. In https://github.com/${repo}/settings/actions, turn on ` +
        '"Allow GitHub Actions to create and approve pull requests".'
    );
    throw err;
  }
  if (open) api('PATCH', `pulls/${open.number}`, { state: 'closed' });
  api('POST', `actions/workflows/${CI}/dispatches`, { ref: branch });
  return `Opened #${pr.number} for ${short}.`;
}

console.log(update());
