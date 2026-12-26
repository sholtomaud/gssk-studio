/**
 * Photo cases for validating against published figures (FR-VAL-010, ADR 0054):
 * a published model (a figure in an Odum book or article) and the photos of
 * it, each tagged as its energy diagram, its program listing or coefficients,
 * or its plot of results. DOM-free: sizing, which files are photos, grouping
 * a folder into cases, and reading a stored case.
 */
import { normaliseDigitisation, normalisePt, type Digitisation } from './digitise.ts';
import type { Quad } from './straighten.ts';

export const ROLES = ['diagram', 'listing', 'plot', 'other'] as const;
export type PhotoRole = (typeof ROLES)[number];

export const ROLE_LABELS: Record<PhotoRole, string> = {
  diagram: 'Energy diagram',
  listing: 'Program or coefficients',
  plot: 'Plot of results',
  other: 'Other',
};

export interface Photo {
  id: string;
  /** The file's name as picked or dropped. */
  name: string;
  role: PhotoRole;
  /** The stored image's type, after shrinking (JPEG). */
  type: string;
  width: number;
  height: number;
  bytes: number;
  /** SHA-256 of the stored image, hex: what the consent dialog and call log show. */
  sha256: string;
  addedAt: string;
  /** Once straightened: the photo as taken, and the corners used (FR-VAL-012). */
  original?: OriginalPhoto;
  /** Points read off its plot (FR-VAL-013), as places on the stored image. */
  digitisation?: Digitisation;
}

/** The photo as taken, its image kept under `originalId` beside the straightened one. */
export interface OriginalPhoto extends Pick<
  Photo,
  'type' | 'width' | 'height' | 'bytes' | 'sha256'
> {
  corners: Quad;
}

/** Where the image as taken is kept, once a photo is straightened. */
export const originalId = (photoId: string) => `${photoId}:original`;

export interface PhotoCase {
  id: string;
  title: string;
  /** The book or article, as the person cites it. */
  source: string;
  /** Figure numbers, such as "Fig. 2.6". */
  figure: string;
  page: string;
  createdAt: string;
  photos: Photo[];
  /** The model the assistant built from it, once it has. */
  modelId?: string;
}

/**
 * The long edge a stored photo is shrunk to: about what vision models read at
 * full detail (Anthropic scales larger images down to about 1,568 px), and
 * enough to read a printed program listing.
 */
export const MAX_EDGE = 1600;

/** JPEG quality for stored photos. */
export const JPEG_QUALITY = 0.85;

/** The size to draw an image at so its long edge is at most `max`, never enlarged. */
export function fitWithin(
  width: number,
  height: number,
  max = MAX_EDGE
): { width: number; height: number } {
  const s = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * s)),
    height: Math.max(1, Math.round(height * s)),
  };
}

const DECODABLE = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

/** Whether a picked or dropped file is a photo the app can read, or why not. */
export function acceptImage(file: {
  name: string;
  type: string;
}): { ok: true } | { ok: false; why: string } {
  if (DECODABLE.has(file.type.toLowerCase())) return { ok: true };
  if (/\.hei[cf]$/i.test(file.name) || /heic|heif/i.test(file.type))
    return {
      ok: false,
      why: `${file.name} is a HEIC photo, which this browser cannot read. On an iPhone, pick it through Take photo or Add images (iOS converts it), or set Camera → Formats to Most Compatible.`,
    };
  return { ok: false, why: `${file.name} is not a JPEG, PNG, WebP or GIF image.` };
}

const stem = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, '');
/** Underscores are word characters to a regex; treat them as the separators they are. */
const words = (s: string) => s.replace(/_/g, ' ');

const LISTING = /\b(program|listing|code|coefficients?|table|basic|extend)\b/i;
const PLOT = /\b(plot|graph|chart|results?|output|simulation|curves?)\b/i;
const DIAGRAM = /\b(diagram|circuit|energese|energy)\b/i;

/** What a photo probably shows, from its file name. */
export function guessRole(name: string): PhotoRole {
  const n = words(stem(name));
  if (LISTING.test(n)) return 'listing';
  if (PLOT.test(n)) return 'plot';
  if (DIAGRAM.test(n)) return 'diagram';
  return 'other';
}

const ROLE_TAIL =
  /[\s.\-–—]*(?:energy circuit|energy diagram|diagram|circuit|basic listing|basic program|program listing|program|listing|code|coefficients table|coefficients|table|simulation results|simulation|results|plot|graph|chart|output|curves)$/i;

/** A case's title from a file name: the name without its extension or trailing role words. */
export function caseTitle(name: string): string {
  const s = stem(name).trim();
  const t = words(s)
    .replace(ROLE_TAIL, '')
    .replace(/[\s.\-–—]+$/, '')
    .trim();
  return t ? s.slice(0, t.length) : s;
}

const groupKey = (title: string) => title.toLowerCase().replace(/[\s_.\-–—]+/g, '');

/**
 * Group a folder of photos into cases (FR-VAL-010): files whose names share a
 * figure name and differ only in a role word ("fig2-6-diagram.jpg",
 * "fig2-6-plot.jpg") become one case; a file with no role word is a case of
 * its own. Returns indexes into `names`, in the order first seen.
 */
export function groupFiles(names: readonly string[]): { title: string; files: number[] }[] {
  const out: { title: string; files: number[] }[] = [];
  const byKey = new Map<string, { title: string; files: number[] }>();
  names.forEach((name, i) => {
    const title = caseTitle(name);
    if (guessRole(name) === 'other') {
      out.push({ title, files: [i] });
      return;
    }
    const key = groupKey(title);
    const g = byKey.get(key);
    if (g) g.files.push(i);
    else {
      const fresh = { title, files: [i] };
      byKey.set(key, fresh);
      out.push(fresh);
    }
  });
  return out;
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

function normaliseOriginal(raw: unknown): OriginalPhoto | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const corners = (Array.isArray(o.corners) ? o.corners : []).map(normalisePt);
  if (!str(o.type) || corners.length !== 4 || corners.includes(null)) return null;
  return {
    type: str(o.type),
    width: num(o.width),
    height: num(o.height),
    bytes: num(o.bytes),
    sha256: str(o.sha256),
    corners: corners as Quad,
  };
}

function normalisePhoto(raw: unknown): Photo | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (!str(p.id) || !str(p.type)) return null;
  const role = ROLES.includes(p.role as PhotoRole) ? (p.role as PhotoRole) : 'other';
  const original = normaliseOriginal(p.original);
  const digitisation = normaliseDigitisation(p.digitisation);
  return {
    id: str(p.id),
    name: str(p.name),
    role,
    type: str(p.type),
    width: num(p.width),
    height: num(p.height),
    bytes: num(p.bytes),
    sha256: str(p.sha256),
    addedAt: str(p.addedAt),
    ...(original ? { original } : {}),
    ...(digitisation ? { digitisation } : {}),
  };
}

/** Read a stored case, dropping photos it cannot read. Throws on a case with no id or title. */
export function normaliseCase(raw: unknown): PhotoCase {
  if (!raw || typeof raw !== 'object') throw new Error('Not a photo case.');
  const c = raw as Record<string, unknown>;
  if (!str(c.id)) throw new Error('A photo case needs an id.');
  const title = str(c.title).trim();
  if (!title) throw new Error('Give the case a title.');
  const out: PhotoCase = {
    id: str(c.id),
    title,
    source: str(c.source).trim(),
    figure: str(c.figure).trim(),
    page: str(c.page).trim(),
    createdAt: str(c.createdAt),
    photos: (Array.isArray(c.photos) ? c.photos : []).flatMap((p) => {
      const n = normalisePhoto(p);
      return n ? [n] : [];
    }),
  };
  if (str(c.modelId)) out.modelId = str(c.modelId);
  return out;
}

/** The case's citation in one line, for the prompt and the page. */
export function citation(c: Pick<PhotoCase, 'source' | 'figure' | 'page'>): string {
  return [c.source, c.figure, c.page ? `p. ${c.page}` : ''].filter(Boolean).join(', ');
}
