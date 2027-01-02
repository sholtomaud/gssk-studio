/**
 * A model's document (issue #96, ADR 0035): the paper or worksheet written
 * about it in the Write pane. Standard LaTeX that latex-emulator lays out
 * and pdflatex compiles, kept with the model as editor-only data, so it is
 * saved, backed up and exported with it and never reaches the kernel (the
 * model hash is unchanged).
 */
import { pruneRuns } from './document-runs.ts';
import type { BoundRun, ModelDocument, PaperRecord, StudioModel } from './types.ts';

/** LaTeX-safe text for a title or author line. */
export function texText(s: string): string {
  return s.replace(/[\\{}_&%$#^~]/g, (c) =>
    c === '\\' ? '\\textbackslash{}' : c === '~' || c === '^' ? `\\${c}{}` : `\\${c}`
  );
}

/**
 * A new document: an elsarticle preprint, which latex-emulator lays out
 * and checks against pdflatex (emulator ADR 0018), titled after the model.
 */
export function starterDocument(m: StudioModel): ModelDocument {
  const title = texText(m.metadata.name || 'Untitled model');
  const about = m.metadata.description ? texText(m.metadata.description) : 'What the model is for.';
  return {
    tex: `\\documentclass[preprint,12pt]{elsarticle}
\\usepackage{amsmath}
\\usepackage{booktabs}
\\usepackage{graphicx}

\\journal{a journal}

\\begin{document}

\\begin{frontmatter}
\\title{${title}}
\\author{Author name}
\\address{Affiliation}

\\begin{abstract}
${about}
\\end{abstract}

\\begin{keyword}
energy systems \\sep simulation
\\end{keyword}
\\end{frontmatter}

\\section{Introduction}

\\section{Model}

\\section{Results}

\\section{Model and data availability}

\\end{document}
`,
  };
}

/** The model's document, or the starter when it has none yet. */
export function documentOf(m: StudioModel): ModelDocument {
  return m._document ?? starterDocument(m);
}

/** A new model with this document; the input is left as it is. */
export function setDocument(m: StudioModel, doc: ModelDocument): StudioModel {
  return {
    ...m,
    _document: {
      tex: doc.tex,
      ...(doc.bib ? { bib: { ...doc.bib } } : {}),
      ...(doc.runs ? { runs: { ...doc.runs } } : {}),
      ...(doc.figures ? { figures: { ...doc.figures } } : {}),
      ...(doc.workspace !== undefined ? { workspace: doc.workspace } : {}),
      ...(doc.images ? { images: { ...doc.images } } : {}),
    },
  };
}

/** The same values under the same names. */
function sameEntries(a: Record<string, string> = {}, b: Record<string, string> = {}): boolean {
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every((n) => a[n] === b[n]);
}

/** Whether two papers have the same references, comments, versions and images. */
export function sameRecord(a: PaperRecord, b: PaperRecord): boolean {
  return (
    a.workspace === b.workspace && sameEntries(a.bib, b.bib) && sameEntries(a.images, b.images)
  );
}

/** The model with what goes with its paper's text replaced; the same model when nothing differs. */
export function withRecord(m: StudioModel, r: PaperRecord): StudioModel {
  const { bib: _b, workspace: _w, images: _i, ...text } = documentOf(m);
  if (sameRecord(documentOf(m), r)) return m;
  return setDocument(m, {
    ...text,
    ...(r.bib && Object.keys(r.bib).length ? { bib: r.bib } : {}),
    ...(r.workspace !== undefined ? { workspace: r.workspace } : {}),
    ...(r.images && Object.keys(r.images).length ? { images: r.images } : {}),
  });
}

/**
 * The model an undo or a redo goes to, with the paper's references, comments, versions and
 * images as they are now: undoing an edit must not lose a version saved since (ADR 0055).
 */
export function keepRecord(now: StudioModel, to: StudioModel): StudioModel {
  return now._document ? withRecord(to, now._document) : to;
}

/** latex-emulator's record of a paper (its backup manifest), as far as the studio reads it. */
interface Workspace {
  /** The paper first. */
  documents: { id: string }[];
  images: { documentId: string; name: string; sha256: string }[];
  [key: string]: unknown;
}

function readWorkspace(text: string | undefined): Workspace | null {
  if (text === undefined) return null;
  try {
    const raw = JSON.parse(text) as Partial<Workspace> | null;
    if (typeof raw?.documents?.[0]?.id !== 'string' || !Array.isArray(raw.images)) return null;
    return raw as Workspace;
  } catch {
    return null;
  }
}

/** A path that stays in the folder it is put in. */
const safePath = (name: unknown) =>
  typeof name === 'string' &&
  !name.includes('\\') &&
  name.split('/').every((part) => part !== '' && !/^\.+$/.test(part));

/** The paper's own images among those of `w`. */
const ownImages = (w: Workspace) =>
  w.images.filter((i) => i.documentId === w.documents[0]!.id && safePath(i.name));

/** The image files the author added to the paper, as base64 by file name. */
export function paperImages(doc: ModelDocument): Record<string, string> {
  const w = readWorkspace(doc.workspace);
  return Object.fromEntries(
    (w ? ownImages(w) : []).flatMap((i) => {
      const data = doc.images?.[i.sha256];
      return data === undefined ? [] : [[i.name, data]];
    })
  );
}

/**
 * The model to publish (a capsule, a review card): its paper keeps its text, references and
 * images, and not its comments, versions and other documents, which are the author's.
 */
export function publishedModel(m: StudioModel): StudioModel {
  if (!m._document || m._document.workspace === undefined) return m;
  const { workspace, images, ...doc } = m._document;
  const w = readWorkspace(workspace);
  const own = w ? ownImages(w) : [];
  if (!w || !own.length) return setDocument(m, doc);
  const { format, version, createdAt } = w;
  const kept = { format, version, createdAt, documents: [w.documents[0]], images: own };
  const used = new Set(own.map((i) => i.sha256));
  return setDocument(m, {
    ...doc,
    workspace: JSON.stringify(kept),
    images: Object.fromEntries(Object.entries(images ?? {}).filter(([sha]) => used.has(sha))),
  });
}

/** A document read from a file, or undefined when it is not one. */
export function parseDocument(raw: unknown): ModelDocument | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.tex !== 'string') return undefined;
  const bib = strings(r.bib);
  const figures = strings(r.figures);
  const images = strings(r.images);
  const runs =
    typeof r.runs === 'object' && r.runs !== null
      ? Object.fromEntries(
          Object.entries(r.runs as Record<string, unknown>).filter((e): e is [string, BoundRun] =>
            isBoundRun(e[1])
          )
        )
      : undefined;
  return {
    tex: r.tex,
    ...(bib && Object.keys(bib).length ? { bib } : {}),
    ...(runs && Object.keys(runs).length ? { runs } : {}),
    ...(figures && Object.keys(figures).length ? { figures } : {}),
    ...(typeof r.workspace === 'string' ? { workspace: r.workspace } : {}),
    ...(images && Object.keys(images).length ? { images } : {}),
  };
}

function strings(raw: unknown): Record<string, string> | undefined {
  return typeof raw === 'object' && raw !== null
    ? Object.fromEntries(
        Object.entries(raw as Record<string, unknown>).filter(
          (e): e is [string, string] => typeof e[1] === 'string'
        )
      )
    : undefined;
}

function isBoundRun(raw: unknown): raw is BoundRun {
  if (typeof raw !== 'object' || raw === null) return false;
  const r = raw as Record<string, unknown>;
  return (
    typeof r.modelHash === 'string' &&
    typeof r.method === 'string' &&
    typeof r.kernelVersion === 'string' &&
    ['t_start', 't_end', 'dt'].every((k) => typeof r[k] === 'number')
  );
}

/** The model with its document's text replaced, or null when the text is what it already has. */
export function withTex(m: StudioModel, tex: string): StudioModel | null {
  const d = documentOf(m);
  // Runs and figures the text no longer cites go with it (issue #97).
  return d.tex === tex ? null : setDocument(m, pruneRuns({ ...d, tex }));
}
