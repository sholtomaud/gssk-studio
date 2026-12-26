/**
 * The assistant's one way out (NFR-PRIV-003, ADR 0016). Every call to a
 * provider goes through `send`:
 *
 * 1. Its origin must be one of ALLOWED_ORIGINS, the same list the build puts
 *    in the Content Security Policy's connect-src (vite.config.ts).
 * 2. The person sees the exact request body and says Send, or not. "Send
 *    without asking" lasts until the page reloads.
 * 3. A key, held only in memory by the caller, goes only to its own provider.
 * 4. Each call is logged: time, provider, origin, SHA-256 of the body, bytes
 *    and status. The log lives in memory for the session.
 */
import { ARCHIVE_ORIGINS } from '../archive/zenodo.ts';
import { DATA_ORIGINS } from '../data/registry.ts';
import { originAllowed } from '../data/origins.ts';
import { authHeaders, type HttpRequest, type ProviderConfig } from './providers.ts';

/** Origins the assistant may call. A meta CSP cannot be widened at runtime, so this list is static. */
export const ASSISTANT_ORIGINS = [
  'http://localhost:*',
  'http://127.0.0.1:*',
  'https://api.anthropic.com',
  'https://api.openai.com',
  'https://generativelanguage.googleapis.com',
  'https://openrouter.ai',
] as const;

/**
 * The build's CSP `connect-src` list (vite.config.ts): the assistant's
 * providers, then every data source's origins (ADR 0040), then Zenodo for
 * archiving (ADR 0051), each once. Being on it lets the browser make a call;
 * each gate still decides which of its own origins it calls, so the assistant
 * never calls a data source or Zenodo.
 */
export const ALLOWED_ORIGINS: readonly string[] = [
  ...new Set<string>([...ASSISTANT_ORIGINS, ...DATA_ORIGINS, ...ARCHIVE_ORIGINS]),
];

/** Whether a URL's origin is one the assistant may call; a `:*` entry allows any port. */
export function isAllowedUrl(url: string): boolean {
  return originAllowed(url, ASSISTANT_ORIGINS);
}

export interface LogEntry {
  at: string;
  provider: string;
  /** What the call was for: a chat turn, or signing in. */
  purpose: string;
  origin: string;
  bodySha256: string;
  bytes: number;
  status: number | 'not sent' | 'failed';
}

/** What the person is asked before a call. */
export interface PendingCall {
  provider: string;
  /** What the call is for, in words. */
  purpose: string;
  url: string;
  /**
   * The body as it will be sent, formatted, except that each image's base64
   * is replaced by a placeholder naming it (FR-VAL-011): the image itself is
   * shown in `images`, which is how a person can check it.
   */
  body: string;
  /** Each image in the body, in order, to show as a thumbnail with its size and hash. */
  images?: { src: string; label: string; sha256: string }[];
}

interface FoundImage {
  mediaType: string;
  data: string;
}

/**
 * Walk a request body, handing each image to `swap` and putting what it
 * returns in its place: Anthropic's base64 image sources, and the data: URLs
 * of OpenAI-compatible image parts.
 */
function walkImages(v: unknown, swap: (img: FoundImage) => unknown): unknown {
  if (typeof v === 'string') {
    const m = /^data:(image\/[\w.+-]+);base64,(.*)$/s.exec(v);
    return m ? swap({ mediaType: m[1]!, data: m[2]! }) : v;
  }
  if (Array.isArray(v)) return v.map((x) => walkImages(x, swap));
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (o.type === 'base64' && typeof o.media_type === 'string' && typeof o.data === 'string')
      return { ...o, data: swap({ mediaType: o.media_type, data: o.data }) };
    return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, walkImages(x, swap)]));
  }
  return v;
}

/** The images in a request body, in order. */
export function imagesIn(body: unknown): FoundImage[] {
  const out: FoundImage[] = [];
  walkImages(body, (i) => (out.push(i), ''));
  return out;
}

const base64Bytes = (data: string) =>
  Math.floor((data.length * 3) / 4) - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0);

function imageLabel(n: number, img: FoundImage): string {
  const bytes = base64Bytes(img.data);
  const size = bytes < 1024 ? `${bytes} bytes` : `${Math.round(bytes / 1024)} KB`;
  return `${n}: ${img.mediaType.replace(/^image\//, '').toUpperCase()}, ${size}`;
}

/** A copy of the body for the person to read: each image's base64 replaced by a placeholder. */
export function redactImages(body: unknown): unknown {
  let n = 0;
  return walkImages(body, (i) => `[image ${imageLabel(++n, i)}, shown above]`);
}

async function sha256Bytes(data: string): Promise<string> {
  const bin = atob(data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export type Consent = 'send' | 'send-always' | 'cancel';

export class EgressRefused extends Error {}

/** What `send` returns when the reply streamed: its events went to `onEvent` instead. */
export const STREAMED = Symbol('streamed');

export interface Gate {
  /**
   * Send a request. A JSON reply is returned parsed. A reply of server-sent
   * events, when `onEvent` is given, is passed on event by event (each
   * `data:` payload) and `STREAMED` returned.
   */
  send(
    cfg: ProviderConfig,
    key: string | undefined,
    req: HttpRequest,
    purpose?: string,
    onEvent?: (data: string) => void
  ): Promise<unknown>;
  readonly log: readonly LogEntry[];
  /**
   * Loop-level consent (issue #60, ADR 0044): the person approved, once, a
   * run of calls to one origin. The returned gate sends those without asking
   * until `end()`, logging each one here; a call to any other origin is
   * refused. The gate it came from still asks for every other call.
   */
  scope?(origin: string, purpose: string): { gate: Gate; end(): void };
}

/** Read a server-sent event stream, handing on each event's data. */
async function readEvents(res: Response, onEvent: (data: string) => void): Promise<void> {
  const reader = res.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder();
  let buffer = '';
  const flush = (block: string) => {
    const data = block
      .split(/\r?\n/)
      .filter((l) => l.startsWith('data:'))
      .map((l) => l.slice(5).replace(/^ /, ''))
      .join('\n');
    if (data && data !== '[DONE]') onEvent(data);
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let at: number;
    while ((at = buffer.search(/\r?\n\r?\n/)) >= 0) {
      flush(buffer.slice(0, at));
      buffer = buffer.slice(at).replace(/^\r?\n\r?\n/, '');
    }
  }
  if (buffer.trim()) flush(buffer);
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createGate(deps: {
  consent: (call: PendingCall) => Promise<Consent>;
  fetch?: typeof fetch;
  now?: () => string;
}): Gate {
  const log: LogEntry[] = [];
  let always = false;
  const doFetch = deps.fetch ?? ((input, init) => fetch(input, init));
  const now = deps.now ?? (() => new Date().toISOString());
  const send = async (
    cfg: ProviderConfig,
    key: string | undefined,
    req: HttpRequest,
    purpose: string,
    onEvent: ((data: string) => void) | undefined,
    approved: boolean
  ): Promise<unknown> => {
    if (!isAllowedUrl(req.url)) {
      throw new EgressRefused(
        `${new URL(req.url).origin} is not an origin the assistant may call. Use a local server, or Anthropic, OpenAI or Gemini.`
      );
    }
    const body = JSON.stringify(req.body);
    const entry: LogEntry = {
      at: now(),
      provider: cfg.kind,
      purpose,
      origin: new URL(req.url).origin,
      bodySha256: await sha256(body),
      bytes: new TextEncoder().encode(body).length,
      status: 'not sent',
    };
    if (!always && !approved) {
      const found = imagesIn(req.body);
      const images = await Promise.all(
        found.map(async (img, i) => ({
          src: `data:${img.mediaType};base64,${img.data}`,
          label: `Image ${imageLabel(i + 1, img)}`,
          sha256: await sha256Bytes(img.data),
        }))
      );
      const answer = await deps.consent({
        provider: cfg.kind,
        purpose,
        url: req.url,
        body: JSON.stringify(found.length ? redactImages(req.body) : req.body, null, 2),
        ...(images.length ? { images } : {}),
      });
      if (answer === 'cancel') {
        log.push(entry);
        throw new EgressRefused('Not sent.');
      }
      if (answer === 'send-always') always = true;
    }
    let res: Response;
    try {
      res = await doFetch(req.url, {
        method: 'POST',
        headers: { ...req.headers, ...(key ? authHeaders(cfg, key) : {}) },
        body,
      });
    } catch (err) {
      log.push({ ...entry, status: 'failed' });
      throw new Error(
        `Could not reach ${entry.origin}${cfg.kind === 'local' ? ': is the local model server running?' : ''} (${err instanceof Error ? err.message : String(err)})`
      );
    }
    log.push({ ...entry, status: res.status });
    if (res.ok && onEvent && res.headers.get('content-type')?.includes('text/event-stream')) {
      await readEvents(res, onEvent);
      return STREAMED;
    }
    const text = await res.text();
    if (!res.ok) throw new Error(`${entry.origin} answered ${res.status}: ${text.slice(0, 300)}`);
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new Error(`${entry.origin} did not answer with JSON.`);
    }
  };
  const gate: Gate = {
    log,
    send: (cfg, key, req, purpose = 'A message to the assistant', onEvent) =>
      send(cfg, key, req, purpose, onEvent, false),
    scope(origin, scopePurpose) {
      let open = true;
      const scoped: Gate = {
        log,
        async send(cfg, key, req, purpose = scopePurpose, onEvent) {
          if (!open) throw new EgressRefused('The approved run has ended: nothing more is sent.');
          if (!isAllowedUrl(req.url) || new URL(req.url).origin !== origin)
            throw new EgressRefused(`The approved run may only call ${origin}.`);
          return send(cfg, key, req, purpose, onEvent, true);
        },
      };
      return { gate: scoped, end: () => (open = false) };
    },
  };
  return gate;
}
