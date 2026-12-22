/**
 * The data sources' one way out (NFR-PRIV-003, ADR 0040), the counterpart of
 * the assistant's gate (`src/assistant/egress.ts`). Every request a source
 * adapter makes goes through `get`:
 *
 * 1. The source must be turned on (Settings → Data sources; all off by default).
 * 2. The URL's origin must be one of that source's own origins, and in the
 *    build's CSP list (`ALLOWED_ORIGINS`).
 * 3. The person sees the request and says Fetch, or not. "Fetch without asking"
 *    lasts, for that source, until the page reloads.
 * 4. A GET with no body and no cookies. Each call is logged with its redacted
 *    URL, bytes received, status and the SHA-256 of the response, which also
 *    goes into the series' provenance (NFR-HON-001).
 */
import { ALLOWED_ORIGINS, type Consent, type PendingCall } from '../assistant/egress.ts';
import { originAllowed } from './origins.ts';
import type { GatedResponse, SourceDescriptor } from './types.ts';

export class DataEgressRefused extends Error {}

export interface DataLogEntry {
  at: string;
  source: string;
  purpose: string;
  origin: string;
  /** Redacted. */
  url: string;
  bytes: number;
  responseSha256: string;
  status: number | 'not sent' | 'failed';
}

export interface DataGate {
  get(source: SourceDescriptor, url: string, purpose: string): Promise<GatedResponse>;
  readonly log: readonly DataLogEntry[];
  /** Ask again before every call from now on (all sources). */
  resetAlways(): void;
}

/** Query parameters that may carry a secret, replaced with … wherever a URL is shown or kept. */
const SECRET = /^(api[_-]?key|apikey|key|token|access[_-]?token|secret|password|sig|signature)$/i;

/** A URL with any key, token or credential removed, for logs and provenance. */
export function redactUrl(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  u.username = '';
  u.password = '';
  for (const k of [...u.searchParams.keys()]) if (SECRET.test(k)) u.searchParams.set(k, '…');
  return u.toString();
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createDataGate(deps: {
  isEnabled: (sourceId: string) => boolean;
  consent: (call: PendingCall) => Promise<Consent>;
  fetch?: typeof fetch;
  now?: () => string;
}): DataGate {
  const log: DataLogEntry[] = [];
  const always = new Set<string>();
  const doFetch = deps.fetch ?? ((input, init) => fetch(input, init));
  const now = deps.now ?? (() => new Date().toISOString());
  return {
    log,
    resetAlways: () => always.clear(),
    async get(source, url, purpose) {
      if (!deps.isEnabled(source.id))
        throw new DataEgressRefused(
          `${source.name} is turned off. Turn it on in Settings → Data sources first.`
        );
      let origin: string;
      try {
        origin = new URL(url).origin;
      } catch {
        throw new DataEgressRefused(`"${url}" is not a URL.`);
      }
      if (!originAllowed(url, source.origins))
        throw new DataEgressRefused(`${origin} is not one of ${source.name}'s origins.`);
      if (!originAllowed(url, ALLOWED_ORIGINS))
        throw new DataEgressRefused(
          `${origin} is not in this build's CSP list, so the browser would block it.`
        );
      const shown = redactUrl(url);
      const entry: DataLogEntry = {
        at: now(),
        source: source.id,
        purpose,
        origin,
        url: shown,
        bytes: 0,
        responseSha256: '',
        status: 'not sent',
      };
      if (!always.has(source.id)) {
        const answer = await deps.consent({
          provider: source.name,
          purpose,
          url: shown,
          body: `GET ${shown}\n\nNothing else is sent: no body, no cookies.`,
        });
        if (answer === 'cancel') {
          log.push(entry);
          throw new DataEgressRefused('Not fetched.');
        }
        if (answer === 'send-always') always.add(source.id);
      }
      let res: Response;
      try {
        res = await doFetch(url, {
          method: 'GET',
          credentials: 'omit',
          headers: { accept: 'application/json' },
        });
      } catch (err) {
        log.push({ ...entry, status: 'failed' });
        throw new Error(
          `Could not reach ${origin} (${err instanceof Error ? err.message : String(err)}). ` +
            'Is the server running, and does it allow this page to call it (CORS)?'
        );
      }
      const text = await res.text();
      const sha = await sha256Hex(text);
      const done: DataLogEntry = {
        ...entry,
        status: res.status,
        bytes: new TextEncoder().encode(text).length,
        responseSha256: sha,
      };
      log.push(done);
      if (!res.ok) throw new Error(`${origin} answered ${res.status}: ${text.slice(0, 300)}`);
      return { text, status: res.status, url: shown, sha256: sha, retrievedAt: entry.at };
    },
  };
}
