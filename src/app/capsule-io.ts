/**
 * Capsules in the browser (issue #95, ADR 0034): export one as a zip or into
 * a folder (File System Access), open one from either, and hand an opened
 * capsule's recorded runs from the library to the studio screen. Nothing
 * here touches the network.
 */
import pin from '../../vendor/gssk/GSSK_PIN.json' with { type: 'json' };
import {
  buildCapsule,
  isZip,
  readCapsule,
  stripTopFolder,
  type CapsuleAuthor,
  type CapsuleFiles,
  type CapsuleRead,
  type ExtraFile,
} from '../capsule/capsule.ts';
import { readCapsuleFolder, writeCapsuleFolder, type CapsuleDir } from '../capsule/folder.ts';
import { modelCard } from '../card/card.ts';
import { cardHtml, cardJson, cardMarkdown } from '../card/render.ts';
import { kernelHash } from '../model/kernel-json.ts';
import type { StudioModel } from '../model/types.ts';
import type { RunResult } from '../sim/run.ts';
import { slugify } from '../store/backup-layout.ts';
import { unzipFiles, zipFiles } from '../store/zip.ts';
import { downloadBlob } from './ui.ts';

export { isZip };

/** The licence a new capsule carries until the person changes it in capsule.json. */
export const DEFAULT_LICENCE = 'CC-BY-4.0';

/** What a capsule keeps across a re-export: its id, licence and authors. */
export interface CapsuleMeta {
  id: string;
  licence: string;
  authors?: CapsuleAuthor[];
  description?: string;
  /** Figures the capsule brought that the studio does not draw again. */
  figures: ExtraFile[];
}

interface Recorded {
  runs: RunResult[];
  meta: CapsuleMeta;
}

/** Opened capsules' runs, by model id, for this page's life. Runs are too big for sessionStorage. */
const recorded = new Map<string, Recorded>();

export function setRecorded(modelId: string, r: Recorded): void {
  recorded.set(modelId, r);
}

export function recordedFor(modelId: string): Recorded | undefined {
  return recorded.get(modelId);
}

type DirPicker = (o: { id: string; mode: 'read' | 'readwrite' }) => Promise<CapsuleDir>;

function dirPicker(): DirPicker | undefined {
  const pick = (window as unknown as { showDirectoryPicker?: DirPicker }).showDirectoryPicker;
  return pick?.bind(window);
}

/** Whether this browser can write and open capsule folders. */
export const foldersSupported = () => typeof window !== 'undefined' && !!dirPicker();

export interface ExportRequest {
  model: StudioModel;
  /** Runs to include; those of another model (stale) are left out here. */
  runs: readonly RunResult[];
  meta?: CapsuleMeta;
  energese?: string;
  /** The diagram as SVG, drawn now. */
  diagramSvg?: string;
}

/** Lay out the capsule files for a model and the runs that are still of it. */
export async function capsuleFiles(req: ExportRequest): Promise<CapsuleFiles> {
  const hash = await kernelHash(req.model);
  const runs = req.runs.filter((r) => r.manifest.modelHash === hash);
  const first = runs[0]?.manifest;
  const figures: ExtraFile[] = (req.meta?.figures ?? []).filter(
    (f) => f.path !== 'figures/diagram.svg'
  );
  if (req.diagramSvg !== undefined) {
    figures.push({ path: 'figures/diagram.svg', bytes: new TextEncoder().encode(req.diagramSvg) });
  }
  const created = new Date().toISOString();
  const kernel = first
    ? { version: first.kernelVersion, sha256: first.kernelSha256 }
    : { version: pin.version, sha256: pin.sha256['gssk.wasm'] };
  const licence = req.meta?.licence ?? DEFAULT_LICENCE;
  // The model card (issue #65) travels in the capsule, drawn again on each export.
  const card = await modelCard(req.model, {
    runs,
    kernel,
    generated: created,
    licence,
    ...(req.meta?.authors ? { authors: req.meta.authors } : {}),
  });
  const enc = new TextEncoder();
  const cards: ExtraFile[] = [
    { path: 'card/model-card.md', bytes: enc.encode(cardMarkdown(card)), role: 'card' },
    { path: 'card/model-card.html', bytes: enc.encode(cardHtml(card)), role: 'card' },
    { path: 'card/model-card.json', bytes: enc.encode(cardJson(card)), role: 'card' },
  ];
  return buildCapsule({
    id: req.meta?.id ?? crypto.randomUUID(),
    title: req.model.metadata.name,
    ...(req.model.metadata.description ? { description: req.model.metadata.description } : {}),
    licence,
    created,
    ...(req.meta?.authors ? { authors: req.meta.authors } : {}),
    generator: { name: 'gssk-studio', version: '0.1.0' },
    kernel,
    model: req.model,
    ...(req.energese !== undefined ? { energese: req.energese } : {}),
    runs,
    figures: [...figures, ...cards],
  });
}

export function capsuleSlug(m: StudioModel): string {
  return slugify(m.metadata.name);
}

/** Download a capsule as `<slug>.zip`, its files under a `<slug>/` folder. */
export async function downloadCapsuleZip(req: ExportRequest): Promise<number> {
  const files = await capsuleFiles(req);
  const slug = capsuleSlug(req.model);
  const zip = zipFiles([...files].map(([name, bytes]) => ({ name: `${slug}/${name}`, bytes })));
  downloadBlob(`${slug}.capsule.zip`, new Blob([zip as BlobPart], { type: 'application/zip' }));
  return files.size;
}

/** Ask for a folder and write the capsule into `<folder>/<slug>/`. False if cancelled. */
export async function saveCapsuleFolder(req: ExportRequest): Promise<boolean> {
  const pick = dirPicker();
  if (!pick) throw new Error('This browser cannot write to a folder; download the zip instead.');
  let root: CapsuleDir;
  try {
    root = await pick({ id: 'gssk-studio-capsule', mode: 'readwrite' });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return false;
    throw err;
  }
  const files = await capsuleFiles(req);
  const dir = await root.getDirectoryHandle(capsuleSlug(req.model), { create: true });
  await writeCapsuleFolder(dir, files);
  return true;
}

export async function openCapsuleZip(bytes: Uint8Array): Promise<CapsuleRead> {
  return readCapsule(stripTopFolder(await unzipFiles(bytes)));
}

/** Ask for a capsule folder and read it. Null if cancelled. */
export async function openCapsuleFolder(): Promise<CapsuleRead | null> {
  const pick = dirPicker();
  if (!pick) throw new Error('This browser cannot open folders.');
  let dir: CapsuleDir;
  try {
    dir = await pick({ id: 'gssk-studio-capsule', mode: 'read' });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return null;
    throw err;
  }
  return readCapsule(await readCapsuleFolder(dir));
}

export function metaOf(c: CapsuleRead): CapsuleMeta {
  return {
    id: c.manifest.id,
    licence: c.manifest.licence,
    ...(c.manifest.authors ? { authors: c.manifest.authors } : {}),
    figures: c.figures,
  };
}
