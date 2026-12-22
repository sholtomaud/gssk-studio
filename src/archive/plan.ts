/**
 * The archive dialog's pure parts (issue #69, ADR 0051, step 2): the creators
 * the person types, and the consent text that shows everything an upload
 * sends before it is sent. The token is never shown or kept.
 */
import type { CardAuthor } from '../card/card.ts';
import type { DraftRequest, ZenodoCreator } from './zenodo.ts';

const ORCID = /\b\d{4}-\d{4}-\d{4}-\d{3}[\dX]\b/;

export interface ParsedCreators {
  creators: ZenodoCreator[];
  /** The same people as card authors, for the archiving rules. */
  authors: CardAuthor[];
  /** One plain sentence per line that can't be read. */
  errors: string[];
}

/**
 * One creator per line, as Zenodo asks: "Family name, Given names", then an
 * ORCID iD anywhere on the line if they have one.
 */
export function parseCreators(text: string): ParsedCreators {
  const out: ParsedCreators = { creators: [], authors: [], errors: [] };
  for (const raw of text.split('\n')) {
    const orcid = raw.match(ORCID)?.[0];
    const name = raw.replace(ORCID, '').replace(/[|;]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!name) {
      if (orcid) out.errors.push(`The ORCID iD ${orcid} has no name with it.`);
      continue;
    }
    const [family, given] = name.split(',').map((x) => x.trim());
    if (!family || !given) {
      out.errors.push(`Write “${name}” as “Family name, Given names”.`);
      continue;
    }
    const full = `${family}, ${given}`;
    out.creators.push({ name: full, ...(orcid ? { orcid } : {}) });
    out.authors.push({ name: full, kind: 'person' });
  }
  return out;
}

/** The creators field's starting text, from the people a capsule names. */
export function creatorsText(
  authors: readonly { name: string; kind: string; orcid?: string }[]
): string {
  return authors
    .filter((a) => a.kind === 'person')
    .map((a) => (a.orcid ? `${a.name} ${a.orcid}` : a.name))
    .join('\n');
}

/** Everything a draft upload sends, in order, for the consent dialog. The token is left out. */
export function consentBody(r: Omit<DraftRequest, 'token'>): string {
  const lines = [
    r.previousId !== undefined
      ? `1. POST ${r.base}/deposit/depositions/${r.previousId}/actions/newversion (a new version of deposition ${r.previousId}; its previous files are removed from the new draft)`
      : `1. POST ${r.base}/deposit/depositions (an empty draft)`,
    `2. PUT each file into the draft's bucket:`,
    ...r.files.map((f) => `   ${f.name} (${f.bytes.length} bytes)`),
    `3. PUT the draft's metadata:`,
    JSON.stringify({ metadata: r.metadata }, null, 2),
    '',
    'Your token goes in an Authorization header and nowhere else. Nothing is published: the draft waits on zenodo.org for you to review and publish it.',
  ];
  return lines.join('\n');
}
