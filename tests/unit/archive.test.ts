import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { archiveEligibility } from '../../src/archive/eligibility.ts';
import { publicationList } from '../../src/archive/privacy.ts';
import {
  createDraft,
  zenodoMetadata,
  ZENODO_SANDBOX,
  ZenodoError,
  type HttpCall,
  type HttpReply,
} from '../../src/archive/zenodo.ts';
import { modelCard, type ModelCard } from '../../src/card/card.ts';
import { EXAMPLES } from '../../src/model/examples/index.ts';
import { kernelHash } from '../../src/model/kernel-json.ts';
import { cloneModel } from '../../src/model/types.ts';
import { validate, type Issue } from '../../src/model/validate.ts';

const fixture = (name: string) =>
  JSON.parse(
    readFileSync(new URL(`../fixtures/zenodo/${name}.json`, import.meta.url), 'utf8')
  ) as unknown;
const reservoir = () => cloneModel(EXAMPLES.find((e) => e.id === 'reservoir')!.model);
const kernel = { version: '5.3.0', sha256: 'a'.repeat(64) };

/** A card that meets every rule: a cited, passing criterion, a person, a licence, a run. */
async function eligibleCard(): Promise<ModelCard> {
  const m = reservoir();
  const card = await modelCard(m, {
    kernel,
    generated: '2026-12-21T00:00:00Z',
    licence: 'CC-BY-4.0',
    authors: [
      { name: 'Person, A.', kind: 'person' },
      { name: 'Claude', kind: 'agent' },
    ],
  });
  return {
    ...card,
    criteria: [
      {
        id: 'nse',
        statement: 'NSE of the reservoir gauge at least 0.5',
        setBy: 'Person, A.',
        citation: 'Moriasi et al. 2007, doi:10.13031/2013.23153',
        result: 'pass',
      },
    ],
    runs: [
      {
        manifest: {
          kernelVersion: '5.3.0',
          kernelSha256: kernel.sha256,
          modelHash: await kernelHash(m),
          method: 'rk4',
          t_start: 0,
          t_end: 100,
          dt: 0.1,
          steps: 1000,
          samples: 1001,
          seed: '1',
          assumedInputs: 0,
          rk4FallbackSteps: 0,
          stepsTaken: 1000,
        },
        solverConfident: true,
        fit: [],
      },
    ],
  };
}

describe('archive eligibility (issue #69)', () => {
  it('refuses a model with no acceptance criteria, and says why', async () => {
    const card = await modelCard(reservoir(), { kernel, generated: '2026-12-21T00:00:00Z' });
    const e = archiveEligibility(card, validate(reservoir()));
    expect(e.eligible).toBe(false);
    expect(e.reasons).toEqual([
      'The model has no acceptance criteria (issue #58): set at least one, citing a published standard.',
      'The model card has no licence.',
      'The model card names no person as an author.',
      'There is no run of the model as it is now: run it first.',
    ]);
  });

  it('accepts a model whose cited criteria all pass, with a complete card', async () => {
    const e = archiveEligibility(await eligibleCard(), []);
    expect(e).toEqual({
      eligible: true,
      reasons: [],
      standards: [
        {
          criterion: 'NSE of the reservoir gauge at least 0.5',
          citation: 'Moriasi et al. 2007, doi:10.13031/2013.23153',
        },
      ],
    });
  });

  it('refuses an uncited, failing or unchecked criterion, and any check error', async () => {
    const card = await eligibleCard();
    const crit = card.criteria[0]!;
    const bad: ModelCard = {
      ...card,
      purpose: null,
      criteria: [
        { ...crit, id: 'a', statement: 'A', citation: '' },
        { ...crit, id: 'b', statement: 'B', result: 'fail' },
        { ...crit, id: 'c', statement: 'C', result: 'not run' },
      ],
    };
    const unit: Issue = {
      severity: 'error',
      code: 'unit/mismatch',
      message: 'kL into kg',
      blocks: 'fit',
    };
    expect(archiveEligibility(bad, [unit]).reasons).toEqual([
      'Criterion “A” cites no published standard.',
      'Criterion “B” fails.',
      'Criterion “C” has not been checked against a run.',
      'The model has 1 error(s) in its checks, such as: kL into kg',
      'The model card has no purpose: write the model’s description.',
    ]);
  });
});

describe('what an upload would publish', () => {
  it('lists every file, and each observed series and data source inside the model', () => {
    const m = reservoir();
    m._provenance = {
      'node:rain:value': { by: 'data', at: '', source: 'Synthetic gauge', series: 'inflow' },
      'edge:supply:params.k': { by: 'assistant', at: '', why: 'typical draw' },
      'edge:release:params.k': { by: 'user', at: '' },
    };
    m._energese = { source: '//', modelHash: 'x' };
    const list = publicationList(m, [
      { name: 'reservoir/model.gssk.json', bytes: 2000 },
      { name: 'reservoir/data/gauge.csv', bytes: 120 },
    ]);
    expect(list).toEqual([
      { file: 'reservoir/model.gssk.json', what: '2000 bytes', data: false },
      { file: 'reservoir/data/gauge.csv', what: '120 bytes', data: true },
      {
        file: 'reservoir/model.gssk.json',
        what: 'Observed series “Reservoir gauge (synthetic)”: 13 values',
        data: true,
      },
      {
        file: 'reservoir/model.gssk.json',
        what: 'Input node:rain:value read from Synthetic gauge, inflow',
        data: true,
      },
      {
        file: 'reservoir/model.gssk.json',
        what: 'The assistant’s reason for edge:supply:params.k: “typical draw”',
        data: false,
      },
      {
        file: 'reservoir/model.gssk.json',
        what: 'The hand-written Energese script kept as provenance',
        data: false,
      },
    ]);
    expect(publicationList(m, [{ name: 'card.md', bytes: 1 }])).toHaveLength(1);
  });
});

describe('Zenodo draft deposit, against recorded sandbox replies', () => {
  const files = [
    { name: 'model.gssk.json', bytes: new TextEncoder().encode('{}') },
    { name: 'model-card.md', bytes: new TextEncoder().encode('# card') },
  ];

  function replay(replies: [RegExp, HttpReply][]) {
    const calls: HttpCall[] = [];
    const send = async (c: HttpCall) => {
      calls.push(c);
      const hit = replies.find(([re]) => re.test(`${c.method} ${c.url}`));
      if (!hit) throw new Error(`unexpected ${c.method} ${c.url}`);
      return hit[1];
    };
    return { calls, send };
  }

  it('fills metadata from the card: title, creators, licence, criteria and their standards', async () => {
    const md = zenodoMetadata(await eligibleCard(), {
      creators: [{ name: 'Person, A.', orcid: '0000-0002-1825-0097' }],
      keywords: ['hydrology'],
      version: '1.0.0',
      studio: { repo: 'https://github.com/sholtomaud/gssk-studio', version: '0.1.0' },
    });
    expect(md).toMatchObject({
      upload_type: 'software',
      title: 'Reservoir',
      creators: [{ name: 'Person, A.', orcid: '0000-0002-1825-0097' }],
      access_right: 'open',
      license: 'cc-by-4.0',
      keywords: ['GSSK', 'Energy Systems Language', 'hydrology'],
      version: '1.0.0',
      prereserve_doi: true,
    });
    expect(md.notes).toBe(
      'Acceptance criteria, all passed: NSE of the reservoir gauge at least 0.5 (pass; Moriasi et al. 2007, doi:10.13031/2013.23153).'
    );
    expect(md.description).toContain('Prepared with the help of AI agents: Claude.');
    expect(md.related_identifiers).toEqual([
      {
        identifier: 'https://github.com/sholtomaud/gssk-studio',
        relation: 'isCompiledBy',
        resource_type: 'software',
      },
    ]);
  });

  it('creates a draft, uploads each file to its bucket, fills the metadata, and never publishes', async () => {
    const { calls, send } = replay([
      [/^POST .*\/deposit\/depositions$/, { status: 201, body: fixture('create') }],
      [/^PUT .*\/api\/files\//, { status: 201, body: fixture('upload') }],
      [/^PUT .*\/deposit\/depositions\/542201$/, { status: 200, body: fixture('metadata') }],
    ]);
    const md = zenodoMetadata(await eligibleCard(), {
      creators: [{ name: 'Person, A.' }],
      studio: { repo: 'https://github.com/sholtomaud/gssk-studio', version: '0.1.0' },
    });
    const draft = await createDraft(send, {
      base: ZENODO_SANDBOX,
      token: 'secret',
      metadata: md,
      files,
    });
    expect(draft).toEqual({
      id: 542201,
      html: 'https://sandbox.zenodo.org/deposit/542201',
      conceptrecid: '542200',
      doi: '10.5072/zenodo.542201',
    });
    expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      'POST https://sandbox.zenodo.org/api/deposit/depositions',
      'PUT https://sandbox.zenodo.org/api/files/568377dd-daf8-4235-85e1-a56011ad454b/model.gssk.json',
      'PUT https://sandbox.zenodo.org/api/files/568377dd-daf8-4235-85e1-a56011ad454b/model-card.md',
      'PUT https://sandbox.zenodo.org/api/deposit/depositions/542201',
    ]);
    expect(calls.every((c) => c.headers.Authorization === 'Bearer secret')).toBe(true);
    expect(calls.some((c) => c.url.includes('publish'))).toBe(false);
    expect(JSON.parse(calls[3]!.body as string)).toEqual({ metadata: md });
  });

  it('a new version of an archived model goes under the same concept, replacing its files', async () => {
    const { calls, send } = replay([
      [/^POST .*\/542201\/actions\/newversion$/, { status: 201, body: fixture('newversion') }],
      [/^GET .*\/deposit\/depositions\/542310$/, { status: 200, body: fixture('draft') }],
      [/^DELETE .*\/542310\/files\//, { status: 204, body: null }],
      [/^PUT .*\/api\/files\//, { status: 201, body: fixture('upload') }],
      [/^PUT .*\/deposit\/depositions\/542310$/, { status: 200, body: fixture('draft') }],
    ]);
    const md = zenodoMetadata(await eligibleCard(), {
      creators: [{ name: 'Person, A.' }],
      studio: { repo: 'https://github.com/sholtomaud/gssk-studio', version: '0.1.0' },
    });
    const draft = await createDraft(send, {
      base: ZENODO_SANDBOX,
      token: 't',
      metadata: md,
      files,
      previousId: 542201,
    });
    expect(draft).toMatchObject({
      id: 542310,
      conceptrecid: '542200',
      doi: '10.5072/zenodo.542310',
    });
    expect(calls.map((c) => c.method)).toEqual(['POST', 'GET', 'DELETE', 'PUT', 'PUT', 'PUT']);
  });

  it('reports a refusal with Zenodo’s message', async () => {
    const { send } = replay([
      [
        /^POST /,
        {
          status: 401,
          body: { status: 401, message: 'The server could not verify that you are authorized' },
        },
      ],
    ]);
    const md = zenodoMetadata(await eligibleCard(), {
      creators: [{ name: 'Person, A.' }],
      studio: { repo: 'https://github.com/sholtomaud/gssk-studio', version: '0.1.0' },
    });
    const p = createDraft(send, { base: ZENODO_SANDBOX, token: 'bad', metadata: md, files });
    await expect(p).rejects.toThrow(ZenodoError);
    await expect(p).rejects.toThrow(/HTTP 401.*could not verify/);
  });

  it('refuses a bucket outside Zenodo, so a reply cannot redirect the upload', async () => {
    const evil = structuredClone(fixture('create')) as { links: { bucket: string } };
    evil.links.bucket = 'https://attacker.example/upload';
    const { calls, send } = replay([[/^POST /, { status: 201, body: evil }]]);
    const md = zenodoMetadata(await eligibleCard(), {
      creators: [{ name: 'Person, A.' }],
      studio: { repo: 'https://github.com/sholtomaud/gssk-studio', version: '0.1.0' },
    });
    await expect(
      createDraft(send, { base: ZENODO_SANDBOX, token: 't', metadata: md, files })
    ).rejects.toThrow(/not a call this app makes/);
    expect(calls).toHaveLength(1);
  });

  it('refuses a reply that is not a deposition', async () => {
    const { send } = replay([[/^POST /, { status: 201, body: { hello: 1 } }]]);
    const md = zenodoMetadata(await eligibleCard(), {
      creators: [{ name: 'Person, A.' }],
      studio: { repo: 'https://github.com/sholtomaud/gssk-studio', version: '0.1.0' },
    });
    await expect(
      createDraft(send, { base: ZENODO_SANDBOX, token: 't', metadata: md, files })
    ).rejects.toThrow(/not a deposition/);
  });
});
