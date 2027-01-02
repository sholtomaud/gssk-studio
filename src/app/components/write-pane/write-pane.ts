/**
 * <write-pane>: the model's paper (issue #96, ADR 0035, ADR 0055). All of
 * latex-emulator, pinned in vendor/latex-emulator, in an iframe of this
 * origin. The studio holds the paper: it gives the app the model's
 * `_document`, and the app, which stores nothing, tells it of every change.
 * Edits go out as `diagram-edit` events, so the studio keeps them, saves
 * them and undoes them; the pane never owns the model.
 *
 * Figures and tables come from the studio's current run (issue #97): a
 * levels figure (its SVG kept with the paper)
 * and a fit table from the capsule's CSV, each marked with its run, listed
 * as current or stale, and figures moved to a new run on request. All of that
 * is in one menu, which the studio puts in its toolbar (issue #179, ADR 0056). The model's diagram is a figure too, drawn again when the model
 * changes. The editor offers them all while \includegraphics{ is typed.
 *
 * Loaded on demand with the emulator (loadEmulator), so the studio's first
 * load is unchanged.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { downloadBlob, el, toast } from '../../ui.ts';
import { fitTableCsv, runId } from '../../../capsule/capsule.ts';
import { levelsChartSvg } from '../../../capsule/figure.ts';
import {
  documentOf,
  paperImages,
  sameRecord,
  setDocument,
  withRecord,
  withTex,
} from '../../../model/document.ts';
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
import { followTheme } from '../../paper-theme.ts';
import { imagesWithoutFill, setImagesWithoutFill, svgToPng } from '../../diagram-export.ts';
import pin from '../../../../vendor/latex-emulator/EMULATOR_PIN.json' with { type: 'json' };
import type {
  LatexApp,
  LatexHostFigures,
  LatexPaperDetail,
} from '../../../../vendor/latex-emulator/latex-emulator-client.d.ts';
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

type Connect = (iframe: HTMLIFrameElement, origin: string) => Promise<LatexApp>;

/** Names the few preferences the app keeps in this origin's storage (NFR-SEC-003). */
const HOSTED_AS = 'gssk-studio-write';

const toBase64 = async (b: Blob) => {
  const bytes = new Uint8Array(await b.arrayBuffer());
  // In parts: a call takes only so many arguments.
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
};

const fromBase64 = (data: string) => Uint8Array.from(atob(data), (c) => c.charCodeAt(0));

/** Whether anything the diagram shows differs; an edit of the paper alone changes none of it. */
function diagramChanged(a: StudioModel | null, b: StudioModel | null): boolean {
  if (!a || !b) return true;
  const { _document: _a, ...x } = a;
  const { _document: _b, ...y } = b;
  const keys = new Set([...Object.keys(x), ...Object.keys(y)]) as Set<keyof typeof x>;
  return [...keys].some((k) => x[k] !== y[k]);
}

let loading: Promise<void> | null = null;
let connect: Connect;

/** Load latex-emulator's client, once. Its app loads in the pane's iframe. */
export function loadEmulator(): Promise<void> {
  loading ??= (async () => {
    const client = `${EMULATOR}latex-emulator-client.js`;
    if (!document.querySelector('link[data-latex-emulator]')) {
      const link = document.createElement('link');
      link.rel = 'modulepreload';
      link.href = client;
      // The commit also makes this chunk's name, and so the service worker's
      // version, change with the pin: it caches the emulator until then.
      link.dataset.latexEmulator = pin.commit;
      document.head.append(link);
    }
    const loaded = (await import(/* @vite-ignore */ client)) as { connectApp: Connect };
    connect = loaded.connectApp;
  })().catch((err: unknown) => {
    loading = null;
    throw err;
  });
  return loading;
}

export class WritePane extends BaseComponent {
  private _model: StudioModel | null = null;
  /**
   * The saved model's id. latex-emulator keeps the person's permissions and chats by it,
   * so two models must not share one. Set by the studio before the pane is shown.
   */
  paperId = '';
  /** The paper as the app has it: as last given to it, or told by it. Null before the first. */
  private held: ModelDocument | null = null;
  private pending = '';
  private timer = 0;
  private frame: HTMLIFrameElement | null = null;
  /** The app, once it has answered. */
  private app: LatexApp | null = null;
  /** Counts inserts, so that each starts an undo step of its own. */
  private step = 0;
  /** Images the app or the model already has as base64, by SHA-256. */
  private encoded = new Map<string, string>();
  private told = 0;
  private stateEl!: HTMLElement;
  private bindingsEl!: HTMLElement;
  private staleEl!: HTMLElement;
  private starterEl!: HTMLElement;
  /** What only the studio can do with the paper; the studio puts it in its toolbar. */
  menu!: HTMLDetailsElement;
  /** Ends with the pane: what it listens to outside itself. */
  private life = new AbortController();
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
  /** Draws the model's diagram as SVG; null when it cannot now. Set by the studio. */
  drawDiagram: (() => string | null) | null = null;
  private diagram: string | null = null;
  private diagramOf: StudioModel | null = null;
  /** Each SVG as the one Blob the preview is given for it, so an unchanged figure is not redrawn. */
  private blobs = new Map<string, Blob>();
  private shownFigures: LatexHostFigures | null = null;

  constructor() {
    super('', style);
  }

  get model(): StudioModel | null {
    return this._model;
  }

  set model(m: StudioModel | null) {
    if (m === this._model) return;
    this._model = m;
    if (this.frame) this.sync();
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
    if (this.frame) return;
    this.stateEl = el('p', { class: 'state', role: 'status' });
    const item = (text: string, title: string, run: () => void, role = 'menuitem') => {
      const b = el('button', { type: 'button', role, text, title });
      b.onclick = () => {
        this.menu.open = false;
        run();
      };
      return b;
    };
    this.templateBtn = item(
      'Use the paper template',
      'Start the paper from the template: an elsarticle preprint with the current run’s figure, fit table and availability',
      () => void this.useTemplate()
    );
    this.diagramBtn = item(
      'Insert diagram',
      'Insert the model’s diagram as a figure, kept up to date with the model',
      () => this.insertDiagram()
    );
    this.noFillBtn = item(
      'No colour fill',
      'Draw the diagram’s symbols empty in the paper: no level fill, gauge or background colour',
      () => {
        setImagesWithoutFill(!imagesWithoutFill());
        this.refreshDiagram();
      },
      'menuitemcheckbox'
    );
    this.figureBtn = item(
      'Insert levels figure',
      'Insert the current run’s levels as a figure, bound to that run',
      () => this.insertFigure()
    );
    this.tableBtn = item(
      'Insert fit table',
      'Insert the current run’s fit to the observations as a table, bound to that run',
      () => void this.insertTable()
    );
    this.updateBtn = item('Update figures', 'Move every stale figure to the current run', () =>
      this.updateFigures()
    );
    const project = item(
      'Download project (.zip)',
      'The paper as a folder pdflatex compiles: main.tex, .bib files, figures and the runs they come from',
      () => void this.downloadProject()
    );
    this.bindingsEl = el('ul', { class: 'bindings', 'aria-label': 'Bound to runs', hidden: '' });
    this.staleEl = el('span', { class: 'badge stale', hidden: '' });
    this.starterEl = el('p', {
      class: 'starter',
      text: 'This is a starter paper. It is saved with the model once you edit it.',
      hidden: '',
    });
    this.menu = el(
      'details',
      { class: 'menu figures-menu' },
      el(
        'summary',
        { class: 'button', title: 'The model’s figures and tables in the paper' },
        'Figures',
        this.staleEl
      ),
      el(
        'div',
        { class: 'menu-items', role: 'menu', 'aria-label': 'Figures' },
        this.starterEl,
        this.templateBtn,
        this.diagramBtn,
        this.noFillBtn,
        this.figureBtn,
        this.tableBtn,
        this.updateBtn,
        this.bindingsEl,
        el('hr', {}),
        project
      )
    );
    this.frame = el('iframe', {
      title: 'Paper',
      src: `${EMULATOR}index.html?hosted=${HOSTED_AS}`,
    });
    this.setContent(this.stateEl, this.frame);
    this.stateEl.textContent = 'Opening the paper…';
    this.showBindings();
    void this.start(this.frame);
  }

  /** Give the paper to the app once it has loaded, and hear of changes. */
  private async start(frame: HTMLIFrameElement): Promise<void> {
    let app: LatexApp;
    try {
      app = await connect(frame, location.origin);
    } catch (err) {
      this.stateEl.textContent = 'The editor did not open. Reload the page to try again.';
      toast(`The editor did not open: ${err instanceof Error ? err.message : String(err)}`);
      return;
    }
    const on = <T>(type: string, heard: (detail: T) => void) =>
      app.addEventListener(type, (e) => heard((e as CustomEvent<T>).detail));
    on<string>('latex-change', (tex) => this.edited(tex));
    on<LatexPaperDetail>('latex-paper', (d) => void this.recorded(d));
    on<{ name: string }>('latex-figure-open', ({ name }) => {
      if (name === `${DIAGRAM_PATH}.svg`) this.dispatchEvent(new Event('open-diagram'));
    });
    // The iframe loaded again, and has nothing: what it had told us is in the model.
    app.addEventListener('latex-reloaded', () => {
      this.flush();
      this.held = null;
      this.shownFigures = null;
      this.sync();
    });
    this.app = app;
    this.stateEl.hidden = true;
    followTheme((theme) => this.tell(app.setTheme(theme)), this.life.signal);
    this.sync();
  }

  /** A call to the app: what goes wrong is said, as nothing waits for the answer. */
  private tell(done: Promise<unknown>): void {
    done.catch((err: unknown) =>
      toast(`The paper: ${err instanceof Error ? err.message : String(err)}`)
    );
  }

  override destroy(): void {
    this.life.abort();
    this.flush();
  }

  /** Save an edit still waiting for its delay. */
  flush(): void {
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = 0;
    this.commit(this.pending);
  }

  /** Show the model's paper, unless it is what the app already has. */
  private sync(): void {
    const m = this._model;
    if (!m || !this.app) return;
    const d = documentOf(m);
    const had = this.held;
    if (had && d.tex === had.tex && sameRecord(d, had)) {
      this.showBindings();
      return;
    }
    // Undo, redo or another change of the document: it replaces an unsaved edit.
    clearTimeout(this.timer);
    this.timer = 0;
    this.held = d;
    if (had && sameRecord(d, had)) this.tell(this.app.setSource(d.tex));
    else this.open(this.app, m, d);
    this.showBindings();
  }

  private open(app: LatexApp, m: StudioModel, d: ModelDocument): void {
    // Whatever the app is still telling us is of the paper it had.
    this.told++;
    for (const [sha, data] of Object.entries(d.images ?? {})) this.encoded.set(sha, data);
    this.tell(
      app.open({
        id: this.paperId,
        name: m.metadata.name || 'Untitled model',
        source: d.tex,
        bibFiles: d.bib ?? {},
        workspace: d.workspace ?? null,
        images: Object.fromEntries(
          Object.entries(d.images ?? {}).flatMap(([sha, data]) => {
            try {
              return [[sha, new Blob([fromBase64(data)])]];
            } catch {
              return []; // Not base64: the app shows the image as missing.
            }
          })
        ),
      })
    );
  }

  private edited(tex: string): void {
    this.pending = tex;
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.timer = 0;
      this.commit(tex);
    }, COMMIT_DELAY_MS);
  }

  /** What goes with the text changed: references, comments, versions, images. */
  private async recorded({ bibFiles, workspace, images }: LatexPaperDetail): Promise<void> {
    const token = ++this.told;
    const entries = await Promise.all(
      Object.entries(images).map(async ([sha, blob]) => {
        const data = this.encoded.get(sha) ?? (await toBase64(blob));
        this.encoded.set(sha, data);
        return [sha, data] as const;
      })
    );
    // Another came meanwhile: it says all that this one does.
    if (token !== this.told) return;
    this.flush();
    const m = this._model;
    if (!m) return;
    const next = withRecord(m, {
      bib: bibFiles,
      ...(workspace === null ? {} : { workspace }),
      images: Object.fromEntries(entries),
    });
    if (next === m) return;
    this.held = documentOf(next);
    this.dispatchEvent(
      new CustomEvent<EditDetail>('diagram-edit', {
        bubbles: true,
        detail: { model: next, label: 'Comment on the paper', record: true },
      })
    );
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
    this.held = documentOf(next);
    this.dispatchEvent(
      new CustomEvent<EditDetail>('diagram-edit', {
        bubbles: true,
        detail: { model: next, label: 'Edit the paper', coalesce: this.coalesce() },
      })
    );
  }

  private coalesce(): string {
    return `write-pane ${this.step}`;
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
    this.diagramBtn.disabled = !this.app || shown;
    this.noFillBtn.hidden = !shown;
    this.noFillBtn.setAttribute('aria-checked', String(imagesWithoutFill()));
    this.figureBtn.disabled = !this.app || !src;
    this.tableBtn.disabled = !this.app || !src?.fitCsv;
    // Offered only over the starter: never over a paper someone has written.
    this.starterEl.hidden = Boolean(this._model._document);
    this.templateBtn.hidden = Boolean(this._model._document);
    this.templateBtn.disabled = !src;
    const list = this.modelHash ? bindings(doc, this.modelHash) : [];
    this.updateBtn.hidden = !src || !list.some((b) => b.figure && b.state !== 'current');
    this.bindingsEl.replaceChildren(...list.map((b) => this.bindingItem(b)));
    this.bindingsEl.hidden = list.length === 0;
    const stale = list.filter((b) => b.state !== 'current').length;
    this.staleEl.hidden = stale === 0;
    this.staleEl.textContent = `${stale} stale`;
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

  /** Give the app each figure's SVG, and the list to offer. */
  private showFigures(d: ModelDocument, src: RunSource | null): void {
    if (!this.app || !this._model) return;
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
    const figures = offeredFigures(d, src?.id ?? null, this._model.metadata.name);
    const shown = this.shownFigures;
    const names = Object.keys(images);
    if (
      shown &&
      names.length === Object.keys(shown.images).length &&
      names.every((name) => images[name] === shown.images[name]) &&
      JSON.stringify(figures) === JSON.stringify(shown.figures)
    )
      return;
    this.shownFigures = { figures, images };
    this.tell(this.app.setFigures(this.shownFigures));
  }

  /** Save the document's runs and text as one edit; the app is shown it (sync). */
  private replaceDocument(next: ModelDocument, label: string): void {
    const m = this._model;
    if (!m) return;
    this.dispatchEvent(
      new CustomEvent<EditDetail>('diagram-edit', {
        bubbles: true,
        detail: { model: setDocument(m, next), label },
      })
    );
  }

  /** Insert at the cursor, or before \end{document} if the editor has not been used. */
  private insertBlock(block: string, label: string, src?: RunSource, svg = false): void {
    this.flush();
    const m = this._model;
    if (!m || !this.app) return;
    this.step++;
    // The run first, then the text, as one undo step (one coalesce key).
    if (src) {
      const bound = withRun(documentOf(m), src.id, src.run, svg ? src.svg : undefined);
      this.held = bound;
      this.dispatchEvent(
        new CustomEvent<EditDetail>('diagram-edit', {
          bubbles: true,
          detail: { model: setDocument(m, bound), label, coalesce: this.coalesce() },
        })
      );
    }
    this.tell(this.app.insert(block));
  }

  private insertDiagram(): void {
    const m = this._model;
    if (m) this.insertBlock(diagramLatex(m.metadata.name), 'Insert the diagram');
  }

  private insertFigure(): void {
    const src = this.currentSource();
    if (src) this.insertBlock(figureLatex(src.id), 'Insert a figure', src, true);
  }

  private async insertTable(): Promise<void> {
    const src = this.currentSource();
    const table = src?.fitCsv ? await fitTableLatex(src.id, src.fitCsv) : null;
    if (src && table) this.insertBlock(table, 'Insert a table', src);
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
    for (const [file, data] of Object.entries(paperImages(doc)))
      entries.push({ name: `${name}/${file}`, bytes: fromBase64(data) });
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
}

define('write-pane', WritePane);
