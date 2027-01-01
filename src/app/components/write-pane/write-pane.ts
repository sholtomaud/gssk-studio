/**
 * <write-pane>: the model's paper (issue #96, ADR 0035). latex-emulator's
 * <latex-source-editor> and <latex-document>, pinned in vendor/latex-emulator,
 * side by side: the editor's text is the model's `_document`, and the
 * preview is the printable page that Download PDF prints. Edits go out as
 * `diagram-edit` events, so the studio keeps them, saves them and undoes
 * them; the pane never owns the model.
 *
 * Figures and tables come from the studio's current run (issue #97): a
 * levels figure (its SVG kept with the paper)
 * and a fit table from the capsule's CSV, each marked with its run, listed
 * under the bar as current or stale, and figures moved to a new run on
 * request. The model's diagram is a figure too, drawn again when the model
 * changes. The editor offers them all while \includegraphics{ is typed.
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
  bindCited,
  bindings,
  DIAGRAM_PATH,
  diagramLatex,
  figureLatex,
  figurePath,
  fitTableLatex,
  manifestText,
  offeredFigures,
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
import { imagesWithoutFill, setImagesWithoutFill, svgToPng } from '../../diagram-export.ts';
import pin from '../../../../vendor/latex-emulator/EMULATOR_PIN.json' with { type: 'json' };
import type {
  LatexDocumentElement,
  LatexSourceEditorElement,
} from '../../../../vendor/latex-emulator/latex-emulator.d.ts';
import type { EditDetail } from '../diagram-canvas/diagram-canvas.ts';
import style from './write-pane.css?raw';

/** Edits within this long of each other are saved to the model together. */
const COMMIT_DELAY_MS = 300;

/** Where the build serves the pinned emulator (the `emulator` plugin in vite.config.ts). */
const EMULATOR = `${import.meta.env.BASE_URL}assets/write/latex-emulator/`;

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

/** Whether anything the diagram shows differs; an edit of the paper alone changes none of it. */
function diagramChanged(a: StudioModel | null, b: StudioModel | null): boolean {
  if (!a || !b) return true;
  const { _document: _a, ...x } = a;
  const { _document: _b, ...y } = b;
  const keys = new Set([...Object.keys(x), ...Object.keys(y)]) as Set<keyof typeof x>;
  return [...keys].some((k) => x[k] !== y[k]);
}

let loading: Promise<void> | null = null;

/** Load latex-emulator's components and editor styles, once. */
export function loadEmulator(): Promise<void> {
  loading ??= (async () => {
    if (!document.querySelector('link[data-latex-emulator]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `${EMULATOR}monaco.css`;
      // The commit also makes this chunk's name, and so the service worker's
      // version, change with the pin: it caches the emulator until then.
      link.dataset.latexEmulator = pin.commit;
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
  private editor: LatexSourceEditorElement | null = null;
  private doc: LatexDocumentElement | null = null;
  private stateEl!: HTMLElement;
  private bindingsEl!: HTMLElement;
  private diagramBtn!: HTMLButtonElement;
  private noFillBtn!: HTMLButtonElement;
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
  /** Draws the model's diagram as SVG; null when it cannot now. Set by the studio. */
  drawDiagram: (() => string | null) | null = null;
  private diagram: string | null = null;
  private diagramOf: StudioModel | null = null;
  /** Each SVG as the one Blob the preview is given for it, so an unchanged figure is not redrawn. */
  private blobs = new Map<string, Blob>();
  private shownImages: Record<string, Blob> = {};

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
    if (this.checkVisibility() && diagramChanged(this.diagramOf, m)) this.refreshDiagram();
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
    this.diagramBtn = el('button', {
      type: 'button',
      text: 'Insert diagram',
      title: 'Insert the model’s diagram as a figure, kept up to date with the model',
    });
    this.diagramBtn.onclick = () => this.insertDiagram();
    this.noFillBtn = el('button', {
      type: 'button',
      text: 'No colour fill',
      title:
        'Draw the diagram’s symbols empty in the paper: no level fill, gauge or background colour',
      hidden: '',
    });
    this.noFillBtn.onclick = () => {
      setImagesWithoutFill(!imagesWithoutFill());
      this.refreshDiagram();
    };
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
    this.editor = document.createElement('latex-source-editor');
    this.doc = document.createElement('latex-document');
    this.editor.setAttribute('aria-label', 'The paper’s LaTeX');
    this.editor.addEventListener('focusin', () => (this.focused = true));
    this.editor.addEventListener('latex-change', (e) => this.edited(e.detail));
    this.doc.addEventListener('latex-rendered', (e) => {
      const d = e.detail;
      if (this.editor)
        this.editor.renderDiagnostics = { source: d.source, diagnostics: d.renderDiagnostics };
    });
    this.doc.addEventListener('latex-figure-open', (e) => {
      if (e.detail.name === `${DIAGRAM_PATH}.svg`) this.dispatchEvent(new Event('open-diagram'));
    });
    this.setContent(
      el(
        'header',
        { class: 'bar' },
        this.stateEl,
        el('span', { class: 'spacer' }),
        this.templateBtn,
        this.diagramBtn,
        this.noFillBtn,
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
    const edited = m && withTex(m, tex);
    if (!edited) return;
    // A chosen suggestion writes only the figure's path: keep its run with the paper.
    const src = this.currentSource();
    const doc = documentOf(edited);
    const bound = src ? bindCited(doc, src.id, src.run, src.svg) : doc;
    const next = bound === doc ? edited : setDocument(edited, bound);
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
    const doc = documentOf(this._model);
    this.showFigures(doc, src);
    const shown = doc.tex.includes(`{${DIAGRAM_PATH}}`);
    this.diagramBtn.disabled = shown;
    this.noFillBtn.hidden = !shown;
    this.noFillBtn.setAttribute('aria-pressed', String(imagesWithoutFill()));
    this.figureBtn.disabled = !src;
    this.tableBtn.disabled = !src?.fitCsv;
    // Offered only over the starter: never over a paper someone has written.
    this.templateBtn.hidden = Boolean(this._model._document);
    this.templateBtn.disabled = !src;
    const list = this.modelHash ? bindings(doc, this.modelHash) : [];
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

  /** Draw the model's diagram again, for the preview. */
  refreshDiagram(): void {
    const svg = this.drawDiagram?.() ?? null;
    if (svg === null) return;
    this.diagram = svg;
    this.diagramOf = this._model;
    this.showBindings();
  }

  /** Give the preview each figure's SVG, and the editor the list to offer. */
  private showFigures(d: ModelDocument, src: RunSource | null): void {
    if (!this.doc || !this.editor || !this._model) return;
    const svgs: Record<string, string> = {};
    if (this.diagram !== null) svgs[DIAGRAM_PATH] = this.diagram;
    if (src) svgs[figurePath(src.id)] = src.svg;
    for (const [id, svg] of Object.entries(d.figures ?? {})) svgs[figurePath(id)] = svg;
    const blobs = new Map<string, Blob>();
    const images: Record<string, Blob> = {};
    for (const [path, svg] of Object.entries(svgs)) {
      const blob = this.blobs.get(svg) ?? new Blob([svg], { type: 'image/svg+xml' });
      blobs.set(svg, blob);
      images[`${path}.svg`] = blob;
    }
    this.blobs = blobs;
    const names = Object.keys(images);
    const shown = this.shownImages;
    if (
      names.length !== Object.keys(shown).length ||
      names.some((name) => images[name] !== shown[name])
    ) {
      this.shownImages = images;
      this.doc.images = images;
    }
    this.editor.figures = offeredFigures(d, src?.id ?? null, this._model.metadata.name);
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

  /** Insert at the cursor, or before \end{document} if the editor has not been used. */
  private insertDiagram(): void {
    this.flush();
    const m = this._model;
    if (!m || !this.editor) return;
    const block = diagramLatex(m.metadata.name);
    if (this.focused) this.editor.insert(block);
    else {
      const d = documentOf(m);
      this.replaceDocument({ ...d, tex: insertBeforeEnd(d.tex, block) }, 'Insert the diagram');
    }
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
    const doc = documentOf(m);
    const svgs = Object.entries(doc.figures ?? {}).map(([id, svg]) => [figurePath(id), svg]);
    // The diagram is drawn, not stored (FR-DOC-007): draw it now if the paper includes it.
    if (doc.tex.includes(`{${DIAGRAM_PATH}}`)) {
      this.refreshDiagram();
      if (this.diagram !== null) {
        svgs.push([DIAGRAM_PATH, this.diagram]);
        entries.push({ name: `${name}/${DIAGRAM_PATH}.svg`, text: this.diagram });
      }
    }
    try {
      for (const [path, svg] of svgs) {
        const png = await svgToPng(svg!);
        entries.push({
          name: `${name}/${path}.png`,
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
