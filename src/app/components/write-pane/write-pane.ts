/**
 * <write-pane>: the model's paper (issue #96, ADR 0035). latex-emulator's
 * <latex-source-editor> and <latex-document>, pinned in vendor/latex-emulator,
 * side by side: the editor's text is the model's `_document`, and the
 * preview is the printable page that Download PDF prints. Edits go out as
 * `diagram-edit` events, so the studio keeps them, saves them and undoes
 * them; the pane never owns the model.
 *
 * Figures and tables come from the studio's current run (issue #97): a
 * levels figure (its SVG kept with the paper, drawn as PNG for the preview)
 * and a fit table from the capsule's CSV, each marked with its run, listed
 * under the bar as current or stale, and figures moved to a new run on
 * request.
 *
 * Loaded on demand with the emulator (loadEmulator), so the studio's first
 * load is unchanged.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { downloadBlob, el, toast } from '../../ui.ts';
import { fitTableCsv, runId } from '../../../capsule/capsule.ts';
import { levelsChartSvg } from '../../../capsule/figure.ts';
import { documentOf, setDocument, withTex } from '../../../model/document.ts';
import {
  bindings,
  figureLatex,
  figurePath,
  fitTableLatex,
  manifestText,
  updateFigure,
  withRun,
  type Binding,
} from '../../../model/document-runs.ts';
import { kernelHash } from '../../../model/kernel-json.ts';
import { paperFolder, paperFolderName } from '../../../model/paper-folder.ts';
import { paperTemplate } from '../../../model/paper-template.ts';
import { zipFiles, type ZipEntry } from '../../../store/zip.ts';
import type { BoundRun, ModelDocument, StudioModel } from '../../../model/types.ts';
import type { RunResult } from '../../../sim/run.ts';
import { svgToPng } from '../../diagram-export.ts';
import type { EditDetail } from '../diagram-canvas/diagram-canvas.ts';
import style from './write-pane.css?raw';

/** Edits within this long of each other are saved to the model together. */
const COMMIT_DELAY_MS = 300;

/** Where the build serves the pinned emulator (the `emulator` plugin in vite.config.ts). */
const EMULATOR = `${import.meta.env.BASE_URL}assets/write/latex-emulator/`;

/** The parts of latex-emulator's components that the pane uses (emulator ADR 0032). */
interface SourceEditor extends HTMLElement {
  value: string;
  insert(text: string): void;
  renderDiagnostics: { source: string; diagnostics: unknown[] };
  whenLoaded(): Promise<void>;
}
interface LatexDocument extends HTMLElement {
  source: string;
  bibFiles: Record<string, string>;
  images: Record<string, Blob>;
  print(job?: { title?: string }): Promise<void>;
}
interface RenderedDetail {
  source: string;
  renderDiagnostics: unknown[];
  title: string;
}

/** The current run, as a document binds it. */
interface RunSource {
  id: string;
  run: BoundRun;
  svg: string;
  fitCsv: string | null;
  kernelSha256: string;
}

/** Put a block before `\end{document}`, or at the end when there is none. */
function insertBeforeEnd(tex: string, block: string): string {
  const at = tex.lastIndexOf('\\end{document}');
  return at < 0 ? `${tex}\n${block}` : `${tex.slice(0, at)}${block}\n${tex.slice(at)}`;
}

let loading: Promise<void> | null = null;

/** Load latex-emulator's components and editor styles, once. */
export function loadEmulator(): Promise<void> {
  loading ??= (async () => {
    if (!document.querySelector('link[data-latex-emulator]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `${EMULATOR}monaco.css`;
      link.dataset.latexEmulator = '';
      document.head.append(link);
    }
    await import(/* @vite-ignore */ `${EMULATOR}latex-emulator.js`);
  })().catch((err: unknown) => {
    loading = null;
    throw err;
  });
  return loading;
}

export class WritePane extends BaseComponent {
  private _model: StudioModel | null = null;
  /** The text the model holds, as last shown or saved; anything else is an unsaved edit. */
  private held = '';
  private pending = '';
  private timer = 0;
  private editor: SourceEditor | null = null;
  private doc: LatexDocument | null = null;
  private stateEl!: HTMLElement;
  private bindingsEl!: HTMLElement;
  private figureBtn!: HTMLButtonElement;
  private tableBtn!: HTMLButtonElement;
  private updateBtn!: HTMLButtonElement;
  private templateBtn!: HTMLButtonElement;
  private _result: RunResult | null = null;
  /** The latest run, once its id is known. */
  private source: RunSource | null = null;
  private modelHash = '';
  private hashToken = 0;
  /** Whether the person has put the cursor in the editor: inserts go there, else before \end{document}. */
  private focused = false;
  private readonly pngs = new Map<string, Promise<Blob>>();
  private shownImages: string | null = null;

  constructor() {
    super('', style);
  }

  get model(): StudioModel | null {
    return this._model;
  }

  set model(m: StudioModel | null) {
    if (m === this._model) return;
    this._model = m;
    if (this.editor) this.sync();
    void this.rehash();
  }

  /** The studio's latest run, whatever model it is of. */
  set result(r: RunResult | null) {
    if (r === this._result) return;
    this._result = r;
    void this.resolveRun();
  }

  override init(): void {
    if (this.editor) return;
    this.stateEl = el('span', { class: 'state', role: 'status' });
    const download = el('button', {
      type: 'button',
      class: 'primary',
      text: 'Download PDF',
      title: 'Print the paper, as the preview shows it (choose Save as PDF)',
    });
    download.onclick = () => void this.print();
    const project = el('button', {
      type: 'button',
      text: 'Download project (.zip)',
      title: 'The paper as a folder pdflatex compiles: main.tex, .bib files and figures',
    });
    project.onclick = () => void this.downloadProject();
    this.figureBtn = el('button', {
      type: 'button',
      text: 'Insert levels figure',
      title: 'Insert the current run’s levels as a figure, bound to that run',
      disabled: '',
    });
    this.tableBtn = el('button', {
      type: 'button',
      text: 'Insert fit table',
      title: 'Insert the current run’s fit to the observations as a table, bound to that run',
      disabled: '',
    });
    this.updateBtn = el('button', {
      type: 'button',
      text: 'Update figures',
      title: 'Move every stale figure to the current run',
      hidden: '',
    });
    this.templateBtn = el('button', {
      type: 'button',
      text: 'Use the paper template',
      title:
        'Start the paper from the template: an elsarticle preprint with the current run’s figure, fit table and availability',
      disabled: '',
    });
    this.templateBtn.onclick = () => void this.useTemplate();
    this.figureBtn.onclick = () => this.insertFigure();
    this.tableBtn.onclick = () => void this.insertTable();
    this.updateBtn.onclick = () => this.updateFigures();
    this.bindingsEl = el('ul', { class: 'bindings', 'aria-label': 'Bound to runs', hidden: '' });
    this.editor = document.createElement('latex-source-editor') as SourceEditor;
    this.doc = document.createElement('latex-document') as LatexDocument;
    this.editor.setAttribute('aria-label', 'The paper’s LaTeX');
    this.editor.addEventListener('focusin', () => (this.focused = true));
    this.editor.addEventListener('latex-change', (e) =>
      this.edited((e as CustomEvent<string>).detail)
    );
    this.doc.addEventListener('latex-rendered', (e) => {
      const d = (e as CustomEvent<RenderedDetail>).detail;
      if (this.editor)
        this.editor.renderDiagnostics = { source: d.source, diagnostics: d.renderDiagnostics };
    });
    this.setContent(
      el(
        'header',
        { class: 'bar' },
        this.stateEl,
        el('span', { class: 'spacer' }),
        this.templateBtn,
        this.figureBtn,
        this.tableBtn,
        this.updateBtn,
        project,
        download
      ),
      this.bindingsEl,
      el('div', { class: 'split' }, this.editor, this.doc)
    );
    this.sync();
  }

  override destroy(): void {
    this.flush();
  }

  /** Save an edit still waiting for its delay. */
  flush(): void {
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = 0;
    this.commit(this.pending);
  }

  /** Show the model's document, unless it is the text already shown. */
  private sync(): void {
    const m = this._model;
    if (!m || !this.editor || !this.doc) return;
    const d = documentOf(m);
    this.stateEl.textContent = m._document
      ? 'Saved with the model'
      : 'A starter paper: saved with the model once you edit it';
    this.doc.bibFiles = d.bib ?? {};
    this.showBindings();
    void this.showImages(d);
    if (d.tex === this.held) return;
    // Undo, redo or another change of the document: it replaces an unsaved edit.
    clearTimeout(this.timer);
    this.timer = 0;
    this.held = d.tex;
    this.editor.value = d.tex;
    this.doc.source = d.tex;
  }

  private edited(tex: string): void {
    if (this.doc) this.doc.source = tex;
    this.pending = tex;
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.timer = 0;
      this.commit(tex);
    }, COMMIT_DELAY_MS);
  }

  private commit(tex: string): void {
    const m = this._model;
    const next = m && withTex(m, tex);
    if (!next) return;
    this.held = tex;
    this.dispatchEvent(
      new CustomEvent<EditDetail>('diagram-edit', {
        bubbles: true,
        detail: { model: next, label: 'Edit the paper', coalesce: 'write-pane' },
      })
    );
  }

  // ---- runs (issue #97) ------------------------------------------------------

  private async rehash(): Promise<void> {
    const m = this._model;
    const token = ++this.hashToken;
    const hash = m ? await kernelHash(m) : '';
    if (token !== this.hashToken) return;
    this.modelHash = hash;
    this.showBindings();
  }

  private async resolveRun(): Promise<void> {
    const r = this._result;
    const m = this._model;
    let source: RunSource | null = null;
    if (r && m) {
      const id = await runId(r.manifest);
      if (r !== this._result) return;
      const x = r.manifest;
      source = {
        id,
        run: {
          modelHash: x.modelHash,
          method: x.method,
          t_start: x.t_start,
          t_end: x.t_end,
          dt: x.dt,
          kernelVersion: x.kernelVersion,
        },
        svg: levelsChartSvg(r, m.metadata._time_unit),
        fitCsv: fitTableCsv(m, r),
        kernelSha256: x.kernelSha256,
      };
    }
    this.source = source;
    this.showBindings();
  }

  /** The latest run, if it is of the model as it is. */
  private currentSource(): RunSource | null {
    const s = this.source;
    return s && this.modelHash && s.run.modelHash === this.modelHash ? s : null;
  }

  private showBindings(): void {
    if (!this.bindingsEl || !this._model) return;
    const src = this.currentSource();
    this.figureBtn.disabled = !src;
    this.tableBtn.disabled = !src?.fitCsv;
    // Offered only over the starter: never over a paper someone has written.
    this.templateBtn.hidden = Boolean(this._model._document);
    this.templateBtn.disabled = !src;
    const list = this.modelHash ? bindings(documentOf(this._model), this.modelHash) : [];
    this.updateBtn.hidden = !src || !list.some((b) => b.figure && b.state !== 'current');
    this.bindingsEl.replaceChildren(...list.map((b) => this.bindingItem(b)));
    this.bindingsEl.hidden = list.length === 0;
  }

  private bindingItem(b: Binding): HTMLElement {
    const state =
      b.state === 'current'
        ? 'current'
        : b.state === 'stale'
          ? 'stale: the model has changed since this run'
          : 'not a run this paper knows';
    return el(
      'li',
      {
        'data-run': b.id,
        'data-state': b.state,
        title: b.run ? manifestText(b.id, b.run) : b.id,
      },
      el('span', { class: 'what', text: b.figure ? 'Figure' : 'Table' }),
      el('code', { text: b.id }),
      el('span', { class: 'state', text: state })
    );
  }

  /** Give the preview each bound figure as PNG, drawn from its SVG. */
  private async showImages(d: ModelDocument): Promise<void> {
    const figures = d.figures ?? {};
    const key = Object.keys(figures).sort().join(' ');
    if (key === this.shownImages) return;
    this.shownImages = key;
    const images: Record<string, Blob> = {};
    for (const [id, svg] of Object.entries(figures)) {
      let png = this.pngs.get(svg);
      if (!png) {
        png = svgToPng(svg);
        this.pngs.set(svg, png);
      }
      try {
        images[`${figurePath(id)}.png`] = await png;
      } catch {
        this.pngs.delete(svg);
      }
    }
    if (this.doc && key === this.shownImages) this.doc.images = images;
  }

  /** Save the document's runs and text, and show the text, as one edit. */
  private replaceDocument(next: ModelDocument, label: string): void {
    const m = this._model;
    if (!m || !this.editor || !this.doc) return;
    this.held = next.tex;
    this.editor.value = next.tex;
    this.doc.source = next.tex;
    this.dispatchEvent(
      new CustomEvent<EditDetail>('diagram-edit', {
        bubbles: true,
        detail: { model: setDocument(m, next), label },
      })
    );
  }

  private insertBlock(src: RunSource, block: string, svg: boolean, label: string): void {
    this.flush();
    const m = this._model;
    if (!m || !this.editor) return;
    const bound = withRun(documentOf(m), src.id, src.run, svg ? src.svg : undefined);
    if (!this.focused) {
      this.replaceDocument({ ...bound, tex: insertBeforeEnd(bound.tex, block) }, label);
      return;
    }
    // At the cursor: the run first, then the text, as one undo step (one coalesce key).
    this.dispatchEvent(
      new CustomEvent<EditDetail>('diagram-edit', {
        bubbles: true,
        detail: { model: setDocument(m, bound), label, coalesce: 'write-pane' },
      })
    );
    this.editor.insert(block);
  }

  private insertFigure(): void {
    const src = this.currentSource();
    if (src) this.insertBlock(src, figureLatex(src.id), true, 'Insert a figure');
  }

  private async insertTable(): Promise<void> {
    const src = this.currentSource();
    const table = src?.fitCsv ? await fitTableLatex(src.id, src.fitCsv) : null;
    if (src && table) this.insertBlock(src, table, false, 'Insert a table');
  }

  /** Replace the starter with the paper template, filled from the current run (issue #98). */
  private async useTemplate(): Promise<void> {
    this.flush();
    const src = this.currentSource();
    const m = this._model;
    if (!src || !m || m._document) return;
    const fitTable = src.fitCsv ? await fitTableLatex(src.id, src.fitCsv) : null;
    this.replaceDocument(
      paperTemplate(m, {
        id: src.id,
        run: src.run,
        svg: src.svg,
        fitTable,
        kernelSha256: src.kernelSha256,
      }),
      'Use the paper template'
    );
  }

  /** Move each stale figure to the current run; a table keeps its numbers until re-inserted. */
  private updateFigures(): void {
    this.flush();
    const src = this.currentSource();
    const m = this._model;
    if (!src || !m) return;
    let doc = documentOf(m);
    for (const b of bindings(doc, this.modelHash)) {
      if (b.figure && b.state !== 'current' && b.id !== src.id)
        doc = updateFigure(doc, b.id, src.id, src.run, src.svg);
    }
    this.replaceDocument(doc, 'Update figures to the latest run');
  }

  /** The paper's project folder as a zip, each figure's PNG drawn from its SVG. */
  private async downloadProject(): Promise<void> {
    this.flush();
    const m = this._model;
    if (!m) return;
    const name = paperFolderName(m);
    const entries: ZipEntry[] = Object.entries(paperFolder(m)).map(([path, text]) => ({
      name: `${name}/${path}`,
      text,
    }));
    try {
      for (const [id, svg] of Object.entries(documentOf(m).figures ?? {})) {
        const png = await svgToPng(svg);
        entries.push({
          name: `${name}/${figurePath(id)}.png`,
          bytes: new Uint8Array(await png.arrayBuffer()),
        });
      }
    } catch (err) {
      toast(`A figure did not draw: ${err instanceof Error ? err.message : String(err)}`);
      return;
    }
    downloadBlob(
      `${name}.zip`,
      new Blob([zipFiles(entries) as BlobPart], { type: 'application/zip' })
    );
  }

  private async print(): Promise<void> {
    this.flush();
    try {
      await this.doc?.print();
    } catch (err) {
      toast(`The paper did not print: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

define('write-pane', WritePane);
