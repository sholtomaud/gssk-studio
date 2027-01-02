/**
 * <studio-page>: the workbench for one model (SPEC §6–§8). It owns the model,
 * its undo history and its saving; the canvas and inspector propose edits,
 * the results panel shows runs. Runs happen in the sim worker.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { PALETTE } from '../../../model/catalogue.ts';
import { keepRecord } from '../../../model/document.ts';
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
import { blockHash, parseBlock, placeBlock } from '../../../model/blocks.ts';
import { toggleTransaction, transactionOf } from '../../../model/transactions.ts';
import { canonicalJson, toKernelModel } from '../../../model/kernel-json.ts';
import { reconcileMarks } from '../../../model/provenance.ts';
import { cloneModel, emptyModel, type StudioModel } from '../../../model/types.ts';
import { explainRun } from '../../../sim/explain.ts';
import { hasErrors, validate, type Issue } from '../../../model/validate.ts';
import { observationsInModelUnits } from '../../../model/unit-checks.ts';
import { layoutIssues, tidyLayout } from '../../../diagram/layout.ts';
import type { RunResult } from '../../../sim/run.ts';
import type { EnsembleOptions } from '../../../sim/ensemble.ts';
import { getModel, saveModel } from '../../../store/models.ts';
import { takePhotoBuild } from '../../photo-build.ts';
import { importNotes } from '../../import-notes.ts';
import { simWorker } from '../../sim-client.ts';
import { symbolIcon } from '../../symbol-icon.ts';
import { FlowPalette } from '../../flow-palette.ts';
import { findLoose } from '../../../model/flows.ts';
import { isChunkLoadError, reloadOnce } from '../../stale-build.ts';
import { downloadBlob, downloadText, el, icon, iconButton, toast } from '../../ui.ts';
import {
  diagramSvg,
  imagesWithoutFill,
  setImagesWithoutFill,
  svgToPng,
} from '../../diagram-export.ts';
import { cardFor, downloadCard, downloadCardBundle } from '../../card-export.ts';
import { archiveDialog } from '../archive-dialog/archive-dialog.ts';
import { creatorsText } from '../../../archive/plan.ts';
import { publicationList } from '../../../archive/privacy.ts';
import { cardBundle } from '../../../card/bundle.ts';
import {
  downloadCapsuleZip,
  foldersSupported,
  recordedFor,
  saveCapsuleFolder,
  type CapsuleMeta,
  type ExportRequest,
} from '../../capsule-io.ts';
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
import type { CalibrationOptions, CalibrationResult } from '../../../fit/calibrate.ts';
import '../calibrate-dialog/calibrate-dialog.ts';
import type { CalibrateDialog } from '../calibrate-dialog/calibrate-dialog.ts';
import type { AcceptanceDialog } from '../acceptance-dialog/acceptance-dialog.ts';
import type { CodeView } from '../code-view/code-view.ts';
import type { WritePane } from '../write-pane/write-pane.ts';
import '../assistant-panel/assistant-panel.ts';
import type { AssistantPanel, PreviewDetail } from '../assistant-panel/assistant-panel.ts';
import { nseFromRun } from '../../../assistant/iterate.ts';
import { proposedChanges } from '../../../model/diff.ts';
import type { RunSummary } from '../../../assistant/tools.ts';
import {
  PANE_IDS,
  PANES,
  clampSize,
  defaultLayout,
  parseLayout,
  writeLayout,
  serialiseLayout,
  setOpen,
  setPinned,
  setSize,
  toggleFocus,
  type Layout,
  type PaneId,
} from '../../panes.ts';
import style from './studio-page.css?raw';

type View = 'diagram' | 'code' | 'write';

const SAVE_DELAY_MS = 400;

/** Copied symbols, kept for the session so they paste into any model (FR-EDIT-011). */
let clipboard: Fragment | null = null;
let pasteCount = 0;
/** The results height kept before panels had a layout; read once, to carry it over. */
const RESULTS_H_KEY = 'gssk-studio-results-h';
const LAYOUT_KEY = 'gssk-studio-layout';
/** Write has a layout of its own: what is open there is not what a diagram needs (issue #179). */
const WRITE_LAYOUT_KEY = 'gssk-studio-write-layout';

/** One panel's frame: its edge tab, its body, its pin and its resize handle (issue #27). */
interface PaneFrame {
  frame: HTMLElement;
  body: HTMLElement;
  tab: HTMLButtonElement;
  pin: HTMLButtonElement;
  controls: HTMLElement;
  resizer: HTMLElement;
}

function loadLayout(write = false): Layout {
  try {
    if (write) return parseLayout(localStorage.getItem(WRITE_LAYOUT_KEY), undefined, writeLayout());
    return parseLayout(
      localStorage.getItem(LAYOUT_KEY),
      Number(localStorage.getItem(RESULTS_H_KEY)) || undefined
    );
  } catch {
    return write ? writeLayout() : defaultLayout();
  }
}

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
  /** Runs an opened capsule recorded (issue #95), kept so a re-export keeps them. */
  private recorded: RunResult[] = [];
  private capsuleMeta: CapsuleMeta | undefined;
  /** The last applied calibration and the model it produced (#58). */
  private calibration: { model: StudioModel; result: CalibrationResult } | null = null;
  /** The run in progress: its worker token (0 while starting) and whether Cancel was pressed. */
  private running: { token: number; cancelled: boolean } | null = null;

  /**
   * What the centre shows: the diagram, the model as code (FR-SDK-006), or
   * the model's paper (issue #96, ADR 0035).
   */
  private view: View = 'diagram';
  private codeView: CodeView | null = null;
  private writePane: WritePane | null = null;
  private work!: HTMLElement;
  private centre!: HTMLElement;
  private exportEl!: HTMLElement;
  /** What only changes the diagram, hidden while the paper shows. */
  private tidyBtn!: HTMLButtonElement;
  private viewBtns!: Record<View, HTMLButtonElement>;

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
  private flows!: FlowPalette;

  /** Which panels are open, pinned, and how big; kept in this browser (issue #27). */
  private layout: Layout = loadLayout();
  private readonly panes = {} as Record<PaneId, PaneFrame>;
  private readonly paneItems = {} as Record<PaneId, HTMLButtonElement>;
  /** The unpinned panel open over the canvas, if any. */
  private peeking: PaneId | null = null;

  private readonly onKey = (e: KeyboardEvent) => this.onKeyDown(e);
  private readonly onUnload = () => void this.flush();
  private readonly menus: HTMLDetailsElement[] = [];
  private readonly closeMenus = (e: Event) => {
    for (const m of this.menus) if (m.open && !m.contains(e.target as Node)) m.open = false;
  };
  /** A click in the paper, which is a page of its own, is heard only as the focus leaving. */
  private readonly onBlur = () => {
    if (document.activeElement instanceof HTMLIFrameElement)
      for (const m of this.menus) m.open = false;
  };

  constructor() {
    super('', style);
  }

  override init(): void {
    this.modelId = this.params.id ?? '';
    document.addEventListener('keydown', this.onKey);
    document.addEventListener('click', this.closeMenus);
    window.addEventListener('pagehide', this.onUnload);
    window.addEventListener('blur', this.onBlur);
    void this.load();
  }

  override destroy(): void {
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('pagehide', this.onUnload);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('click', this.closeMenus);
    if (this.running) this.running.cancelled = true;
    this.codeView?.dispose();
    this.codeView = null;
    this.writePane?.flush();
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
    const rec = recordedFor(this.modelId);
    if (rec) {
      // An opened capsule shows its latest recorded run, checked against the model on import.
      this.recorded = rec.runs;
      this.capsuleMeta = rec.meta;
      this.result = rec.runs.at(-1) ?? null;
      this.resultModel = this.result ? saved.model : null;
    }
    this.update();
    document.title = `${saved.model.metadata.name} · GSSK Studio`;
    // Opened by "Build from photos" on the Validate page (FR-VAL-011): send the case's photos.
    const photoCase = takePhotoBuild(this.modelId);
    if (photoCase) {
      this.reveal('assistant');
      void this.assistant.buildFromPhotos(photoCase);
    }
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
    this.tidyBtn = iconButton(
      'tidy',
      'Tidy diagram: sources left, sinks below, flows clear of symbols (the selection, if several are selected)'
    );
    this.tidyBtn.onclick = () => this.tidy();
    this.checksBadge = el('span', { class: 'badge hide-narrow' });
    const viewBtn = (view: View, label: string, title: string) => {
      const b = el('button', { type: 'button', text: label, title, 'aria-pressed': 'false' });
      b.onclick = () => void this.setView(view);
      return b;
    };
    this.viewBtns = {
      diagram: viewBtn('diagram', 'Diagram', 'Draw the model'),
      code: viewBtn('code', 'Code', 'The model as Energese TypeScript'),
      write: viewBtn(
        'write',
        'Write',
        'Write a paper about the model, in LaTeX, and download it as a PDF'
      ),
    };
    this.viewBtns.diagram.setAttribute('aria-pressed', 'true');
    const exportBtn = (this.exportEl = this.exportMenu());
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
    this.assistantBtn.onclick = () => this.togglePane('assistant');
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
      this.tidyBtn,
      el('span', { class: 'sep' }),
      el(
        'span',
        { class: 'views', role: 'group', 'aria-label': 'View' },
        this.viewBtns.diagram,
        this.viewBtns.code,
        this.viewBtns.write
      ),
      el('span', { class: 'spacer' }),
      this.checksBadge,
      this.panelsMenu(),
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
    // Building blocks (ADR 0017): place a block file as a packed group with fresh ids.
    const blockFile = el('input', {
      type: 'file',
      accept: '.json,application/json',
      hidden: '',
      name: 'block-file',
    }) as HTMLInputElement;
    blockFile.onchange = async () => {
      const f = blockFile.files?.[0];
      blockFile.value = '';
      if (!f || !this.model) return;
      try {
        const { block, notes } = parseBlock(await f.text());
        const { model, groupId } = placeBlock(
          this.model,
          block,
          this.canvas.centre(),
          await blockHash(block)
        );
        this.commit({
          model,
          label: `Place block ${block.name}`,
          select: { kind: 'group', id: groupId },
        });
        toast(`Placed ${block.name} ${block.version}.${notes.length ? ` ${notes.join(' ')}` : ''}`);
      } catch (err) {
        toast(`Could not place that block: ${err instanceof Error ? err.message : String(err)}`);
      }
    };
    const blockTool = el(
      'button',
      {
        type: 'button',
        class: 'boundary-tool',
        title: 'Place a building block from a .gssk-block.json file, as a packed group.',
        'aria-label': 'Place block',
      },
      icon('block'),
      el('span', { text: 'Block' })
    );
    blockTool.onclick = () => blockFile.click();
    grid.append(frame, sensor, transaction, blockTool, blockFile);
    // Flow types (FR-EDIT-017): a click places a loose flow; a drop onto a flow sets its type.
    this.flows = new FlowPalette({
      model: () => this.model,
      use: (type) => this.canvas.placeFlowType(type),
      commit: (model, label) => this.commit({ model, label }),
    });
    const palette = el(
      'aside',
      { class: 'palette', 'aria-label': 'Symbols' },
      grid,
      this.flows.element
    );

    this.canvas = document.createElement('diagram-canvas') as DiagramCanvas;
    this.inspector = document.createElement('inspector-panel') as InspectorPanel;
    this.results = document.createElement('results-panel') as ResultsPanel;
    this.assistant = document.createElement('assistant-panel') as AssistantPanel;
    const frames = {
      palette: this.paneFrame('palette', palette, true),
      results: this.paneFrame('results', this.results, false),
      inspector: this.paneFrame('inspector', this.inspector, true),
      assistant: this.paneFrame('assistant', this.assistant, false),
    };
    this.centre = el('div', { class: 'centre' }, this.canvas, frames.results);
    this.assistant.runModel = (m) => this.runSummary(m);
    this.assistant.runSeries = (m) => this.runFor(m);
    this.assistant.calibrate = (m, ids, iterations) => this.calibrateFor(m, ids, iterations);
    // The iterate loop's fit criteria (issue #60): the kernel's run against each observation series.
    this.assistant.fitModel = async (m) => nseFromRun(m, await this.runFor(m));
    this.assistant.forecast = async (m, ids, calibration, options) =>
      simWorker().forecast(await this.calibrateFor(m, ids, 40, calibration), options);
    // The compiler and script worker load only when the assistant first writes a script.
    this.assistant.runEnergese = async (source, previous) =>
      (await this.lazy(() => import('../../energese-runner.ts'))).runEnergese(source, previous);
    this.assistant.addEventListener('assistant-preview', (e) => {
      this.preview = (e as CustomEvent<PreviewDetail>).detail;
      this.update();
    });
    this.assistant.addEventListener('diagram-edit', (e) =>
      this.commit((e as CustomEvent<EditDetail>).detail)
    );
    this.work = el(
      'div',
      { class: 'work' },
      frames.palette,
      this.centre,
      frames.inspector,
      frames.assistant
    );
    this.setContent(toolbar, this.work);
    // The results and assistant panels have headers of their own; their controls go there.
    for (const id of ['results', 'assistant'] as const) {
      const host = this.panes[id].body.querySelector(':scope > * > header');
      (host ?? this.panes[id].body).append(this.panes[id].controls);
    }
    // Using the canvas closes an unpinned panel shown over it.
    this.canvas.addEventListener('pointerdown', () => this.peek(null));
    this.canvas.addEventListener('focusin', () => this.peek(null));
    this.renderLayout();

    for (const target of [this.canvas, this.inspector]) {
      target.addEventListener('diagram-edit', (e) =>
        this.commit((e as CustomEvent<EditDetail>).detail)
      );
      target.addEventListener('diagram-select', (e) =>
        this.select((e as CustomEvent<Selection>).detail)
      );
    }
    // The results panel's Metrics view defines metrics on the model (issue #67).
    this.results.addEventListener('diagram-edit', (e) => {
      e.stopPropagation();
      this.commit((e as CustomEvent<EditDetail>).detail);
    });
    this.addEventListener('calibrate-request', () => this.openCalibration());
    this.addEventListener('acceptance-request', () => void this.openAcceptance());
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
      // On the worker pool (#59): one rate per task, the same answer as one worker.
      import('../../sim-pool.ts')
        .then(({ simPool }) =>
          import('../../../sim/pooled.ts').then((p) => p.pooledSensitivity(simPool(), m, targets))
        )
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
      const opts = (e as CustomEvent<EnsembleOptions>).detail;
      // On the worker pool (#59), in seeded chunks: the same band on 1 worker or 8.
      import('../../sim-pool.ts')
        .then(({ simPool }) =>
          import('../../../sim/pooled.ts').then((p) => p.pooledEnsemble(simPool(), m, opts))
        )
        .then((data) => this.results.setEnsemble(r, data))
        .catch((err: unknown) =>
          this.results.setEnsemble(r, err instanceof Error ? err.message : String(err))
        );
    });
    this.canvas.addEventListener('diagram-hint', (e) => toast((e as CustomEvent<string>).detail));
    this.canvas.addEventListener('diagram-rename', () => {
      // Renaming needs the inspector: show it, over the canvas if it is unpinned.
      this.reveal('inspector');
      this.inspector.querySelector<HTMLInputElement>('input[name="label"]')?.select();
    });
    this.results.addEventListener('playback', (e) => {
      const p = (e as CustomEvent<Playback | null>).detail;
      this.canvas.playback = p;
      this.inspector.playback = p;
    });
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
    const capsuleRequest = (): ExportRequest => {
      const m = this.model;
      if (!m) throw new Error('No model');
      let energese: string | undefined;
      try {
        energese = toEnergese(m);
      } catch {
        energese = undefined;
      }
      const current = this.result && !this.changedSinceRun(m) ? [this.result] : [];
      return {
        model: m,
        runs: [...this.recorded, ...current],
        ...(this.capsuleMeta ? { meta: this.capsuleMeta } : {}),
        ...(energese !== undefined ? { energese } : {}),
        diagramSvg: svgText(),
      };
    };
    const cardRuns = () =>
      this.model && this.result && !this.changedSinceRun(this.model) ? [this.result] : [];
    const code = () => {
      try {
        return this.model ? toEnergese(this.model) : undefined;
      } catch {
        return undefined;
      }
    };
    const noFill = el('input', { type: 'checkbox', role: 'menuitemcheckbox' });
    noFill.onchange = () => {
      setImagesWithoutFill(noFill.checked);
      if (this.view === 'write') this.writePane?.refreshDiagram();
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
        item(
          'Capsule (.zip)',
          'The model, its code, data, runs, figures and fit tables, each file with its SHA-256 (issue #95)',
          async () => {
            const n = await downloadCapsuleZip(capsuleRequest());
            toast(`Capsule exported: ${n} files, each listed with its SHA-256 in capsule.json.`);
          }
        ),
        foldersSupported()
          ? item(
              'Capsule (folder)…',
              'Write the capsule into a folder you choose, one file per part',
              async () => {
                if (await saveCapsuleFolder(capsuleRequest()))
                  toast('Capsule written to the folder.');
              }
            )
          : null,
        item(
          'Model card (Markdown)',
          'What the model is, where every input came from, how well it fits, and its limits (issue #65)',
          () => (this.model ? downloadCard(this.model, cardRuns(), 'md') : undefined)
        ),
        item('Model card (HTML)', 'The model card as a printable page', () =>
          this.model ? downloadCard(this.model, cardRuns(), 'html') : undefined
        ),
        item(
          'Model card bundle (.zip)',
          'The model, its card, and its Energese code; observed data left out',
          () => (this.model ? downloadCardBundle(this.model, cardRuns(), false, code()) : undefined)
        ),
        item(
          'Model card bundle with data (.zip)',
          'As above, with the observed data: only if you may share it',
          () => (this.model ? downloadCardBundle(this.model, cardRuns(), true, code()) : undefined)
        ),
        item(
          'Archive to Zenodo…',
          'Check the model against the archiving rules, then upload it as a draft you publish on Zenodo (issue #69)',
          () => {
            const m = this.model;
            if (!m) return;
            const calibration = this.acceptanceCalibration();
            const enc = new TextEncoder();
            archiveDialog().open({
              card: (authors, licence) =>
                cardFor(m, cardRuns(), {
                  authors,
                  ...(licence ? { licence } : {}),
                  ...(calibration ? { calibration } : {}),
                }),
              issues: this.issues,
              files: (card, includeData) =>
                cardBundle(m, card, {
                  includeData,
                  ...(code() ? { energese: code()! } : {}),
                }).map((f) => ({ name: f.name, bytes: f.bytes ?? enc.encode(f.text ?? '') })),
              items: (files) =>
                publicationList(
                  m,
                  files.map((f) => ({ name: f.name, bytes: f.bytes.length }))
                ),
              creators: creatorsText(this.capsuleMeta?.authors ?? []),
              licence: this.capsuleMeta?.licence ?? '',
              studio: { repo: 'https://github.com/sholtomaud/gssk-studio' },
            });
          }
        ),
        item('Diagram (SVG)', 'The diagram as a vector picture', () =>
          downloadText(`${base()}.svg`, svgText(), 'image/svg+xml')
        ),
        item('Diagram (PNG)', 'The diagram as an image, at twice its size', async () =>
          downloadBlob(`${base()}.png`, await svgToPng(svgText()))
        ),
        el(
          'label',
          {
            title:
              'Draw empty symbols in pictures of the diagram: no level fill, gauge or background colour',
          },
          noFill,
          'No colour fill'
        )
      )
    );
    // The Write pane changes the same choice.
    menu.addEventListener('toggle', () => (noFill.checked = imagesWithoutFill()));
    this.menus.push(menu);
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
    dlg.onApply = (model, onlyRates, result) => {
      this.commit({ model, label: 'Calibrate', by: 'calibration' });
      // Kept for the acceptance criteria on identifiability and parsimony (#58).
      this.calibration = result ? { model, result } : null;
      toast(
        `Calibrated ${onlyRates ? 'rates' : 'values'} applied. Run to see the new fit; undo to go back.`
      );
    };
    dlg.open(m);
  }

  /**
   * The acceptance criteria (#58, ADR 0037), evaluated against the current run
   * and the last applied calibration while that is still the model's.
   */
  private async openAcceptance(): Promise<void> {
    const m = this.model;
    if (!m) return;
    await import('../acceptance-dialog/acceptance-dialog.ts');
    let dlg = this.querySelector<AcceptanceDialog>('acceptance-dialog');
    if (!dlg) {
      dlg = document.createElement('acceptance-dialog') as AcceptanceDialog;
      this.append(dlg);
    }
    dlg.onChange = (model, label) => this.commit({ model, label });
    dlg.open(m, this.acceptanceRun(), this.acceptanceCalibration());
  }

  /** The run the criteria are judged on: only one made from the current model. */
  private acceptanceRun(): RunResult | null {
    const m = this.model;
    const r = this.result;
    if (!m || !r || !this.resultModel) return null;
    return this.changedSinceRun(m) ? null : r;
  }

  private acceptanceCalibration(): CalibrationResult | null {
    const c = this.calibration;
    if (!c || !this.model) return null;
    const same =
      c.model === this.model ||
      canonicalJson(toKernelModel(c.model)) === canonicalJson(toKernelModel(this.model));
    return same ? c.result : null;
  }

  private refreshAcceptance(): void {
    const dlg = this.querySelector<AcceptanceDialog>('acceptance-dialog');
    if (dlg?.isOpen && this.model)
      dlg.update(this.model, this.acceptanceRun(), this.acceptanceCalibration());
  }

  // ---- panels (issue #27) ---------------------------------------------------

  /**
   * A panel in its frame: a thin edge tab, shown while it is unpinned, and a
   * body holding the panel, its pin and close controls (in a head of their
   * own when `ownHead`, else placed in the panel's header once it renders),
   * and a resize handle on its inner edge.
   */
  private paneFrame(id: PaneId, content: HTMLElement, ownHead: boolean): HTMLElement {
    const { label, side } = PANES[id];
    const pin = iconButton('pin', `Pin ${label}`, 'ghost icon pane-pin');
    pin.onclick = () => {
      const pinned = !this.layout.panes[id].pinned;
      this.setLayout(setPinned(this.layout, id, pinned));
      // Unpinning from inside the panel leaves it showing until the canvas is used.
      this.peek(pinned ? null : id);
      if (!pinned) pin.focus();
    };
    const close = iconButton('x', `Close ${label}`, 'ghost icon pane-close');
    close.onclick = () => {
      this.setLayout(setOpen(this.layout, id, false));
      this.canvas.querySelector<HTMLElement>('[tabindex]')?.focus();
    };
    const controls = el('span', { class: 'pane-controls' }, pin, close);
    const tab = el(
      'button',
      {
        type: 'button',
        class: 'pane-tab',
        'aria-label': `Show ${label}`,
        title: `Show ${label} over the canvas`,
        'aria-expanded': 'false',
      },
      el('span', { text: label })
    );
    tab.onclick = () => this.peek(this.peeking === id ? null : id);
    const resizer = el('div', {
      class: 'resizer',
      role: 'separator',
      tabindex: '0',
      'aria-orientation': side === 'bottom' ? 'horizontal' : 'vertical',
      'aria-label': `Resize ${label}`,
      'aria-valuemin': String(PANES[id].min),
      'aria-valuemax': String(PANES[id].max),
      title: `Drag to resize ${label}`,
    });
    this.setupResizer(id, resizer);
    const body = el('div', { class: 'pane-body' });
    if (ownHead)
      body.append(el('div', { class: 'pane-head' }, el('h3', { text: label }), controls));
    body.append(content, resizer);
    body.addEventListener('focusout', (e) => {
      // Tabbing out of a panel shown over the canvas closes it.
      const to = (e as FocusEvent).relatedTarget as Node | null;
      if (this.peeking === id && to && !frame.contains(to)) this.peek(null);
    });
    const frame = el('div', { class: 'pane', 'data-pane': id, 'data-side': side }, tab, body);
    this.panes[id] = { frame, body, tab, pin, controls, resizer };
    return frame;
  }

  /** Drag, or arrow keys, on a panel's inner edge; the size is kept when the drag ends. */
  private setupResizer(id: PaneId, r: HTMLElement): void {
    const side = PANES[id].side;
    const frameOf = () => this.panes[id].frame;
    const sign = side === 'left' ? 1 : -1;
    const limit = (size: number) =>
      side === 'bottom' ? Math.min(size, Math.max(PANES[id].min, window.innerHeight - 220)) : size;
    r.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      r.setPointerCapture(e.pointerId);
      r.classList.add('active');
      const start = side === 'bottom' ? e.clientY : e.clientX;
      const rect = this.panes[id].body.getBoundingClientRect();
      const startSize = side === 'bottom' ? rect.height : rect.width;
      let size = startSize;
      const move = (ev: PointerEvent) => {
        const at = side === 'bottom' ? ev.clientY : ev.clientX;
        size = limit(clampSize(id, startSize + sign * (at - start)));
        frameOf().style.setProperty('--pane-size', `${size}px`);
      };
      const up = () => {
        r.classList.remove('active');
        r.removeEventListener('pointermove', move);
        this.setLayout(setSize(this.layout, id, size));
      };
      r.addEventListener('pointermove', move);
      r.addEventListener('pointerup', up, { once: true });
    });
    r.addEventListener('keydown', (e) => {
      const keys: Record<string, number> =
        side === 'bottom' ? { ArrowUp: 1, ArrowDown: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
      const d = keys[e.key];
      if (!d) return;
      e.preventDefault();
      e.stopPropagation();
      const step = e.shiftKey ? 64 : 16;
      const grow = side === 'bottom' ? d : d * sign;
      this.setLayout(setSize(this.layout, id, limit(this.layout.panes[id].size + grow * step)));
    });
  }

  /** The toolbar's Panels menu: show or hide each panel, Focus canvas, reset. */
  private panelsMenu(): HTMLElement {
    const items: HTMLElement[] = [];
    for (const id of PANE_IDS) {
      const b = el('button', {
        type: 'button',
        role: 'menuitemcheckbox',
        'aria-checked': 'false',
        text: PANES[id].label,
      });
      b.onclick = () => {
        menu.open = false;
        this.togglePane(id);
      };
      this.paneItems[id] = b;
      items.push(b);
    }
    const focus = el('button', {
      type: 'button',
      role: 'menuitem',
      text: 'Focus canvas (F)',
      title: 'Hide every panel; again to bring them back (F or Ctrl+.)',
    });
    focus.onclick = () => {
      menu.open = false;
      this.setLayout(toggleFocus(this.layout));
    };
    const reset = el('button', {
      type: 'button',
      role: 'menuitem',
      text: 'Reset layout',
      title: 'Every panel back where and how big it started',
    });
    reset.onclick = () => {
      menu.open = false;
      this.setLayout(this.view === 'write' ? writeLayout() : defaultLayout());
    };
    const menu = el(
      'details',
      { class: 'menu panels-menu' },
      el(
        'summary',
        { class: 'button', title: 'Show, hide and pin the panels around the canvas' },
        icon('panels'),
        el('span', { class: 'hide-narrow', text: 'Panels' })
      ),
      el(
        'div',
        { class: 'menu-items', role: 'menu', 'aria-label': 'Panels' },
        ...items,
        el('hr', {}),
        focus,
        reset
      )
    );
    this.menus.push(menu);
    return menu;
  }

  /** Open a closed panel (showing it over the canvas if unpinned), or close an open one. */
  private togglePane(id: PaneId): void {
    if (this.layout.panes[id].open) {
      this.setLayout(setOpen(this.layout, id, false));
      return;
    }
    this.reveal(id);
    if (id === 'assistant') this.assistant.querySelector<HTMLTextAreaElement>('textarea')?.focus();
  }

  /** Make a panel visible: open it, and show it over the canvas if it is unpinned. */
  private reveal(id: PaneId): void {
    this.setLayout(setOpen(this.layout, id, true));
    if (!this.layout.panes[id].pinned) this.peek(id);
  }

  /** Show one unpinned panel over the canvas, or none. */
  private peek(id: PaneId | null): void {
    if (id && (!this.layout.panes[id].open || this.layout.panes[id].pinned)) id = null;
    if (id === this.peeking) return;
    this.peeking = id;
    this.renderLayout();
  }

  private setLayout(l: Layout): void {
    this.layout = l;
    try {
      localStorage.setItem(
        this.view === 'write' ? WRITE_LAYOUT_KEY : LAYOUT_KEY,
        serialiseLayout(l)
      );
    } catch {
      // Not remembered.
    }
    this.renderLayout();
  }

  private renderLayout(): void {
    const l = this.layout;
    if (this.peeking && (!l.panes[this.peeking].open || l.panes[this.peeking].pinned))
      this.peeking = null;
    for (const id of PANE_IDS) {
      const p = this.panes[id];
      if (!p) continue;
      const s = l.panes[id];
      p.frame.hidden = !s.open;
      p.frame.classList.toggle('unpinned', !s.pinned);
      p.frame.classList.toggle('peek', this.peeking === id);
      p.frame.style.setProperty('--pane-size', `${s.size}px`);
      p.pin.setAttribute('aria-pressed', String(s.pinned));
      p.pin.title = s.pinned
        ? `Unpin ${PANES[id].label}: fold it to a tab at the edge`
        : `Pin ${PANES[id].label}: keep it open beside the canvas`;
      p.tab.setAttribute('aria-expanded', String(this.peeking === id));
      p.resizer.setAttribute('aria-valuenow', String(s.size));
      this.paneItems[id]?.setAttribute('aria-checked', String(s.open));
    }
    this.assistantBtn?.setAttribute('aria-pressed', String(l.panes.assistant.open));
  }

  /**
   * A whole run for the assistant (ADR 0016): the same worker and kernel as
   * the Run button, reported by its model hash so a reply can cite it.
   */
  /** A whole run on the worker, for the assistant. */
  private async runFor(m: StudioModel) {
    const worker = simWorker();
    const { token } = await worker.begin(m);
    for (;;) {
      const p = await worker.advance(token, 120);
      if (p.done) break;
    }
    return worker.finish(token);
  }

  private async runSummary(m: StudioModel): Promise<RunSummary> {
    const r = await this.runFor(m);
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
  private async calibrateFor(
    m: StudioModel,
    edgeIds: string[],
    maxIterations: number,
    options: CalibrationOptions = {}
  ) {
    const w = simWorker();
    const token = await w.calibrateBegin(m, edgeIds, maxIterations, options);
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

  /**
   * Diagram, code (FR-SDK-006) or the paper (issue #96). The code view
   * (Monaco and tsrs) and the Write pane (latex-emulator) load on first use.
   */
  private async setView(view: View): Promise<void> {
    if (view === this.view) return;
    if (view === 'write' && !this.writePane) {
      try {
        await this.lazy(async () => {
          const { loadEmulator } = await import('../write-pane/write-pane.ts');
          await loadEmulator();
        });
      } catch (err) {
        toast(`The Write pane did not load: ${err instanceof Error ? err.message : String(err)}`);
        return;
      }
      const wp = document.createElement('write-pane') as WritePane;
      wp.addEventListener('diagram-edit', (e) => {
        this.commit((e as CustomEvent<EditDetail>).detail);
        // The app's last word can arrive after this page was left: save it now.
        if (!this.isConnected) void this.flush();
      });
      wp.paperId = this.modelId;
      wp.drawDiagram = () => this.paperDiagram();
      wp.addEventListener('open-diagram', () => void this.setView('diagram'));
      wp.model = this.model;
      wp.result = this.result;
      this.centre.prepend(wp);
      this.exportEl.before(wp.menu);
      this.menus.push(wp.menu);
      this.writePane = wp;
    }
    if (this.view === 'write') this.writePane?.flush();
    if (view === 'code' && !this.codeView) {
      try {
        await this.lazy(() => import('../code-view/code-view.ts'));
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
    const was = this.view;
    this.view = view;
    for (const [v, b] of Object.entries(this.viewBtns))
      b.setAttribute('aria-pressed', String(v === view));
    this.work.classList.toggle('code-mode', view === 'code');
    this.work.classList.toggle('write-mode', view === 'write');
    // The Write pane has an assistant of its own: one at a time (ADR 0055).
    this.assistantBtn.hidden = view === 'write';
    this.paneItems.assistant.hidden = view === 'write';
    this.paneItems.palette.hidden = view === 'write';
    this.tidyBtn.hidden = view === 'write';
    if (this.writePane) this.writePane.menu.hidden = view !== 'write';
    if ((was === 'write') !== (view === 'write')) {
      this.peeking = null;
      this.layout = loadLayout(view === 'write');
      this.renderLayout();
    }
    if (view === 'write') this.writePane?.refreshDiagram();
  }

  /** The diagram as the paper's figure, or null while the canvas shows a proposal instead. */
  private paperDiagram(): string | null {
    const m = this.model;
    if (!m || this.canvas.model !== m) return null;
    return this.canvas.still(() => diagramSvg(this.canvas.svgElement, m, '#ffffff'));
  }

  // ---- state --------------------------------------------------------------

  private commit(d: EditDetail): void {
    if (!this.model || d.model === this.model) return;
    // Any change to the model ends a preview of a proposal built on the old one.
    if (this.preview) {
      this.preview = null;
      this.assistant.endPreview();
    }
    if (!d.record) {
      if (!d.coalesce || d.coalesce !== this.lastCoalesce) this.history.push(this.model);
      this.lastCoalesce = d.coalesce;
    }
    // A marked input someone else changes is theirs now (NFR-HON-002, ADR 0016).
    this.model =
      d.by === 'assistant' ? d.model : reconcileMarks(this.model, d.model, d.by ?? 'user');
    if (d.select !== undefined) this.selection = d.select;
    this.update();
    this.scheduleSave();
  }

  private select(s: Selection): void {
    const m = this.model;
    // A check names a loose flow as a flow (FR-EDIT-017).
    if (s?.kind === 'edge' && m && findLoose(m, s.id)) s = { kind: 'flow', id: s.id };
    // Selecting a symbol or flow packed out of sight unpacks what hides it (FR-GRP-001).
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

  /** Tidy the diagram in the energese style (issue #31): the selected symbols, or all of it. */
  private tidy(): void {
    const m = this.model;
    if (!m) return;
    const s = this.selection;
    const ids = s?.kind === 'nodes' ? s.ids : undefined;
    const next = tidyLayout(m, ids ? { ids } : {});
    if (JSON.stringify(next) === JSON.stringify(m)) {
      toast('Already tidy.');
      return;
    }
    this.commit({ model: next, label: ids ? `Tidy ${ids.length} symbols` : 'Tidy diagram' });
  }

  private update(): void {
    const m = this.model;
    if (!m) return;
    // A selection whose target is gone (undo, delete) falls back to the model.
    this.selection = pruneSelection(m, this.selection);
    this.issues = [...validate(m), ...layoutIssues(m)];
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
    this.flows.refresh();
    const p = this.preview && this.preview.base === m ? this.preview : null;
    const shown = p ? p.draft : m;
    this.canvas.preview =
      !p || shown === m
        ? null
        : {
            ...proposedChanges(m, shown),
            base: m,
            ...(p.recent ? { recent: p.recent } : {}),
            ...(p.highlight ? { highlight: p.highlight } : {}),
          };
    this.canvas.model = shown;
    if (this.codeView) this.codeView.model = m;
    if (this.writePane) {
      this.writePane.model = m;
      this.writePane.result = this.result;
    }
    this.inspector.model = m;
    this.assistant.model = m;
    this.inspector.selection = this.selection;
    this.inspector.issues = this.issues;
    // In their targets' units (issue #62), as calibration compares them.
    this.results.observations = observationsInModelUnits(m);
    this.results.moneyModel = m;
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
    this.refreshAcceptance();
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
    this.model = keepRecord(this.model, prev);
    this.lastCoalesce = undefined;
    this.update();
    this.scheduleSave();
  }

  private redo(): void {
    if (!this.model) return;
    const next = this.history.redo(this.model);
    if (!next) return;
    this.model = keepRecord(this.model, next);
    this.lastCoalesce = undefined;
    this.update();
    this.scheduleSave();
  }

  /**
   * Loads a lazy chunk. If this page is from an older deploy, the chunk is gone: save, then
   * reload once to pick up the new build (see stale-build.ts).
   */
  private async lazy<T>(load: () => Promise<T>): Promise<T> {
    try {
      return await load();
    } catch (err) {
      if (!isChunkLoadError(err)) throw err;
      await this.flush();
      if (!this.dirty) {
        const reload = () => location.reload();
        if (reloadOnce({ storage: sessionStorage, reload })) {
          toast('GSSK Studio was updated. Reloading…');
          return new Promise<T>(() => {});
        }
      }
      throw err;
    }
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
      // The results panel, which says so, starts closed in Write.
      if (!this.layout.panes.results.open)
        toast(`The run failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  private onKeyDown(e: KeyboardEvent): void {
    const mod = e.ctrlKey || e.metaKey;
    const t = e.target as HTMLElement;
    const typing =
      t.closest?.('input, textarea, select, [contenteditable], .monaco-editor') != null;
    if (e.key === 'Escape' && this.peeking) {
      const id = this.peeking;
      this.peek(null);
      this.panes[id].tab.focus();
      return;
    }
    // Focus canvas: F, or Ctrl/⌘ + . (issue #27).
    if (
      (!mod &&
        !e.altKey &&
        !typing &&
        e.key.toLowerCase() === 'f' &&
        !t.closest?.('dialog') &&
        !e.defaultPrevented) ||
      (mod && e.key === '.')
    ) {
      e.preventDefault();
      this.setLayout(toggleFocus(this.layout));
      return;
    }
    if (!mod) return;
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
