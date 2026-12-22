/**
 * <write-pane>: the model's paper (issue #96, ADR 0035). latex-emulator's
 * <latex-source-editor> and <latex-document>, pinned in vendor/latex-emulator,
 * side by side: the editor's text is the model's `_document`, and the
 * preview is the printable page that Download PDF prints. Edits go out as
 * `diagram-edit` events, so the studio keeps them, saves them and undoes
 * them; the pane never owns the model.
 *
 * Loaded on demand with the emulator (loadEmulator), so the studio's first
 * load is unchanged.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { el, toast } from '../../ui.ts';
import { documentOf, withTex } from '../../../model/document.ts';
import type { StudioModel } from '../../../model/types.ts';
import type { EditDetail } from '../diagram-canvas/diagram-canvas.ts';
import style from './write-pane.css?raw';

/** Edits within this long of each other are saved to the model together. */
const COMMIT_DELAY_MS = 300;

/** Where the build serves the pinned emulator (the `emulator` plugin in vite.config.ts). */
const EMULATOR = `${import.meta.env.BASE_URL}assets/write/latex-emulator/`;

/** The parts of latex-emulator's components that the pane uses (emulator ADR 0032). */
interface SourceEditor extends HTMLElement {
  value: string;
  renderDiagnostics: { source: string; diagnostics: unknown[] };
  whenLoaded(): Promise<void>;
}
interface LatexDocument extends HTMLElement {
  source: string;
  bibFiles: Record<string, string>;
  print(job?: { title?: string }): Promise<void>;
}
interface RenderedDetail {
  source: string;
  renderDiagnostics: unknown[];
  title: string;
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
    this.editor = document.createElement('latex-source-editor') as SourceEditor;
    this.doc = document.createElement('latex-document') as LatexDocument;
    this.editor.setAttribute('aria-label', 'The paper’s LaTeX');
    this.editor.addEventListener('latex-change', (e) =>
      this.edited((e as CustomEvent<string>).detail)
    );
    this.doc.addEventListener('latex-rendered', (e) => {
      const d = (e as CustomEvent<RenderedDetail>).detail;
      if (this.editor)
        this.editor.renderDiagnostics = { source: d.source, diagnostics: d.renderDiagnostics };
    });
    this.setContent(
      el('header', { class: 'bar' }, this.stateEl, el('span', { class: 'spacer' }), download),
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
