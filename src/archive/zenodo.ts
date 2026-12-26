/**
 * Zenodo deposits (issue #69, ADR 0051), through Zenodo's REST API
 * (developers.zenodo.org): create a deposition, or a new version of one
 * already archived (same concept DOI), upload the bundle to its bucket, fill
 * its metadata, and stop there. The deposit is left as a **draft** for the
 * person to review and publish on zenodo.org: this module never calls the
 * publish action, and refuses any URL that would.
 *
 * The transport is injected, so the person's consent and the egress log
 * (ADR 0016's gate) wrap every call, and tests replay recorded responses.
 */
import type { ModelCard } from '../card/card.ts';
import { escapeHtml } from '../card/render.ts';

export const ZENODO = 'https://zenodo.org/api';
export const ZENODO_SANDBOX = 'https://sandbox.zenodo.org/api';

/** The origins archiving may call: in the build's CSP connect-src (ADR 0051, step 2). */
export const ARCHIVE_ORIGINS = ['https://zenodo.org', 'https://sandbox.zenodo.org'] as const;

export interface HttpCall {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  headers: Record<string, string>;
  body?: string | Uint8Array;
  /** What the call is for, in words, for the consent prompt and the log. */
  purpose: string;
}

export interface HttpReply {
  status: number;
  body: unknown;
}

export type Transport = (call: HttpCall) => Promise<HttpReply>;

export class ZenodoError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ZenodoError';
    this.status = status;
  }
}

export interface ZenodoCreator {
  /** "Family name, Given names", as Zenodo asks. */
  name: string;
  orcid?: string;
  affiliation?: string;
}

export interface ZenodoMetadata {
  upload_type: 'software';
  title: string;
  creators: ZenodoCreator[];
  description: string;
  access_right: 'open';
  license: string;
  keywords: string[];
  version?: string;
  notes: string;
  related_identifiers: { identifier: string; relation: string; resource_type?: string }[];
  prereserve_doi: true;
}

export interface MetadataOptions {
  creators: ZenodoCreator[];
  keywords?: string[];
  version?: string;
  studio: { repo: string; version?: string };
}

/**
 * Deposit metadata from the model card. A model and its code are deposited as
 * `software` (it runs on the kernel); the standards each criterion cites go in
 * the notes, and the agents who helped are named in the description.
 */
export function zenodoMetadata(card: ModelCard, o: MetadataOptions): ZenodoMetadata {
  const p = (s: string) => `<p>${escapeHtml(s)}</p>`;
  const agents = card.authors.filter((a) => a.kind === 'agent').map((a) => a.name);
  const criteria = card.criteria.map(
    (c) => `${c.statement} (${c.result}${c.citation ? `; ${c.citation}` : ''})`
  );
  return {
    upload_type: 'software',
    title: card.title,
    creators: o.creators,
    description: [
      p(card.purpose?.text ?? card.title),
      p(
        `A GSSK Studio model capsule: the model, its model card, its Energese code and its runs. Model hash ${card.modelHash}; GSSK kernel ${card.kernel.version} (SHA-256 ${card.kernel.sha256}).`
      ),
      ...(agents.length ? [p(`Prepared with the help of AI agents: ${agents.join(', ')}.`)] : []),
    ].join('\n'),
    access_right: 'open',
    license: (card.licence ?? '').toLowerCase(),
    keywords: [...new Set(['GSSK', 'Energy Systems Language', ...(o.keywords ?? [])])],
    ...(o.version ? { version: o.version } : {}),
    notes: criteria.length
      ? `Acceptance criteria, all passed: ${criteria.join('; ')}.`
      : 'No acceptance criteria recorded.',
    related_identifiers: [
      { identifier: o.studio.repo, relation: 'isCompiledBy', resource_type: 'software' },
    ],
    prereserve_doi: true,
  };
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

interface Deposition {
  id: number;
  conceptrecid?: string;
  links: { bucket?: string; html?: string; latest_draft?: string; self?: string };
  files?: { id: string; filename: string }[];
  metadata?: { prereserve_doi?: { doi?: string } };
}

function deposition(v: unknown, what: string): Deposition {
  if (!isObj(v) || typeof v.id !== 'number' || !isObj(v.links)) {
    throw new ZenodoError(`Zenodo's reply to ${what} was not a deposition.`, 0);
  }
  return v as unknown as Deposition;
}

export interface DraftRequest {
  base: typeof ZENODO | typeof ZENODO_SANDBOX;
  token: string;
  metadata: ZenodoMetadata;
  files: readonly { name: string; bytes: Uint8Array }[];
  /** The latest archived version's deposition id: the draft becomes its new version. */
  previousId?: number;
}

export interface Draft {
  id: number;
  /** The page on zenodo.org where the person reviews and publishes it. */
  html: string;
  conceptrecid?: string;
  /** The DOI Zenodo reserved for it, issued when the person publishes. */
  doi?: string;
}

/** Create a draft deposition and fill it. Never publishes. */
export async function createDraft(send: Transport, r: DraftRequest): Promise<Draft> {
  const auth = { Authorization: `Bearer ${r.token}` };
  const call = async (c: Omit<HttpCall, 'headers'> & { headers?: Record<string, string> }) => {
    if (/\/actions\/publish\b/.test(c.url) || !c.url.startsWith(`${r.base}/`)) {
      throw new ZenodoError(`Refused: ${c.url} is not a call this app makes.`, 0);
    }
    const reply = await send({ ...c, headers: { ...auth, ...c.headers } });
    if (reply.status < 200 || reply.status >= 300) {
      const msg =
        isObj(reply.body) && typeof reply.body.message === 'string' ? reply.body.message : '';
      throw new ZenodoError(
        `Zenodo refused ${c.purpose} (HTTP ${reply.status})${msg ? `: ${msg}` : ''}.`,
        reply.status
      );
    }
    return reply.body;
  };
  const json = { 'Content-Type': 'application/json' };
  const deps = `${r.base}/deposit/depositions`;

  let draft: Deposition;
  if (r.previousId !== undefined) {
    const prev = deposition(
      await call({
        method: 'POST',
        url: `${deps}/${r.previousId}/actions/newversion`,
        purpose: 'starting a new version',
      }),
      'a new version'
    );
    const latest = prev.links.latest_draft;
    if (!latest) throw new ZenodoError('Zenodo did not return the new version’s draft.', 0);
    draft = deposition(
      await call({ method: 'GET', url: latest, purpose: 'reading the new version’s draft' }),
      'the draft'
    );
    // A new version starts with the previous files; the bundle replaces them.
    for (const f of draft.files ?? []) {
      await call({
        method: 'DELETE',
        url: `${deps}/${draft.id}/files/${f.id}`,
        purpose: `removing the previous ${f.filename}`,
      });
    }
  } else {
    draft = deposition(
      await call({
        method: 'POST',
        url: deps,
        headers: json,
        body: '{}',
        purpose: 'creating a draft deposition',
      }),
      'creating a draft'
    );
  }
  const bucket = draft.links.bucket;
  if (!bucket) throw new ZenodoError('Zenodo did not return an upload bucket for the draft.', 0);
  for (const f of r.files) {
    await call({
      method: 'PUT',
      url: `${bucket}/${encodeURIComponent(f.name)}`,
      headers: { 'Content-Type': 'application/octet-stream' },
      body: f.bytes,
      purpose: `uploading ${f.name}`,
    });
  }
  const done = deposition(
    await call({
      method: 'PUT',
      url: `${deps}/${draft.id}`,
      headers: json,
      body: JSON.stringify({ metadata: r.metadata }),
      purpose: 'filling in the metadata',
    }),
    'the metadata'
  );
  return {
    id: done.id,
    html: done.links.html ?? draft.links.html ?? '',
    ...(done.conceptrecid ? { conceptrecid: done.conceptrecid } : {}),
    ...(done.metadata?.prereserve_doi?.doi ? { doi: done.metadata.prereserve_doi.doi } : {}),
  };
}

/**
 * The browser transport: `fetch`, only to Zenodo's origins, with no cookies.
 * A JSON reply is parsed; any other reply is returned as text.
 */
export function fetchTransport(doFetch: typeof fetch): Transport {
  return async (c) => {
    let origin: string;
    try {
      origin = new URL(c.url).origin;
    } catch {
      throw new ZenodoError(`Refused: ${c.url} is not a URL.`, 0);
    }
    if (!(ARCHIVE_ORIGINS as readonly string[]).includes(origin)) {
      throw new ZenodoError(`Refused: ${origin} is not Zenodo.`, 0);
    }
    let res: Response;
    try {
      res = await doFetch(c.url, {
        method: c.method,
        headers: c.headers,
        credentials: 'omit',
        ...(c.body !== undefined ? { body: c.body as BodyInit } : {}),
      });
    } catch (err) {
      throw new ZenodoError(
        `Could not reach Zenodo while ${c.purpose} (${err instanceof Error ? err.message : String(err)}).`,
        0
      );
    }
    const text = await res.text();
    let body: unknown = text;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      // Not JSON: keep the text.
    }
    return { status: res.status, body };
  };
}
