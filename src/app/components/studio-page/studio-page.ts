/**
 * <studio-page>: the workbench for one model (SPEC §6–§8). It owns the model,
 * its undo history and its saving; the canvas and inspector propose edits,
 * the results panel shows runs. Runs happen in the sim worker.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { PALETTE } from '../../../model/catalogue.ts';
import { History } from '../../../model/history.ts';
import { fileNameFor, serialiseModel } from '../../../model/io.ts';
import { toEnergese } from '../../../sdk/energese/codegen.ts';
import {
  addBoundary,
  copyFragment,
  pasteFragment,
  pruneSelection,
  removeSelection,
  selectedNodeIds,
  selectNodes,
  toggleSensor,
  type Fragment,
  type Selection,
} from '../../../model/ops.ts';
import { revealNode } from '../../../model/groups.ts';
import { toggleTransaction, transactionOf } from '../../../model/transactions.ts';
import { canonicalJson, toKernelModel } from '../../../model/kernel-json.ts';
import { reconcileMarks } from '../../../model/provenance.ts';
import { cloneModel, emptyModel, type StudioModel } from '../../../model/types.ts';
import { explainRun } from '../../../sim/explain.ts';
import { hasErrors, validate, type Issue } from '../../../model/validate.ts';
import type { RunResult } from '../../../sim/run.ts';
import type { EnsembleOptions } from '../../../sim/ensemble.ts';
import { getModel, saveModel } from '../../../store/models.ts';
import { importNotes } from '../../import-notes.ts';
import { simWorker } from '../../sim-client.ts';
import { symbolIcon } from '../../symbol-icon.ts';
import { downloadBlob, downloadText, el, icon, iconButton, toast } from '../../ui.ts';
import { diagramSvg, svgToPng } from '../../diagram-export.ts';
import {
  NODE_DRAG_TYPE,
  PROCESS_DRAG_TYPE,
  SENSOR_DRAG_TYPE,
  TRANSACTION_DRAG_TYPE,
  type DiagramCanvas,
  type EditDetail,
  type Marked,
  type Playback,
} from '../diagram-canvas/diagram-canvas.ts';
import type { InspectorPanel } from '../inspector-panel/inspector-panel.ts';
import type { ResultsPanel } from '../results-panel/results-panel.ts';
import '../diagram-canvas/diagram-canvas.ts';
import '../inspector-panel/inspector-panel.ts';
import '../results-panel/results-panel.ts';
import '../calibrate-dialog/calibrate-dialog.ts';
import type { CalibrateDialog } from '../calibrate-dialog/calibrate-dialog.ts';
import type { CodeView } from '../code-view/code-view.ts';
import '../assistant-panel/assistant-panel.ts';
import type { AssistantPanel, PreviewDetail } from '../assistant-panel/assistant-panel.ts';
import { proposedChanges } from '../../../model/diff.ts';
import type { RunSummary } from '../../../assistant/tools.ts';
import style from './studio-page.css?raw';

const SAVE_DELAY_MS = 400;

/** Copied symbols, kept for the session so they paste into any model (FR-EDIT-011). */
let clipboard: Fragment | null = null;
let pasteCount = 0;
const RESULTS_H_KEY = 'gssk-studio-results-h';

export class StudioPage extends BaseComponent {
  params: Record<string, string> = {};
  private modelId = '';
  private model: StudioModel | null = null;
  /** An assistant proposal the canvas draws instead of the model (ADR 0016). */
  private preview: PreviewDetail = null;
  private selection: Selection = null;
  private issues: Issue[] = [];
  private readonly history = new History();
  private lastCoalesce: string | undefined;
  private saveTimer = 0;
  private dirty = false;
  private result: RunResult | null = null;
  private resultModel: StudioModel | null = null;
  /** The run in progress: its worker token (0 while starting) and whether Cancel was pressed. */
  private running: { token: number; cancelled: boolean } | null = null;

  /** Which builder the centre shows: the diagram, or the model as code (FR-SDK-006). */
  private view: 'diagram' | 'code' = 'diagram';
  private codeView: CodeView | null = null;
  private work!: HTMLElement;
  private centre!: HTMLElement;
  private viewBtns!: { diagram: HTMLButtonElement; code: HTMLButtonElement };

  private canvas!: DiagramCanvas;
  private inspector!: InspectorPanel;
  private results!: ResultsPanel;
  private assistant!: AssistantPanel;
  private assistantBtn!: HTMLButtonElement;
  private nameEl!: HTMLElement;
  private savedEl!: HTMLElement;
  private undoBtn!: HTMLButtonElement;
  private redoBtn!: HTMLButtonElement;
  private runBtn!: HTMLButtonElement;
  private checksBadge!: HTMLElement;

  private readonly onKey = (e: KeyboardEvent) => this.onKeyDown(e);
  private readonly onUnload = () => void this.flush();
  private closeMenu: ((e: Event) => void) | null = null;

  constructor() {
    super('', style);
  }

  override init(): void {
    this.modelId = this.params.id ?? '';
    document.addEventListener('keydown', this.onKey);
    window.addEventListener('pagehide', this.onUnload);
    void this.load();
  }

  override destroy(): void {
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('pagehide', this.onUnload);
    if (this.closeMenu) document.removeEventListener('click', this.closeMenu);
    if (this.running) this.running.cancelled = true;
    this.codeView?.dispose();
    this.codeView = null;
    void this.flush();
  }

  private async load(): Promise<void> {
    const saved = await getModel(this.modelId).catch(() => null);
    if (!saved) {
      this.setContent(
        el(
          'div',
          { class: 'missing' },
          el('h1', { text: 'Model not found' }),
          el('p', { text: 'It may have been deleted, or it lives in another browser.' }),
          el('a', { class: 'button', href: './', 'data-route': '/', text: 'Back to models' })
        )
      );
      return;
    }
    this.model = saved.model;
    this.build();
    this.inspector.notes = importNotes(this.modelId);
    this.update();
    document.title = `${saved.model.metadata.name} · GSSK Studio`;
  }

  private build(): void {
    const back = el(
      'a',
      {
        class: 'button ghost icon',
        href: './',
        'data-route': '/',
        'aria-label': 'All models',
        title: 'All models',
      },
      icon('back')
    );
    this.nameEl = el('span', { class: 'name' });
    this.savedEl = el('span', { class: 'saved', role: 'status', text: 'Saved' });
    this.undoBtn = iconButton('undo', 'Undo (Ctrl+Z)');
    this.redoBtn = iconButton('redo', 'Redo (Ctrl+Shift+Z)');
    this.undoBtn.onclick = () => this.undo();
    this.redoBtn.onclick = () => this.redo();
    this.checksBadge = el('span', { class: 'badge hide-narrow' });
    const viewBtn = (view: 'diagram' | 'code', label: string, title: string) => {
      const b = el('button', { type: 'button', text: label, title, 'aria-pressed': 'false' });
      b.onclick = () => void this.setView(view);
      return b;
    };
    this.viewBtns = {
      diagram: viewBtn('diagram', 'Diagram', 'Draw the model'),
      code: viewBtn('code', 'Code', 'The model as Energese TypeScript'),
    };
    this.viewBtns.diagram.setAttribute('aria-pressed', 'true');
    const exportBtn = this.exportMenu();
    this.assistantBtn = el(
      'button',
      {
        type: 'button',
        class: 'assistant-toggle',
        title: 'Chat with an assistant that builds and explains models (off until you turn it on)',
        'aria-pressed': 'false',
      },
      icon('chat'),
      el('span', { class: 'hide-narrow', text: 'Assistant' })
    );
    this.assistantBtn.onclick = () => this.showAssistant(this.assistant.hidden !== false);
    this.runBtn = el(
      'button',
      { type: 'button', class: 'primary run', title: 'Run the model (Ctrl+Enter)' },
      icon('play'),
      'Run'
    );
    this.runBtn.onclick = () => {
      if (this.running) this.running.cancelled = true;
      else void this.run();
    };
    const toolbar = el(
      'header',
      { class: 'toolbar' },
      back,
      this.nameEl,
      this.savedEl,
      el('span', { class: 'sep' }),
      this.undoBtn,
      this.redoBtn,
      el('span', { class: 'sep' }),
      el(
        'span',
        { class: 'views', role: 'group', 'aria-label': 'View' },
        this.viewBtns.diagram,
        this.viewBtns.code
      ),
      el('span', { class: 'spacer' }),
      this.checksBadge,
      this.assistantBtn,
      exportBtn,
      this.runBtn
    );

    const grid = el('div', { class: 'grid' });
    for (const s of PALETTE) {
      const b = el(
        'button',
        {
          type: 'button',
          draggable: 'true',
          title: `${s.label}: ${s.summary}`,
          'data-type': s.type,
        },
        symbolIcon(s.type),
        el('span', { text: s.label })
      );
      b.setAttribute('aria-label', `Add ${s.label}`);
      b.onclick = () => this.canvas.place(s.type);
      b.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData(NODE_DRAG_TYPE, s.type);
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
      });
      grid.append(b);
      // Odum's interaction, a production process (ADR 0018), where the kernel's node used to be.
      if (s.type === 'consumer') grid.append(this.interactionTool());
    }
    const frame = el(
      'button',
      {
        type: 'button',
        class: 'boundary-tool',
        title: 'A labelled region of the diagram; the kernel ignores it.',
        'aria-label': 'Add boundary',
      },
      icon('frame'),
      el('span', { text: 'Boundary' })
    );
    frame.onclick = () => {
      if (!this.model) return;
      const c = this.canvas.centre();
      const { model, id } = addBoundary(this.model, { x: c.x - 160, y: c.y - 110, w: 320, h: 220 });
      this.commit({ model, label: 'Add boundary', select: { kind: 'boundary', id } });
    };
    const sensor = el(
      'button',
      {
        type: 'button',
        class: 'boundary-tool',
        draggable: 'true',
        title:
          'Odum’s sensor: reads a flow’s rate J without taking from it. Drag onto a flow, or select a flow and click.',
        'aria-label': 'Add sensor',
      },
      icon('sensor'),
      el('span', { text: 'Sensor' })
    );
    sensor.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData(SENSOR_DRAG_TYPE, 'sensor');
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
    });
    sensor.onclick = () => {
      const s = this.selection;
      if (!this.model || s?.kind !== 'edge') {
        toast('Select a flow first, or drag the sensor onto a flow.');
        return;
      }
      this.commit({ model: toggleSensor(this.model, s.id), label: `Sensor on ${s.id}` });
    };
    const transaction = el(
      'button',
      {
        type: 'button',
        class: 'boundary-tool',
        draggable: 'true',
        title:
          'Odum’s transaction: money flows against what it buys. Drag onto a flow, or select a flow and click; then add its money counter-flow.',
        'aria-label': 'Add transaction',
      },
      icon('transaction'),
      el('span', { text: 'Transaction' })
    );
    transaction.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData(TRANSACTION_DRAG_TYPE, 'transaction');
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
    });
    transaction.onclick = () => {
      const s = this.selection;
      const edge = s?.kind === 'edge' ? this.model?.edges.find((x) => x.id === s.id) : undefined;
      if (!this.model || !edge) {
        toast('Select a flow first, or drag the transaction onto a flow.');
        return;
      }
      if (transactionOf(this.model, edge)) {
        toast('That flow is already part of a transaction.');
        return;
      }
      this.commit({
        model: toggleTransaction(this.model, edge.id),
        label: `Transaction on ${edge.id}`,
      });
    };
    grid.append(frame, sensor, transaction);
    const palette = el(
      'aside',
      { class: 'palette', 'aria-label': 'Symbols' },
      el('h3', { text: 'Symbols' }),
      grid
    );

    this.canvas = document.createElement('diagram-canvas') as DiagramCanvas;
    this.inspector = document.createElement('inspector-panel') as InspectorPanel;
    this.results = document.createElement('results-panel') as ResultsPanel;
    const splitter = el('div', {
      class: 'splitter',
      role: 'separator',
      'aria-orientation': 'horizontal',
      'aria-label': 'Resize results',
    });
    this.setupSplitter(splitter);
    this.centre = el('div', { class: 'centre' }, this.canvas, splitter, this.results);
    this.assistant = document.createElement('assistant-panel') as AssistantPanel;
    this.assistant.hidden = true;
    this.assistant.runModel = (m) => this.runSummary(m);
    this.assistant.calibrate = (m, ids, iterations) => this.calibrateFor(m, ids, iterations);
    // The compiler and script worker load only when the assistant first writes a script.
    this.assistant.runEnergese = async (source, previous) =>
      (await import('../../energese-runner.ts')).runEnergese(source, previous);
    this.assistant.addEventListener('assistant-preview', (e) => {
      this.preview = (e as CustomEvent<PreviewDetail>).detail;
      this.update();
    });
    this.assistant.addEventListener('diagram-edit', (e) =>
      this.commit((e as CustomEvent<EditDetail>).detail)
    );
    this.assistant.addEventListener('assistant-close', () => this.showAssistant(false));
    this.work = el('div', { class: 'work' }, palette, this.centre, this.inspector, this.assistant);
    this.setContent(toolbar, this.work);

    for (const target of [this.canvas, this.inspector]) {
      target.addEventListener('diagram-edit', (e) =>
        this.commit((e as CustomEvent<EditDetail>).detail)
      );
      target.addEventListener('diagram-select', (e) =>
        this.select((e as CustomEvent<Selection>).detail)
      );
    }
    this.addEventListener('calibrate-request', () => this.openCalibration());
    // A fix offered by the results' solver note (issue #36): an undoable edit, then a run.
    this.results.addEventListener('run-fix', (e) => {
      const m = this.model;
      if (!m || this.running) return;
      const patch = (e as CustomEvent<Partial<StudioModel['config']>>).detail;
      const next = cloneModel(m);
      Object.assign(next.config, patch);
      const what = Object.entries(patch)
        .map(([k, v]) => `${k === 'dt' ? 'step' : k} ${v}`)
        .join(', ');
      this.commit({ model: next, label: `Run with ${what}` });
      void this.run();
    });
    this.results.addEventListener('sensitivity-request', (e) => {
      const r = this.result;
      const m = this.resultModel;
      if (!r || !m) return;
      const targets = (e as CustomEvent<string[]>).detail;
      simWorker()
        .sensitivity(m, targets)
        .then((data) => this.results.setSensitivity(r, targets, data))
        .catch((err: unknown) =>
          this.results.setSensitivity(r, targets, err instanceof Error ? err.message : String(err))
        );
    });
    this.results.addEventListener('ensemble-request', (e) => {
      const r = this.result;
      const m = this.resultModel;
      if (!r || !m) return;
      this.results.setEnsemble(r, null);
      simWorker()
        .ensemble(m, (e as CustomEvent<EnsembleOptions>).detail)
        .then((data) => this.results.setEnsemble(r, data))
        .catch((err: unknown) =>
          this.results.setEnsemble(r, err instanceof Error ? err.message : String(err))
        );
    });
    this.canvas.addEventListener('diagram-hint', (e) => toast((e as CustomEvent<string>).detail));
    this.canvas.addEventListener('diagram-rename', () => {
      this.inspector.querySelector<HTMLInputElement>('input[name="label"]')?.select();
    });
    this.results.addEventListener(
      'playback',
      (e) => (this.canvas.playback = (e as CustomEvent<Playback | null>).detail)
    );
    if (this.model) this.canvas.model = this.model;
    this.results.setRun(null, { state: 'idle' });
  }

  /** The palette's Interaction: places a process to wire up (ADR 0018). */
  private interactionTool(): HTMLButtonElement {
    const b = el(
      'button',
      {
        type: 'button',
        draggable: 'true',
        title:
          'Interaction: a production process. Wire its main input from the left and its controls in, then drag from its right port to what it makes. Or drop a symbol onto a flow.',
        'aria-label': 'Add Interaction',
        'data-type': 'process',
      },
      symbolIcon('interaction'),
      el('span', { text: 'Interaction' })
    );
    b.onclick = () => this.canvas.placeProcess();
    b.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData(PROCESS_DRAG_TYPE, 'process');
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
    });
    return b;
  }

  /**
   * Export: the model file, its Energese code, or the diagram as SVG or PNG
   * (FR-IO-001, FR-SDK-002, FR-IO-004).
   */
  private exportMenu(): HTMLElement {
    const base = () => fileNameFor(this.model ?? emptyModel()).replace(/\.gssk\.json$/, '');
    const item = (label: string, title: string, run: () => void | Promise<void>) => {
      const b = el('button', { type: 'button', role: 'menuitem', text: label, title });
      b.onclick = async () => {
        menu.open = false;
        try {
          await run();
        } catch (err) {
          toast(`Export failed: ${err instanceof Error ? err.message : String(err)}`);
        }
      };
      return b;
    };
    const svgText = () => {
      const m = this.model;
      if (!m) throw new Error('No model');
      const bg = getComputedStyle(this.canvas).backgroundColor;
      return diagramSvg(this.canvas.svgElement, m, bg);
    };
    const summary = el(
      'summary',
      { class: 'button', title: 'Export the model or the diagram' },
      icon('download'),
      el('span', { class: 'hide-narrow', text: 'Export' })
    );
    const menu = el(
      'details',
      { class: 'menu' },
      summary,
      el(
        'div',
        { class: 'menu-items', role: 'menu' },
        item(
          'Model (.gssk.json)',
          'The model file, loadable by GSSK Studio and by GSSK_Init',
          () => {
            if (this.model) downloadText(fileNameFor(this.model), serialiseModel(this.model));
          }
        ),
        item(
          'Energese code (.energese.ts)',
          'The model as Energese TypeScript; running it gives back the same model file',
          () => {
            if (this.model)
              downloadText(`${base()}.energese.ts`, toEnergese(this.model), 'text/plain');
          }
        ),
        item('Diagram (SVG)', 'The diagram as a vector picture', () =>
          downloadText(`${base()}.svg`, svgText(), 'image/svg+xml')
        ),
        item('Diagram (PNG)', 'The diagram as an image, at twice its size', async () =>
          downloadBlob(`${base()}.png`, await svgToPng(svgText()))
        )
      )
    );
    this.closeMenu = (e: Event) => {
      if (menu.open && !menu.contains(e.target as Node)) menu.open = false;
    };
    document.addEventListener('click', this.closeMenu);
    return menu;
  }

  /** Fit rates to the observations (FR-CAL-001); the result is one undoable edit. */
  private openCalibration(): void {
    const m = this.model;
    if (!m) return;
    if (hasErrors(this.issues)) {
      toast('Fix the problems listed under Checks before calibrating.');
      return;
    }
    let dlg = this.querySelector<CalibrateDialog>('calibrate-dialog');
    if (!dlg) {
      dlg = document.createElement('calibrate-dialog') as CalibrateDialog;
      this.append(dlg);
    }
    dlg.onApply = (model) => {
      this.commit({ model, label: 'Calibrate rates', by: 'calibration' });
      toast('Calibrated rates applied. Run to see the new fit; undo to go back.');
    };
    dlg.open(m);
  }

  private setupSplitter(s: HTMLElement): void {
    try {
      const h = Number(localStorage.getItem(RESULTS_H_KEY));
      if (h > 0) this.style.setProperty('--results-h', `${h}px`);
    } catch {
      // No storage: default height.
    }
    s.addEventListener('pointerdown', (e) => {
      s.setPointerCapture(e.pointerId);
      s.classList.add('active');
      const startY = e.clientY;
      const startH = this.results.getBoundingClientRect().height;
      const move = (ev: PointerEvent) => {
        const h = Math.max(120, Math.min(window.innerHeight - 220, startH - (ev.clientY - startY)));
        this.style.setProperty('--results-h', `${h}px`);
      };
      const up = () => {
        s.classList.remove('active');
        s.removeEventListener('pointermove', move);
        try {
          localStorage.setItem(
            RESULTS_H_KEY,
            String(Math.round(this.results.getBoundingClientRect().height))
          );
        } catch {
          // Not remembered.
        }
      };
      s.addEventListener('pointermove', move);
      s.addEventListener('pointerup', up, { once: true });
    });
  }

  private showAssistant(on: boolean): void {
    this.assistant.hidden = !on;
    this.assistantBtn.setAttribute('aria-pressed', String(on));
    if (on) this.assistant.querySelector<HTMLTextAreaElement>('textarea')?.focus();
  }

  /**
   * A whole run for the assistant (ADR 0016): the same worker and kernel as
   * the Run button, reported by its model hash so a reply can cite it.
   */
  private async runSummary(m: StudioModel): Promise<RunSummary> {
    const worker = simWorker();
    const { token } = await worker.begin(m);
    for (;;) {
      const p = await worker.advance(token, 120);
      if (p.done) break;
    }
    const r = await worker.finish(token);
    return {
      runId: r.manifest.modelHash.slice(0, 12),
      steps: r.manifest.steps,
      method: r.manifest.method,
      assumedInputs: r.manifest.assumedInputs,
      solverConfident: r.diagnostics.solverConfident,
      solver: explainRun(r, m).summary,
      final: Object.fromEntries(
        Object.entries(r.final).map(([k, v]) => [k, Number(v.toPrecision(6))])
      ),
    };
  }

  /** Calibration for the assistant (ADR 0016): the same worker and fit as the Calibrate dialog. */
  private async calibrateFor(m: StudioModel, edgeIds: string[], maxIterations: number) {
    const w = simWorker();
    const token = await w.calibrateBegin(m, edgeIds, maxIterations);
    try {
      for (;;) {
        const p = await w.calibrateAdvance(token, 150);
        if (p.done) break;
      }
      return await w.calibrateFinish(token);
    } catch (err) {
      await w.calibrateCancel(token);
      throw err;
    }
  }

  /** Diagram or code (FR-SDK-006). The code view, Monaco and tsrs load on first use. */
  private async setView(view: 'diagram' | 'code'): Promise<void> {
    if (view === this.view) return;
    if (view === 'code' && !this.codeView) {
      try {
        await import('../code-view/code-view.ts');
      } catch (err) {
        toast(`The code view did not load: ${err instanceof Error ? err.message : String(err)}`);
        return;
      }
      const cv = document.createElement('code-view') as CodeView;
      cv.addEventListener('diagram-edit', (e) =>
        this.commit((e as CustomEvent<EditDetail>).detail)
      );
      this.centre.prepend(cv);
      cv.model = this.model;
      this.codeView = cv;
    }
    this.view = view;
    this.viewBtns.diagram.setAttribute('aria-pressed', String(view === 'diagram'));
    this.viewBtns.code.setAttribute('aria-pressed', String(view === 'code'));
    this.work.classList.toggle('code-mode', view === 'code');
  }

  // ---- state --------------------------------------------------------------

  private commit(d: EditDetail): void {
    if (!this.model || d.model === this.model) return;
    // Any change to the model ends a preview of a proposal built on the old one.
    if (this.preview) {
      this.preview = null;
      this.assistant.endPreview();
    }
    if (!d.coalesce || d.coalesce !== this.lastCoalesce) this.history.push(this.model);
    this.lastCoalesce = d.coalesce;
    // A marked input someone else changes is theirs now (NFR-HON-002, ADR 0016).
    this.model =
      d.by === 'assistant' ? d.model : reconcileMarks(this.model, d.model, d.by ?? 'user');
    if (d.select !== undefined) this.selection = d.select;
    this.update();
    this.scheduleSave();
  }

  private select(s: Selection): void {
    // Selecting a symbol or flow packed out of sight unpacks what hides it (FR-GRP-001).
    const m = this.model;
    const ends =
      s?.kind === 'node'
        ? [s.id]
        : s?.kind === 'edge' && m
          ? (() => {
              const e = m.edges.find((x) => x.id === s.id);
              return e ? [e.origin, e.target] : [];
            })()
          : [];
    if (m && ends.length) {
      const shown = ends.reduce(revealNode, m);
      if (shown !== m) {
        this.commit({ model: shown, label: 'Unpack to show', select: s });
        return;
      }
    }
    this.selection = s;
    this.lastCoalesce = undefined;
    this.canvas.selection = s;
    this.inspector.selection = s;
  }

  private update(): void {
    const m = this.model;
    if (!m) return;
    // A selection whose target is gone (undo, delete) falls back to the model.
    this.selection = pruneSelection(m, this.selection);
    this.issues = validate(m);
    const errors = this.issues.filter((i) => i.severity === 'error').length;
    const warnings = this.issues.filter((i) => i.severity === 'warning').length;
    this.checksBadge.className = `badge hide-narrow ${errors ? 'critical' : warnings ? 'warning' : 'good'}`;
    this.checksBadge.replaceChildren(
      icon(errors || warnings ? 'alert' : 'check'),
      errors
        ? `${errors} to fix`
        : warnings
          ? `${warnings} warning${warnings > 1 ? 's' : ''}`
          : 'Checks pass'
    );
    const marks = new Map<string, Marked>();
    for (const i of this.issues) {
      if (!i.ref || i.ref.kind === 'config' || i.severity === 'info') continue;
      const m = marks.get(i.ref.id) ?? { severity: 'warning', messages: [] };
      if (i.severity === 'error') m.severity = 'error';
      m.messages.push(i.message);
      marks.set(i.ref.id, m);
    }
    this.canvas.issues = marks;
    this.canvas.selection = this.selection;
    const shown = this.preview && this.preview.base === m ? this.preview.draft : m;
    this.canvas.preview = shown === m ? null : proposedChanges(m, shown);
    this.canvas.model = shown;
    if (this.codeView) this.codeView.model = m;
    this.inspector.model = m;
    this.assistant.model = m;
    this.inspector.selection = this.selection;
    this.inspector.issues = this.issues;
    this.results.observations = m._observations ?? [];
    this.nameEl.textContent = m.metadata.name || 'Untitled model';
    this.undoBtn.disabled = !this.history.canUndo;
    this.redoBtn.disabled = !this.history.canRedo;
    this.runBtn.replaceChildren(icon(this.running ? 'x' : 'play'), this.running ? 'Cancel' : 'Run');
    this.runBtn.title = this.running ? 'Stop this run' : 'Run the model (Ctrl+Enter)';
    this.results.setRun(
      this.result,
      this.running
        ? { state: 'running' }
        : this.result
          ? { state: 'done', stale: this.changedSinceRun(m), model: this.resultModel }
          : { state: 'idle' },
      fileNameFor(m).replace(/\.gssk\.json$/, '')
    );
  }

  /** Has the model the kernel sees changed since the run? Layout and packing do not count. */
  private changedSinceRun(m: StudioModel): boolean {
    const r = this.resultModel;
    if (!r || r === m) return r === null;
    return canonicalJson(toKernelModel(r)) !== canonicalJson(toKernelModel(m));
  }

  private undo(): void {
    if (!this.model) return;
    const prev = this.history.undo(this.model);
    if (!prev) return;
    this.model = prev;
    this.lastCoalesce = undefined;
    this.update();
    this.scheduleSave();
  }

  private redo(): void {
    if (!this.model) return;
    const next = this.history.redo(this.model);
    if (!next) return;
    this.model = next;
    this.lastCoalesce = undefined;
    this.update();
    this.scheduleSave();
  }

  private scheduleSave(): void {
    this.dirty = true;
    this.savedEl.textContent = 'Saving…';
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => void this.flush(), SAVE_DELAY_MS);
  }

  private async flush(): Promise<void> {
    clearTimeout(this.saveTimer);
    if (!this.dirty || !this.model) return;
    this.dirty = false;
    try {
      await saveModel(this.modelId, this.model);
      if (!this.dirty) this.savedEl.textContent = 'Saved';
      document.title = `${this.model.metadata.name} · GSSK Studio`;
    } catch (err) {
      this.dirty = true;
      this.savedEl.textContent = 'Not saved';
      toast(`Couldn't save: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  private async run(): Promise<void> {
    const m = this.model;
    if (!m || this.running) return;
    if (hasErrors(this.issues)) {
      toast('Fix the problems listed under Checks before running.');
      this.select(null);
      return;
    }
    const run = { token: 0, cancelled: false };
    this.running = run;
    this.update();
    const worker = simWorker();
    try {
      const { token } = await worker.begin(m);
      run.token = token;
      // Chunks of ~120 ms keep progress live and make Cancel take effect quickly.
      for (;;) {
        if (run.cancelled) {
          await worker.cancel(token);
          this.running = null;
          this.update();
          toast('Run cancelled.');
          return;
        }
        const p = await worker.advance(token, 120);
        this.results.setProgress(p.step / p.steps);
        if (p.done) break;
      }
      this.result = await worker.finish(token);
      this.resultModel = m;
      this.running = null;
      this.update();
    } catch (err) {
      this.running = null;
      this.update();
      this.results.setRun(this.result, {
        state: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  private onKeyDown(e: KeyboardEvent): void {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    const t = e.target as HTMLElement;
    const typing = t.closest('input, textarea, select, .monaco-editor') !== null;
    if (e.key === 'Enter') {
      e.preventDefault();
      void this.run();
    } else if (!typing && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) this.redo();
      else this.undo();
    } else if (!typing && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      this.redo();
    } else if (e.key.toLowerCase() === 's') {
      e.preventDefault();
      void this.flush();
    } else if (!typing && ['c', 'x', 'v', 'd'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      this.clipboardKey(e.key.toLowerCase() as 'c' | 'x' | 'v' | 'd');
    }
  }

  /** Copy, cut, paste and duplicate the selected symbols and the flows between them. */
  private clipboardKey(key: 'c' | 'x' | 'v' | 'd'): void {
    const m = this.model;
    if (!m) return;
    const ids = selectedNodeIds(this.selection);
    if (key === 'c' || key === 'x' || key === 'd') {
      if (!ids.length) return;
      clipboard = copyFragment(m, ids);
      pasteCount = 0;
      // Also as text, so a fragment can go into another tab or a bug report; best effort.
      navigator.clipboard?.writeText(JSON.stringify(clipboard, null, 2)).catch(() => {});
      if (key === 'x') {
        this.commit({ model: removeSelection(m, this.selection), label: 'Cut', select: null });
        return;
      }
      if (key === 'c') {
        toast(`Copied ${ids.length} symbol${ids.length > 1 ? 's' : ''}.`);
        return;
      }
    }
    if (!clipboard || clipboard.nodes.length === 0) return;
    const off = 40 * ++pasteCount;
    const { model, ids: pasted } = pasteFragment(m, clipboard, { x: off, y: off });
    this.commit({ model, label: key === 'd' ? 'Duplicate' : 'Paste', select: selectNodes(pasted) });
  }
}

define('studio-page', StudioPage);
