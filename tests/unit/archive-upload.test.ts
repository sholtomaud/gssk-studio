import { describe, expect, it } from 'vitest';
import { consentBody, creatorsText, parseCreators } from '../../src/archive/plan.ts';
import {
  ARCHIVE_ORIGINS,
  fetchTransport,
  ZENODO,
  ZenodoError,
  type ZenodoMetadata,
} from '../../src/archive/zenodo.ts';
import { ALLOWED_ORIGINS, isAllowedUrl } from '../../src/assistant/egress.ts';

const metadata = { title: 'Reservoir', license: 'cc-by-4.0' } as unknown as ZenodoMetadata;

describe('archive upload: creators (issue #69, step 2)', () => {
  it('reads one "Family, Given" per line, with an ORCID iD anywhere on it', () => {
    expect(
      parseCreators(
        'Maud, Sholto 0000-0002-1825-009X\n\n  Odum,  Howard T. \nPlato\n0000-0001-2345-6789'
      )
    ).toEqual({
      creators: [
        { name: 'Maud, Sholto', orcid: '0000-0002-1825-009X' },
        { name: 'Odum, Howard T.' },
      ],
      authors: [
        { name: 'Maud, Sholto', kind: 'person' },
        { name: 'Odum, Howard T.', kind: 'person' },
      ],
      errors: [
        'Write “Plato” as “Family name, Given names”.',
        'The ORCID iD 0000-0001-2345-6789 has no name with it.',
      ],
    });
  });

  it('starts the field from the people a capsule names, leaving agents out', () => {
    expect(
      creatorsText([
        { name: 'Maud, Sholto', kind: 'person', orcid: '0000-0002-1825-009X' },
        { name: 'Claude', kind: 'agent' },
        { name: 'Odum, H. T.', kind: 'person' },
      ])
    ).toBe('Maud, Sholto 0000-0002-1825-009X\nOdum, H. T.');
    expect(parseCreators(creatorsText([{ name: 'Odum, H. T.', kind: 'person' }])).errors).toEqual(
      []
    );
  });
});

describe('archive upload: what the person agrees to', () => {
  it('lists every call, file and the metadata, never the token, and says nothing is published', () => {
    const files = [{ name: 'reservoir/model.gssk.json', bytes: new Uint8Array(12) }];
    const first = consentBody({ base: ZENODO, metadata, files });
    expect(first).toContain(`POST ${ZENODO}/deposit/depositions (an empty draft)`);
    expect(first).toContain('reservoir/model.gssk.json (12 bytes)');
    expect(first).toContain('"title": "Reservoir"');
    expect(first).toContain('Nothing is published');
    const next = consentBody({ base: ZENODO, metadata, files, previousId: 42 });
    expect(next).toContain(`${ZENODO}/deposit/depositions/42/actions/newversion`);
  });
});

describe('archive upload: the browser transport', () => {
  it('is on the CSP list, and the assistant still may not call it', () => {
    for (const o of ARCHIVE_ORIGINS) expect(ALLOWED_ORIGINS).toContain(o);
    expect(isAllowedUrl(`${ZENODO}/deposit/depositions`)).toBe(false);
  });

  it('sends to Zenodo without cookies and parses JSON or keeps text', async () => {
    const seen: { url: string; init: RequestInit }[] = [];
    const fake = (async (url: string, init: RequestInit) => {
      seen.push({ url, init });
      return new Response(url.endsWith('/text') ? 'plain' : '{"id":7}', { status: 201 });
    }) as unknown as typeof fetch;
    const send = fetchTransport(fake);
    const reply = await send({
      method: 'POST',
      url: `${ZENODO}/deposit/depositions`,
      headers: { Authorization: 'Bearer t' },
      body: '{}',
      purpose: 'creating a draft deposition',
    });
    expect(reply).toEqual({ status: 201, body: { id: 7 } });
    expect(seen[0]!.init).toMatchObject({
      method: 'POST',
      credentials: 'omit',
      headers: { Authorization: 'Bearer t' },
      body: '{}',
    });
    const text = await send({
      method: 'GET',
      url: 'https://sandbox.zenodo.org/api/text',
      headers: {},
      purpose: 'x',
    });
    expect(text.body).toBe('plain');
  });

  it('refuses anywhere but Zenodo, and explains a network failure', async () => {
    const send = fetchTransport((async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch);
    const call = { method: 'GET' as const, headers: {}, purpose: 'reading the draft' };
    await expect(send({ ...call, url: 'https://evil.example/api' })).rejects.toThrow(
      'Refused: https://evil.example is not Zenodo.'
    );
    await expect(send({ ...call, url: 'not a url' })).rejects.toThrow(ZenodoError);
    await expect(send({ ...call, url: `${ZENODO}/x` })).rejects.toThrow(
      'Could not reach Zenodo while reading the draft (Failed to fetch).'
    );
  });
});
