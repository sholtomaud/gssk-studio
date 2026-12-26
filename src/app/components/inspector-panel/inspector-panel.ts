/**
 * <inspector-panel>: properties of the selection, or of the model when
 * nothing is selected, and the model's checks (SPEC §6.4, FR-VAL-001). Edits
 * go out as `diagram-edit` events, like the canvas's, so the studio screen
 * owns history and saving.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { rollupSection } from '../../rollup-section.ts';
import { DataBindingSection } from '../data-binding-section/data-binding-section.ts';
import { logicFor, symbolFor } from '../../../model/catalogue.ts';
import {
  findEdge,
  findNode,
  removeSelection,
  renameNode,
  updateBoundary,
  updateEdge,
  updateNode,
  alignNodes,
  distributeNodes,
  selectionKey,
  selectNodes,
  toggleSensor,
  type Alignment,
  type Selection,
} from '../../../model/ops.ts';
import {
  childGroups,
  diagramView,
  findGroup,
  groupNodes,
  groupOfNode,
  nodesIn,
  renameGroup,
  revealNode,
  setCollapsed,
  ungroup,
  type End,
} from '../../../model/groups.ts';
import {
  addCarrier,
  CARRIER_PRESETS,
  COICOP_DIVISIONS,
  conservedOf,
  currencies,
  currencyName,
  findCarrier,
  flowCarrierId,
  isCoicop,
  kindOf,
  kindOfCarrierId,
  kindOfUnit,
  removeCarrier,
  renameCarrier,
  unitOf,
  updateCarrier,
} from '../../../model/carriers.ts';
import {
  addRate,
  COINS,
  confirmFlowMoney,
  CRYPTO_TYPE,
  describeRate,
  FIAT_TYPE,
  importRates,
  isMoneyCode,
  modelCurrency,
  moneyCode,
  moneyDoubt,
  moneyName,
  moneyOf,
  parseRatesCsv,
  rateProblems,
  rates,
  removeRate,
  setFlowMoney,
  setModelCurrency,
  updateRate,
} from '../../../model/money.ts';
import { setFlowType } from '../../../model/flows.ts';
import {
  controlBend,
  hasControlLine,
  setControlBend,
  type ControlLine,
} from '../../../model/control-lines.ts';
import {
  addCounterFlow,
  impliedPrice,
  partnerOf,
  priceUnit,
  toggleTransaction,
  transactionOf,
  updateTransaction,
} from '../../../model/transactions.ts';
import {
  addTariff,
  billedTransactions,
  blocksText,
  changesText,
  parseBlocksText,
  parseChangesText,
  removeTariff,
  setBilling,
  tariffsOf,
  updateTariff,
} from '../../../model/billing.ts';
import {
  canForceNode,
  defaultForcing,
  describeForcing,
  evaluateForcing,
  WAVEFORM_INFO,
} from '../../../model/forcing.ts';
import { convertBlocker, convertFlowForcing } from '../../../model/flow-forcing.ts';
import {
  CAPACITY_KINDS,
  CAPACITY_LABELS,
  defaultSpillK,
  overflowsOf,
  type CapacityKind,
} from '../../../model/capacity.ts';
import {
  CARRIER_KINDS,
  cloneModel,
  type Carrier,
  type CarrierKind,
  EDGE_LOGICS,
  WAVEFORMS,
  METHODS,
  NODE_TYPES,
  type EdgeLogic,
  type Forcing,
  type LooseFlow,
  type Method,
  type ModelEdge,
  type ModelNode,
  type NodeType,
  type Process,
  type StudioModel,
  type Waveform,
  controlsOf,
  type Billing,
  type Tariff,
} from '../../../model/types.ts';
import type { Issue } from '../../../model/validate.ts';
import { checkInteraction, MECHANISMS } from '../../../model/interactions/check.ts';
import { setMechanism } from '../../../model/processes.ts';
import {
  type BranchMode,
  type EmergyClass,
  MECHANISM_CLASSES,
  type MechanismClass,
} from '../../../model/types.ts';
import { emergyInUse } from '../../../model/emergy/model.ts';
import { presetSource, TRANSFORMITY_PRESETS } from '../../../model/emergy/transformities.ts';
import { TIME_UNITS, timeUnitOf } from '../../../model/units.ts';
import { symbolIcon } from '../../symbol-icon.ts';
import { findLoose, looseGaps } from '../../../model/flows.ts';
import { downloadText, el, formatNumber, icon, iconButton, svg, toast } from '../../ui.ts';
import {
  blockFileName,
  blockFromGroup,
  serialiseBlock,
  sourceCounts,
  TRUST_TEXT,
} from '../../../model/blocks.ts';
import { slugify } from '../../../model/ids.ts';
import '../readings-dialog/readings-dialog.ts';
import type { ReadingsDialog } from '../readings-dialog/readings-dialog.ts';
import '../experiment-section/experiment-section.ts';
import type { ExperimentSection } from '../experiment-section/experiment-section.ts';
import { observationsFromCsv, observationTargets } from '../../../fit/observations.ts';
import {
  importMeasures,
  isSidecar,
  parseSidecar,
  placedMeasures,
  type Sidecar,
} from '../../../fit/physio.ts';
import { isSdmxCsv, observationsFromSdmx } from '../../../fit/sdmx.ts';
import type { EditDetail, Playback } from '../diagram-canvas/diagram-canvas.ts';
import { switchState } from '../../../model/switch.ts';
import {
  PATTERN_EXAMPLES,
  PATTERN_LABELS,
  PATTERN_THRESHOLD,
  PATTERN_WAVEFORMS,
  defaultPattern,
  describePattern,
  patternExample,
  stepTurnsOff,
  type PatternWaveform,
} from '../../../model/pattern.ts';
import { SYMBOL_SCALE } from '../../../diagram/geometry.ts';
import { kernelHash, toKernelModel } from '../../../model/kernel-json.ts';
import { equationsDocument } from '../../../model/equations.ts';
import {
  addControl,
  describeProcess,
  findProcess,
  flowToProcess,
  pathways,
  processGaps,
  processOfEdge,
  removeControl,
  removeProcess,
  renameProcess,
  setControlUsed,
  setInput,
  setOp,
  setProduct,
  setSink,
} from '../../../model/processes.ts';
import { marksFor } from '../../../model/provenance.ts';
import { inputOrigin, type InputOrigin } from '../../../model/input-origin.ts';
import { inputMarkSvg } from '../../../diagram/input-marks.ts';
import { BUILTIN_ICONS, defaultIconChoice } from '../../../diagram/icons.ts';
import { FILL_SWATCHES, isFillColour, setNodeFill } from '../../../model/fill.ts';
import {
  addIcon,
  iconsOf,
  isIconHref,
  MAX_ICON_CHARS,
  removeIcon,
  setNodeIcon,
} from '../../../model/icons.ts';
import style from './inspector-panel.css?raw';

type NodeParam = keyof NonNullable<ModelNode['params']>;

/** Type-specific node parameters the inspector offers. */
const NODE_PARAMS: Partial<Record<NodeType, { key: NodeParam; label: string }[]>> = {
  producer: [
    { key: 'k_production', label: 'Production gain' },
    { key: 'k_respiration', label: 'Respiration rate' },
  ],
  consumer: [{ key: 'k_metabolism', label: 'Metabolism rate' }],
  loop_limited: [
    { key: 'k', label: 'Gain k' },
    { key: 'C', label: 'Saturation C' },
  ],
  // The kernel passes k·Q while the switch is on; with no k it passes nothing.
  switch: [
    { key: 'k', label: 'Rate k' },
    { key: 'threshold', label: 'Threshold' },
  ],
  gain: [{ key: 'k', label: 'Gain k' }],
  exchange: [{ key: 'price', label: 'Price' }],
};

export class InspectorPanel extends BaseComponent {
  private _model: StudioModel | null = null;
  private _selection: Selection = null;
  private _issues: Issue[] = [];
  private _notes: string[] = [];
  private _playback: Playback | null = null;
  /** A selected switch's state at the playback time, updated in place (FR-RES-003). */
  private switchStateEl: HTMLElement | null = null;
  /** The last model this panel emitted: echoing it back must not rebuild the form mid-typing. */
  private emitted: StudioModel | null = null;
  private formKey = '';
  private form!: HTMLElement;
  private checks!: HTMLElement;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.form) return;
    this.form = el('div', { class: 'form' });
    this.checks = el('section', { class: 'checks', 'aria-labelledby': 'checks-h' });
    this.append(this.form, this.checks);
    this.renderForm(true);
    this.renderChecks();
  }

  set model(m: StudioModel) {
    const echo = m === this.emitted;
    // An echo is the immediate round trip of our own edit; the same model coming back later (undo) is not.
    this.emitted = null;
    this._model = m;
    if (this.form) this.renderForm(!echo);
  }

  set selection(s: Selection) {
    const same = selectionKey(s) === selectionKey(this._selection);
    this._selection = s;
    if (this.form && !same) this.renderForm(true);
  }

  set issues(i: Issue[]) {
    this._issues = i;
    if (this.checks) this.renderChecks();
  }

  /** The playback time's values: only a selected switch's state line reads them. */
  set playback(p: Playback | null) {
    this._playback = p;
    this.renderSwitchState();
  }

  private renderSwitchState(): void {
    const box = this.switchStateEl;
    const m = this._model;
    const s = this._selection;
    if (!box || !m || s?.kind !== 'node') return;
    const p = this._playback;
    const st = p ? switchState(m, s.id, p.values, p.t) : undefined;
    if (!st) {
      box.textContent = this._playback
        ? 'No state: wire a flow into the switch.'
        : 'Run the model to see when it is on (passing flow) or off.';
      return;
    }
    const state = st.on ? 'On: passing flow' : 'Off: passing nothing';
    if (st.pattern) {
      box.textContent = `${state}. Its pattern is ${st.on ? 'on' : 'off'} at t ${formatNumber(p!.t)}.`;
      return;
    }
    const sensor = m.nodes.find((x) => x.id === st.sensor)?.visual.label ?? st.sensor;
    box.textContent = `${st.on ? 'On: passing flow' : 'Off: passing nothing'}. ${sensor} ${formatNumber(st.level)} ${st.on ? '>' : '≤'} threshold ${formatNumber(st.threshold)}.`;
  }

  set notes(n: string[]) {
    this._notes = n;
    if (this.checks) this.renderChecks();
  }

  private emit(model: StudioModel, label: string, field?: string, select?: Selection): void {
    this.emitted = model;
    this._model = model;
    const detail: EditDetail = {
      model,
      label,
      ...(field ? { coalesce: `field:${this.formKey}:${field}` } : {}),
      ...(select !== undefined ? { select } : {}),
    };
    this.dispatchEvent(new CustomEvent<EditDetail>('diagram-edit', { detail, bubbles: true }));
  }

  private selectRef(s: Selection): void {
    this.dispatchEvent(new CustomEvent<Selection>('diagram-select', { detail: s, bubbles: true }));
  }

  // ---- field builders -----------------------------------------------------

  private numberField(
    label: string,
    value: number | undefined,
    commit: (v: number | undefined) => void,
    opts: { optional?: boolean; step?: string; name: string }
  ): HTMLLabelElement {
    const input = el('input', {
      type: 'number',
      step: opts.step ?? 'any',
      value: value === undefined ? '' : String(value),
      name: opts.name,
      inputmode: 'decimal',
    });
    input.addEventListener('input', () => {
      const raw = input.value.trim();
      if (raw === '' && opts.optional) {
        input.removeAttribute('aria-invalid');
        commit(undefined);
        return;
      }
      const v = Number(raw);
      if (raw === '' || !Number.isFinite(v)) {
        input.setAttribute('aria-invalid', 'true');
        return;
      }
      input.removeAttribute('aria-invalid');
      commit(v);
    });
    return el('label', { class: 'field' }, label, input);
  }

  private textField(
    label: string,
    value: string,
    commit: (v: string) => void,
    name: string,
    multiline = false
  ): HTMLLabelElement {
    const input = multiline
      ? el('textarea', { rows: '3', name })
      : el('input', { type: 'text', value, name });
    if (multiline) (input as HTMLTextAreaElement).value = value;
    input.addEventListener('input', () => commit(input.value));
    return el('label', { class: 'field' }, label, input);
  }

  private selectField<T extends string>(
    label: string,
    value: T | '',
    options: { value: T | ''; label: string }[],
    commit: (v: T | '') => void,
    name: string
  ): HTMLLabelElement {
    const sel = el('select', { name });
    for (const o of options) {
      const opt = el('option', { value: o.value, text: o.label });
      if (o.value === value) opt.selected = true;
      sel.append(opt);
    }
    sel.addEventListener('change', () => commit(sel.value as T | ''));
    return el('label', { class: 'field' }, label, sel);
  }

  // ---- forms --------------------------------------------------------------

  private renderForm(force: boolean): void {
    const m = this._model;
    const s = this._selection;
    const key = selectionKey(s);
    if (!force && key === this.formKey) return;
    this.formKey = key;
    this.form.replaceChildren();
    this.switchStateEl = null;
    if (!m) return;
    if (s?.kind === 'node') {
      const n = findNode(m, s.id);
      if (n) {
        this.nodeForm(m, n);
        return this.dataSection(m, n.id);
      }
    } else if (s?.kind === 'nodes') {
      return this.multiForm(m, s.ids);
    } else if (s?.kind === 'edge') {
      const e = findEdge(m, s.id);
      if (e) {
        this.edgeForm(m, e);
        return this.dataSection(m, `flow:${e.id}`);
      }
    } else if (s?.kind === 'flow') {
      const f = findLoose(m, s.id);
      if (f) return this.looseForm(m, f);
    } else if (s?.kind === 'process') {
      const pr = findProcess(m, s.id);
      if (pr) return this.processForm(m, pr);
    } else if (s?.kind === 'group') {
      if (findGroup(m, s.id)) {
        this.groupForm(m, s.id);
        this.form.append(
          rollupSection(m, s.id, (next, label) => {
            this.emit(next, label);
            this.renderForm(true);
          })
        );
        return;
      }
    } else if (s?.kind === 'bundle') {
      const b = diagramView(m).bundles.find((x) => x.id === s.id);
      if (b) return this.bundleForm(m, b.id);
    } else if (s?.kind === 'control') {
      if (hasControlLine(m, s)) return this.controlForm(m, s);
    } else if (s?.kind === 'boundary') {
      const b = m._diagram.boundaries.find((x) => x.id === s.id);
      if (b) {
        const del = el(
          'button',
          { type: 'button', class: 'danger' },
          icon('trash'),
          'Delete boundary'
        );
        del.onclick = () => this.emit(removeSelection(m, s), 'Delete boundary', undefined, null);
        this.form.append(
          el(
            'section',
            {},
            el(
              'div',
              { class: 'kind' },
              icon('frame'),
              el('span', { class: 't', text: 'System boundary' })
            ),
            this.textField(
              'Label',
              b.label,
              (v) =>
                this.emit(
                  updateBoundary(this._model ?? m, b.id, (x) => (x.label = v)),
                  'Rename boundary',
                  'label'
                ),
              'label'
            ),
            el('p', {
              class: 'hint',
              text: 'A boundary is a drawing aid: the kernel never sees it.',
            }),
            el('div', { class: 'actions' }, del)
          )
        );
        return;
      }
    }
    this.modelForm(m);
  }

  /** The selected symbol's or flow's live data (issue #52): bound series, and binding a new one. */
  private dataSection(m: StudioModel, target: string): void {
    const section = document.createElement('data-binding-section') as DataBindingSection;
    // A binding changes other fields (the forcing, the initial value), so the whole form is redrawn.
    const onEdit = (next: StudioModel, label: string) => {
      this.emit(next, label);
      this.renderForm(true);
    };
    this.form.append(section);
    section.configure(m, target, onEdit);
  }

  /**
   * On a flow's form: the process it is a pathway of (ADR 0018), or for a
   * plain interaction flow, the offer to make it one.
   */
  private processNote(m: StudioModel, e: ModelEdge): HTMLElement | null {
    const cur = () => this._model ?? m;
    const pr = processOfEdge(m, e);
    if (pr) {
      const role = e.visual?.process?.role;
      const b = el('button', { type: 'button', text: describeProcess(m, pr) });
      b.onclick = () => this.selectRef({ kind: 'process', id: pr.id });
      return el(
        'div',
        { class: 'links' },
        el('span', {
          class: 'hint',
          text: `The ${role === 'heat' ? 'used-energy' : role === 'use' ? 'use' : 'product'} pathway of`,
        }),
        b
      );
    }
    const control = controlsOf(e)[0];
    if (e.logic !== 'interaction' || !control) return null;
    const make = el('button', { type: 'button', name: 'make-process', text: 'Make it a process' });
    make.onclick = () => {
      const o = findNode(cur(), e.origin);
      const t = findNode(cur(), e.target);
      const at = {
        x: ((o?.visual.x ?? 0) + (t?.visual.x ?? 0)) / 2,
        y: ((o?.visual.y ?? 0) + (t?.visual.y ?? 0)) / 2,
      };
      const { model, id } = flowToProcess(cur(), e.id, control, {
        x: Math.round(at.x / 10) * 10,
        y: Math.round(at.y / 10) * 10,
      });
      if (id) this.emit(model, `Make ${e.id} a process`, undefined, { kind: 'process', id });
    };
    return el(
      'div',
      { class: 'make-process' },
      el('p', {
        class: 'hint',
        text: 'Odum’s interaction is a production process: its used energy goes to a heat sink, and an ingredient is drawn down. Make this flow the product of one to draw and edit those pathways.',
      }),
      el('div', { class: 'actions' }, make)
    );
  }

  /** An interaction process (ADR 0018): its operation, inputs, product, heat sink and every pathway's k. */
  private processForm(m: StudioModel, pr: Process): void {
    const id = pr.id;
    const cur = () => this._model ?? m;
    const go = (model: StudioModel, label: string, field?: string) => {
      this.emit(model, label, field);
      this.renderForm(true);
    };
    const name = (nid: string) => findNode(m, nid)?.visual.label ?? nid;
    const options = (filter: (n: ModelNode) => boolean = () => true) => [
      { value: '', label: '— choose —' },
      ...m.nodes.filter(filter).map((n) => ({ value: n.id, label: name(n.id) })),
    ];
    const ways = pathways(m, id);
    const gaps = processGaps(pr);
    const rate = (label: string, e: ModelEdge | undefined, field: string) =>
      e
        ? this.numberField(
            label,
            e.params.k,
            (v) =>
              v !== undefined &&
              this.emit(
                updateEdge(cur(), e.id, (x) => (x.params.k = v)),
                label,
                field
              ),
            { name: field }
          )
        : null;
    const controls = pr.controls.map((c) => {
      const used = el('input', { type: 'checkbox', name: `used-${c.node}` });
      used.checked = c.used;
      used.onchange = () =>
        go(
          setControlUsed(cur(), id, c.node, used.checked),
          `${name(c.node)} ${used.checked ? 'used up' : 'only read'}`
        );
      const remove = iconButton('x', `Remove ${name(c.node)}`, 'ghost icon');
      remove.onclick = () =>
        go(removeControl(cur(), id, c.node), `Remove ${name(c.node)} from interaction`);
      return el(
        'li',
        { class: 'control-row', 'data-control': c.node },
        el('span', { class: 'name', text: name(c.node) }),
        el('label', { class: 'check' }, used, 'Used up'),
        remove
      );
    });
    const del = el(
      'button',
      { type: 'button', class: 'danger' },
      icon('trash'),
      'Delete interaction'
    );
    del.onclick = () => this.emit(removeProcess(cur(), id), 'Delete interaction', undefined, null);
    this.form.append(
      el(
        'section',
        {},
        el(
          'div',
          { class: 'kind' },
          symbolIcon('interaction'),
          el(
            'div',
            {},
            el('div', { class: 't', text: 'Interaction' }),
            el('div', { class: 's', text: describeProcess(m, pr) })
          )
        ),
        el('p', {
          class: 'summary',
          text: 'A production process (Odum’s work gate): every pathway in or out follows its production function, each with its own k. The used energy goes to the heat sink; a used-up control is drawn down too.',
        }),
        gaps.length
          ? el('p', { class: 'hint warn-text', text: `Needs ${gaps.join(', ')}.` })
          : null,
        this.textField(
          'Label',
          pr.label ?? '',
          (v) => this.emit(renameProcess(cur(), id, v), 'Rename interaction', 'label'),
          'label'
        ),
        this.selectField<Process['op']>(
          'Production function',
          pr.op,
          [
            { value: 'product', label: 'Product: k·A·B (inputs multiplied)' },
            { value: 'divide', label: 'Divisor: k·A/B (dilution)' },
            { value: 'subtract', label: 'Subtracting: k·(A − B)' },
          ],
          (v) => v && go(setOp(cur(), id, v), 'Production function'),
          'op'
        ),
        this.selectField(
          'Main input (from the left)',
          pr.input ?? '',
          options((n) => n.type !== 'sink'),
          (v) => v && go(setInput(cur(), id, v), 'Main input'),
          'input'
        ),
        this.selectField(
          'Makes (product)',
          pr.target ?? '',
          options((n) => n.type !== 'source' && n.type !== 'constant'),
          (v) => v && go(setProduct(cur(), id, v), 'Product'),
          'target'
        ),
        this.selectField(
          'Used energy to',
          pr.sink ?? '',
          options((n) => n.type === 'sink'),
          (v) => v && go(setSink(cur(), id, v), 'Heat sink'),
          'sink'
        )
      ),
      el(
        'section',
        {},
        el('h3', { text: 'Controls (from the right)' }),
        controls.length
          ? el('ul', { class: 'controls' }, ...controls)
          : el('p', { class: 'hint', text: 'None yet.' }),
        this.selectField(
          'Add a control',
          '',
          options(
            (n) =>
              n.id !== pr.input && !pr.controls.some((c) => c.node === n.id) && n.type !== 'sink'
          ),
          (v) => v && go(addControl(cur(), id, v), `Add ${name(v)} to interaction`),
          'add-control'
        )
      ),
      this.mechanismSection(m, pr),
      el(
        'section',
        {},
        el('h3', { text: 'Rates' }),
        ...(ways.product
          ? [
              rate('Product k', ways.product, 'k-product'),
              rate('Used energy k', ways.heat, 'k-heat'),
              ...[...ways.uses].map(([c, e]) => rate(`Use of ${name(c)} k`, e, `k-use-${c}`)),
            ]
          : [el('p', { class: 'hint', text: 'Its pathways appear once it is wired.' })]),
        el('div', { class: 'actions' }, del)
      )
    );
  }

  /**
   * How a process makes its product, and the interaction checks on it
   * (issue #75): an energy donor, the mechanism's conditions, mass and energy
   * balance and the second law, each passed, warned or failed with its reason.
   */
  private mechanismSection(m: StudioModel, pr: Process): HTMLElement {
    const cur = () => this._model ?? m;
    const mech = pr.mechanism;
    const results = pr.input && pr.target ? checkInteraction(m, pr) : [];
    const mark = { pass: '✓', warn: '!', fail: '✗' } as const;
    const word = { pass: 'Passes', warn: 'Warns', fail: 'Fails' } as const;
    const title: Record<string, string> = {
      donor: 'Energy donor',
      mechanism: 'Mechanism',
      mass: 'Mass',
      energy: 'Energy',
      'second-law': 'Second law',
      hierarchy: 'Hierarchy',
    };
    return el(
      'section',
      { class: 'mechanism' },
      el('h3', { text: 'Mechanism and checks' }),
      this.selectField<MechanismClass>(
        'Mechanism',
        mech?.class ?? '',
        [
          { value: '', label: '— not named —' },
          ...MECHANISM_CLASSES.map((c) => ({ value: c, label: MECHANISMS[c].title })),
        ],
        (v) => {
          this.emit(setMechanism(cur(), pr.id, v || undefined), 'Mechanism');
          this.renderForm(true);
        },
        'mechanism'
      ),
      mech
        ? this.textField(
            'Citation',
            mech.citation ?? '',
            (v) => this.emit(setMechanism(cur(), pr.id, mech.class, v), 'Citation', 'citation'),
            'citation'
          )
        : null,
      results.length
        ? el(
            'ul',
            { class: 'checks' },
            ...results.map((r) =>
              el(
                'li',
                { class: `check ${r.status}`, 'data-check': r.check },
                el('span', { class: 'mark', 'aria-label': word[r.status], text: mark[r.status] }),
                el('span', { class: 'name', text: title[r.check] ?? r.check }),
                el('span', { class: 'why', text: r.reason })
              )
            )
          )
        : el('p', { class: 'hint', text: 'Checks run once it has a main input and a product.' })
    );
  }

  /** A zoom group (FR-GRP-001): its name, packing, what it holds and what crosses its edge. */
  private groupForm(m: StudioModel, id: string): void {
    const g = findGroup(m, id);
    if (!g) return;
    const cur = () => this._model ?? m;
    const inside = new Set(nodesIn(m, id));
    const flowsIn = m.edges.filter((e) => inside.has(e.target) && !inside.has(e.origin));
    const flowsOut = m.edges.filter((e) => inside.has(e.origin) && !inside.has(e.target));
    const internal = m.edges.filter((e) => inside.has(e.origin) && inside.has(e.target));
    const subgroups = childGroups(m, id);
    const toggle = el(
      'button',
      { type: 'button', class: 'primary', name: 'pack' },
      g.collapsed ? 'Unpack' : 'Pack'
    );
    toggle.onclick = () => {
      this.emit(
        setCollapsed(cur(), id, !g.collapsed),
        `${g.collapsed ? 'Unpack' : 'Pack'} ${g.label}`
      );
      // The form shows packed state (and a roll-up's combined series), so redraw it.
      this.renderForm(true);
    };
    const ung = el('button', { type: 'button', text: 'Ungroup' });
    ung.title = 'Remove the group and keep everything in it';
    ung.onclick = () =>
      this.emit(ungroup(cur(), id), `Ungroup ${g.label}`, undefined, selectNodes(g.nodes));
    const del = el(
      'button',
      { type: 'button', class: 'danger' },
      icon('trash'),
      `Delete group and ${inside.size} symbols`
    );
    del.onclick = () =>
      this.emit(
        removeSelection(cur(), { kind: 'group', id }),
        `Delete ${g.label}`,
        undefined,
        null
      );
    const nodeLink = (nodeId: string) => {
      const n = findNode(m, nodeId);
      const b = el('button', { type: 'button', text: n?.visual.label ?? nodeId });
      b.onclick = () =>
        this.emit(revealNode(cur(), nodeId), `Show ${nodeId}`, undefined, {
          kind: 'node',
          id: nodeId,
        });
      return b;
    };
    const groupLink = (gid: string) => {
      const b = el('button', { type: 'button', text: findGroup(m, gid)?.label ?? gid });
      b.onclick = () => this.selectRef({ kind: 'group', id: gid });
      return b;
    };
    const parent = g.parent ? findGroup(m, g.parent) : undefined;
    this.form.append(
      el(
        'section',
        {},
        el(
          'div',
          { class: 'kind' },
          el(
            'div',
            {},
            el('div', { class: 't', text: 'Group' }),
            el('div', {
              class: 's',
              text: `${inside.size} symbols${subgroups.length ? `, ${subgroups.length} groups inside` : ''} · ${g.collapsed ? 'packed' : 'unpacked'}`,
            })
          )
        ),
        el('p', {
          class: 'summary',
          text: 'Packed, the group draws as one symbol and its flows across the edge as one combined flow. The kernel always runs every symbol inside, so packing never changes a result.',
        }),
        this.textField(
          'Label',
          g.label,
          (v) => this.emit(renameGroup(cur(), id, v), 'Rename group', 'label'),
          'label'
        ),
        parent
          ? el(
              'div',
              { class: 'links' },
              el('span', { class: 'hint', text: 'Inside' }),
              groupLink(parent.id)
            )
          : null,
        el('div', { class: 'actions' }, toggle, ung)
      ),
      el(
        'section',
        {},
        el('h3', { text: 'Holds' }),
        subgroups.length
          ? el('div', { class: 'links' }, ...subgroups.map((c) => groupLink(c.id)))
          : null,
        g.nodes.length ? el('div', { class: 'links' }, ...g.nodes.map(nodeLink)) : null,
        el('p', {
          class: 'hint',
          text: `${internal.length} flows inside; ${flowsIn.length} in and ${flowsOut.length} out across its edge.`,
        }),
        el('div', { class: 'actions' }, del)
      ),
      this.blockSection(m, id, inside),
      this.crossingSection(m, [...flowsIn, ...flowsOut], inside)
    );
  }

  /**
   * A group as a building block (ADR 0017): a placed block's origin, trust,
   * codes, ports and the sources of its inputs; and saving any group as a
   * block file.
   */
  private blockSection(m: StudioModel, id: string, inside: ReadonlySet<string>): HTMLElement {
    const g = findGroup(m, id)!;
    const b = g._block;
    const sub = cloneModel(m);
    sub.nodes = m.nodes.filter((n) => inside.has(n.id));
    sub.edges = m.edges.filter((e) => inside.has(e.origin) && inside.has(e.target));
    const counts = sourceCounts(sub);
    const sources = el('p', {
      class: 'hint',
      name: 'block-sources',
      text: `Inputs inside: ${counts.cited} cited, ${counts.calibration} calibrated, ${counts.assumption} assumed, ${counts.unsourced} with no source.`,
    });
    const codes = b?.codes
      ? Object.entries(b.codes)
          .map(([k, v]) => `${k.toUpperCase()} ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' · ')
      : '';
    const ports = (g.ports ?? []).map((p) =>
      el('li', {
        text: `${findNode(m, p.node)?.visual.label ?? p.node}: ${p.direction === 'both' ? 'in and out' : p.direction}${p.carrier ? `, ${p.carrier}` : ''}`,
      })
    );
    let blockId = b?.id ?? slugify(g.label);
    let version = b?.version ?? '0.1.0';
    const save = el('button', { type: 'button', name: 'save-block', text: 'Save as block' });
    save.title = 'Download this group as a building block file (.gssk-block.json)';
    save.onclick = () => {
      const cur = this._model ?? m;
      const { block, problems } = blockFromGroup(cur, id, {
        id: blockId.trim() || slugify(g.label),
        version: version.trim() || '0.1.0',
        ...(b?.codes ? { codes: b.codes } : {}),
        ...(b?.references ? { references: b.references } : {}),
        ...(b?.population ? { population: b.population } : {}),
      });
      if (problems.length) {
        toast(`A block must stand alone. ${problems.join(' ')}`);
        return;
      }
      downloadText(blockFileName(block), serialiseBlock(block));
    };
    return el(
      'section',
      { class: 'block-info' },
      el('h3', { text: 'Building block' }),
      b
        ? el(
            'div',
            {},
            el('p', { class: 'block-id', text: `${b.id} · version ${b.version}` }),
            el('p', {
              class: 'block-trust',
              name: 'block-trust',
              text: `Trust: ${b.trust ?? 'unchecked'}. ${TRUST_TEXT[b.trust ?? 'unchecked']}`,
            }),
            codes ? el('p', { class: 'hint', text: codes }) : null,
            b.population ? el('p', { class: 'hint', text: `Studied: ${b.population}` }) : null,
            ...(b.references ?? []).map((r) => el('p', { class: 'hint', text: r }))
          )
        : el('p', {
            class: 'hint',
            text: 'Save this group as a block file that you, or a block library, can place in other models.',
          }),
      ports.length
        ? el('div', {}, el('span', { class: 'hint', text: 'Ports' }), el('ul', {}, ...ports))
        : null,
      sources,
      this.textField('Block id', blockId, (v) => (blockId = v), 'block-id'),
      this.textField('Version', version, (v) => (version = v), 'block-version'),
      el('div', { class: 'actions' }, save)
    );
  }

  /**
   * Every flow across a group's edge, and the symbol inside it really
   * reaches (FR-GRP-001): the wiring the kernel runs, whatever the packing.
   */
  private crossingSection(
    m: StudioModel,
    flows: readonly ModelEdge[],
    inside: ReadonlySet<string>
  ): HTMLElement {
    const cur = () => this._model ?? m;
    const name = (id: string) => findNode(m, id)?.visual.label ?? id;
    const rows = flows.map((e) => {
      const into = inside.has(e.target);
      const show = el('button', { type: 'button', text: e.id, title: 'Unpack to this flow' });
      show.onclick = () => {
        const next = revealNode(revealNode(cur(), e.origin), e.target);
        this.emit(next, `Show ${e.id}`, undefined, { kind: 'edge', id: e.id });
      };
      return el(
        'tr',
        { 'data-flow': e.id },
        el('td', {}, show),
        el('td', { text: into ? `in from ${name(e.origin)}` : `out to ${name(e.target)}` }),
        el('td', {
          class: 'inner',
          text: `${into ? '→' : '←'} ${name(into ? e.target : e.origin)}`,
          title: into ? e.target : e.origin,
        })
      );
    });
    return el(
      'section',
      { class: 'crossing' },
      el('h3', { text: 'Across its edge' }),
      flows.length
        ? el(
            'table',
            { class: 'bundle-flows' },
            el(
              'thead',
              {},
              el(
                'tr',
                {},
                el('th', { text: 'Flow' }),
                el('th', { text: 'Outside' }),
                el('th', { text: 'Inside' })
              )
            ),
            el('tbody', {}, ...rows)
          )
        : el('p', { class: 'hint', text: 'No flow crosses its edge.' }),
      el('p', {
        class: 'hint',
        text: 'Each flow runs between these two symbols in the model the kernel is given; the group is only how it is drawn.',
      }),
      this.kernelButton(m, 'See this group in the kernel model', inside)
    );
  }

  /** A combined flow: the flows it stands for, each a link that unpacks to it. */
  /**
   * A control line: which node's level it reads, the equation it feeds, and
   * buttons to reset its shape or delete it, which unwires the node.
   */
  private controlForm(m: StudioModel, line: ControlLine): void {
    const cur = () => this._model ?? m;
    const name = (id: string) => findNode(m, id)?.visual.label ?? id;
    const sel: Selection = { kind: 'control', ...line };
    let into: string;
    let rate: string;
    let effect: string;
    let owner: Selection;
    if (line.on === 'process') {
      const pr = findProcess(m, line.id)!;
      const used = pr.controls.find((c) => c.node === line.node)?.used;
      into = pr.label ?? pr.id;
      rate = `interaction ${into}`;
      effect = `${describeProcess(m, pr)}. ${used ? 'It is used up: drawn down in proportion to production.' : 'It is only read: nothing is drawn down.'}`;
      owner = { kind: 'process', id: pr.id };
    } else {
      const e = findEdge(m, line.id)!;
      const spec = logicFor(e.logic);
      into = e.id;
      rate = `${e.id}, from ${name(e.origin)} to ${name(e.target)},`;
      effect = `${spec.label}: ${spec.formula}, with Qc the level of ${name(line.node)}. Nothing flows along this line and nothing is drawn down.`;
      owner = { kind: 'edge', id: e.id };
    }
    const show = el('button', {
      type: 'button',
      text: line.on === 'process' ? 'Select the interaction' : 'Select the flow',
    });
    show.onclick = () => this.selectRef(owner);
    const reset = el('button', { type: 'button', name: 'reset-control', text: 'Reset shape' });
    reset.disabled = !controlBend(m, line);
    reset.onclick = () =>
      this.emit(setControlBend(cur(), line, null), 'Reset control line', undefined, sel);
    const del = el(
      'button',
      { type: 'button', class: 'danger', name: 'delete-control' },
      icon('trash'),
      'Delete control line'
    );
    del.onclick = () =>
      this.emit(
        removeSelection(cur(), sel),
        `Delete control line ${line.node} → ${line.id}`,
        undefined,
        owner
      );
    this.form.append(
      el(
        'section',
        { class: 'control-line' },
        el(
          'div',
          { class: 'kind' },
          el(
            'div',
            {},
            el('div', { class: 't', text: 'Control line' }),
            el('div', { class: 's', text: `${name(line.node)} → ${into}` })
          )
        ),
        el('p', {
          class: 'summary',
          text: `Odum’s feedback pathway: the rate of ${rate} reads the level of ${name(line.node)}.`,
        }),
        el('p', { class: 'formula', text: effect }),
        el('p', {
          class: 'hint',
          text: 'Drag its handle on the canvas to reshape it. Deleting it takes this symbol out of the equation.',
        }),
        el('div', { class: 'actions' }, show, reset, del)
      )
    );
  }

  private bundleForm(m: StudioModel, bundleId: string): void {
    const b = diagramView(m).bundles.find((x) => x.id === bundleId);
    if (!b) return;
    const cur = () => this._model ?? m;
    const name = (e: End) =>
      e.kind === 'group'
        ? (findGroup(m, e.id)?.label ?? e.id)
        : (findNode(m, e.id)?.visual.label ?? e.id);
    const rows = b.edges.flatMap((id) => {
      const e = findEdge(m, id);
      if (!e) return [];
      const show = el('button', { type: 'button', text: id, title: 'Unpack to this flow' });
      show.onclick = () => {
        const next = revealNode(revealNode(cur(), e.origin), e.target);
        this.emit(next, `Show ${id}`, undefined, { kind: 'edge', id });
      };
      return [
        el(
          'tr',
          { 'data-flow': id },
          el('td', {}, show),
          el('td', {
            text: `${findNode(m, e.origin)?.visual.label ?? e.origin} → ${findNode(m, e.target)?.visual.label ?? e.target}`,
          }),
          el('td', { class: 'num', text: e.forcing ? '∿' : String(e.params.k) })
        ),
      ];
    });
    this.form.append(
      el(
        'section',
        {},
        el(
          'div',
          { class: 'kind' },
          el(
            'div',
            {},
            el('div', { class: 't', text: 'Combined flow' }),
            el('div', { class: 's', text: `${name(b.origin)} → ${name(b.target)}` })
          )
        ),
        el('p', {
          class: 'summary',
          text: `${b.edges.length} flow${b.edges.length === 1 ? '' : 's'} across a packed group’s edge, drawn as one. During playback its reading ΣJ is the sum of their rates.`,
        }),
        el(
          'table',
          { class: 'bundle-flows' },
          el(
            'thead',
            {},
            el(
              'tr',
              {},
              el('th', { text: 'Flow' }),
              el('th', { text: 'From → to' }),
              el('th', { text: 'k' })
            )
          ),
          el('tbody', {}, ...rows)
        )
      )
    );
  }

  /**
   * A button that shows the JSON the kernel is given for a run (SPEC §7.1),
   * so the wiring can be checked against the diagram: the whole model, or
   * the part about some symbols (`focus`) and every flow touching them.
   */
  private kernelButton(m: StudioModel, label: string, focus?: ReadonlySet<string>): HTMLElement {
    const b = el('button', { type: 'button', name: 'kernel-json', text: label });
    b.onclick = () => {
      const all = toKernelModel(m);
      const shown = focus
        ? {
            nodes: all.nodes.filter((n) => focus.has(String(n.id))),
            edges: all.edges.filter(
              (e) => focus.has(String(e.origin)) || focus.has(String(e.target))
            ),
          }
        : all;
      const text = JSON.stringify(shown, null, 2);
      const hash = el('code', { class: 'hash', text: '…' });
      void kernelHash(m).then((h) => (hash.textContent = h.slice(0, 16)));
      const copy = el('button', { type: 'button', text: 'Copy' });
      copy.onclick = () =>
        void navigator.clipboard?.writeText(text).then(
          () => toast('Copied the kernel JSON.'),
          () => toast('Could not copy; select the text instead.')
        );
      const close = iconButton('x', 'Close');
      const dialog = el(
        'dialog',
        { class: 'kernel-json', 'aria-label': 'What the kernel runs' },
        el(
          'header',
          {},
          el('h2', { text: 'What the kernel runs' }),
          el('span', { class: 'spacer' }),
          copy,
          close
        ),
        el('p', {
          class: 'hint',
          text: focus
            ? `The ${shown.nodes.length} symbols in this group and the ${shown.edges.length} flows that touch them, exactly as the kernel is given them. A run is given the whole model; the group itself is not in it, only how it is drawn.`
            : 'The model exactly as the kernel is given it for a run. Groups, boundaries and layout are not in it: they are how the diagram is drawn, so they never change a result.',
        }),
        el('p', { class: 'hint' }, 'Model hash (in every run’s manifest): ', hash),
        el('pre', { class: 'json', tabindex: '0', text })
      );
      close.onclick = () => dialog.close();
      dialog.addEventListener('close', () => dialog.remove());
      this.form.append(dialog);
      dialog.showModal();
    };
    return el('div', { class: 'actions' }, b);
  }

  /** The model's equations as LaTeX, stamped with its hash (issue #111). */
  private equationsButton(m: StudioModel): HTMLElement {
    const b = el('button', { type: 'button', name: 'equations', text: 'See the equations' });
    b.onclick = () => {
      const pre = el('pre', { class: 'json latex', tabindex: '0', text: '…' });
      let text = '';
      void kernelHash(m).then((hash) => {
        text = equationsDocument(m, hash);
        pre.textContent = text;
      });
      const copy = el('button', { type: 'button', text: 'Copy LaTeX' });
      copy.onclick = () =>
        void navigator.clipboard?.writeText(text).then(
          () => toast('Copied the equations as LaTeX.'),
          () => toast('Could not copy; select the text instead.')
        );
      const close = iconButton('x', 'Close');
      const dialog = el(
        'dialog',
        { class: 'kernel-json equations', 'aria-label': 'The model’s equations' },
        el(
          'header',
          {},
          el('h2', { text: 'The model’s equations' }),
          el('span', { class: 'spacer' }),
          copy,
          close
        ),
        el('p', {
          class: 'hint',
          text: 'One balance per stock and each flow from its logic, written from what the kernel runs, with a table of every symbol. Standard LaTeX: amsmath and booktabs.',
        }),
        pre
      );
      close.onclick = () => dialog.close();
      dialog.addEventListener('close', () => dialog.remove());
      this.form.append(dialog);
      dialog.showModal();
    };
    return el('div', { class: 'actions' }, b);
  }

  /** Several symbols: align, distribute, delete (FR-EDIT-011, FR-EDIT-012). */
  private multiForm(m: StudioModel, ids: string[]): void {
    const cur = () => this._model ?? m;
    const button = (label: string, title: string, run: () => StudioModel) => {
      const b = el('button', { type: 'button', text: label, title });
      b.onclick = () => this.emit(run(), title);
      return b;
    };
    const align = (how: Alignment, label: string) =>
      button(label, `Align ${how}`, () => alignNodes(cur(), ids, how));
    const del = el(
      'button',
      { type: 'button', class: 'danger' },
      icon('trash'),
      `Delete ${ids.length}`
    );
    del.onclick = () =>
      this.emit(
        removeSelection(cur(), { kind: 'nodes', ids }),
        `Delete ${ids.length} symbols`,
        undefined,
        null
      );
    this.form.append(
      el(
        'section',
        {},
        el(
          'div',
          { class: 'kind' },
          el(
            'div',
            {},
            el('div', { class: 't', text: `${ids.length} symbols selected` }),
            el('div', { class: 's', text: 'Shift-click to add or remove one' })
          )
        ),
        el(
          'div',
          { class: 'actions' },
          (() => {
            const b = el(
              'button',
              { type: 'button', class: 'primary', name: 'group' },
              `Group ${ids.length} (Ctrl+G)`
            );
            b.title = 'Pack these symbols into one group symbol';
            b.onclick = () => {
              const { model, id } = groupNodes(cur(), ids);
              if (id)
                this.emit(model, `Group ${ids.length} symbols`, undefined, { kind: 'group', id });
            };
            return b;
          })()
        ),
        el('h3', { text: 'Align' }),
        el(
          'div',
          { class: 'links' },
          align('left', 'Left'),
          align('centre', 'Centre'),
          align('right', 'Right')
        ),
        el(
          'div',
          { class: 'links' },
          align('top', 'Top'),
          align('middle', 'Middle'),
          align('bottom', 'Bottom')
        ),
        el('h3', { text: 'Distribute' }),
        el(
          'div',
          { class: 'links' },
          button('Horizontally', 'Distribute horizontally', () => distributeNodes(cur(), ids, 'x')),
          button('Vertically', 'Distribute vertically', () => distributeNodes(cur(), ids, 'y'))
        ),
        el('p', {
          class: 'hint',
          text: 'Ctrl/⌘-C copies, Ctrl/⌘-D duplicates, with the flows between them.',
        }),
        el('div', { class: 'actions' }, del)
      )
    );
  }

  private modelForm(m: StudioModel): void {
    const cur = () => this._model ?? m;
    const c = m.config;
    const steps = c.dt > 0 ? Math.round((c.t_end - c.t_start) / c.dt) : NaN;
    const stepsEl = el('p', {
      class: 'hint',
      text: Number.isFinite(steps) ? `${steps.toLocaleString('en')} steps per run.` : '',
    });
    const cfg = (patch: Partial<StudioModel['config']>, label: string, field: string) => {
      const next = cloneModel(cur());
      Object.assign(next.config, patch);
      const n =
        next.config.dt > 0
          ? Math.round((next.config.t_end - next.config.t_start) / next.config.dt)
          : NaN;
      stepsEl.textContent = Number.isFinite(n) ? `${n.toLocaleString('en')} steps per run.` : '';
      this.emit(next, label, field);
    };
    this.form.append(
      el(
        'section',
        {},
        el('h3', { text: 'Model' }),
        this.textField(
          'Name',
          m.metadata.name,
          (v) => {
            const next = cloneModel(cur());
            next.metadata.name = v;
            this.emit(next, 'Rename model', 'name');
          },
          'name'
        ),
        this.textField(
          'Description',
          m.metadata.description ?? '',
          (v) => {
            const next = cloneModel(cur());
            if (v) next.metadata.description = v;
            else delete next.metadata.description;
            this.emit(next, 'Edit description', 'description');
          },
          'description',
          true
        ),
        el('p', {
          class: 'hint',
          text: `${m.nodes.length} symbols · ${m.edges.length} flows. Select a symbol or flow to edit it.`,
        }),
        this.kernelButton(m, 'See what the kernel runs'),
        this.equationsButton(m)
      ),
      el(
        'section',
        {},
        el('h3', { text: 'Run settings' }),
        el(
          'div',
          { class: 'row2' },
          this.numberField(
            'Start time',
            c.t_start,
            (v) => v !== undefined && cfg({ t_start: v }, 'Start time', 't_start'),
            { name: 't_start' }
          ),
          this.numberField(
            'End time',
            c.t_end,
            (v) => v !== undefined && cfg({ t_end: v }, 'End time', 't_end'),
            { name: 't_end' }
          )
        ),
        el(
          'div',
          { class: 'row2' },
          this.numberField(
            'Time step',
            c.dt,
            (v) => v !== undefined && cfg({ dt: v }, 'Time step', 'dt'),
            { name: 'dt' }
          ),
          this.selectField<Method>(
            'Method',
            c.method,
            METHODS.map((x) => ({ value: x, label: x })),
            (v) => v && cfg({ method: v }, 'Method', 'method'),
            'method'
          )
        ),
        stepsEl,
        this.selectField(
          'Time unit',
          m.metadata._time_unit ?? '',
          [
            { value: '', label: '— not set —' },
            ...TIME_UNITS.map((t) => ({ value: t.code, label: t.label })),
          ],
          (v) => {
            // Issue #62: the time in every rate, so units can be checked. Not sent to the kernel.
            const next = cloneModel(cur());
            if (v) next.metadata._time_unit = v;
            else delete next.metadata._time_unit;
            this.emit(next, 'Time unit', 'time_unit');
          },
          'time_unit'
        ),
        this.selectField(
          'Currency',
          modelCurrency(m) ?? '',
          [
            { value: '', label: '— not set —' },
            ...currencies().map((code) => ({
              value: code,
              label: `${code} · ${currencyName(code)}`,
            })),
          ],
          // ADR 0053: what new fiat flows carry and results are reported in. Not sent to the kernel.
          (v) => {
            this.emit(setModelCurrency(cur(), v), 'Currency', 'currency');
            // Exchange rates start from it: redraw them.
            this.renderForm(true);
          },
          'currency'
        ),
        el('p', {
          class: 'hint',
          text: 'Any currency works on a store or flow without adding it to Carriers. The model’s currency is what new fiat money flows carry, and what results are reported in.',
        }),
        el('p', {
          class: 'hint',
          text: 'auto lets the kernel pick the matrix exponential where it can and verify it against RK4.',
        })
      ),
      ...[this.inputsSection(m)].filter((x) => x !== null),
      this.carriersSection(m),
      this.ratesSection(m),
      this.tariffsSection(m),
      this.observationsSection(m),
      this.experimentSection(),
      ...(iconsOf(m).length ? [this.iconsSection(m)] : [])
    );
  }

  /** A loose flow (FR-EDIT-017): what it carries, what it still needs, and Delete. */
  private looseForm(m: StudioModel, f: LooseFlow): void {
    const gaps = looseGaps(f);
    const del = el('button', { type: 'button', class: 'danger' }, icon('trash'), 'Delete flow');
    del.onclick = () =>
      this.emit(removeSelection(m, { kind: 'flow', id: f.id }), `Delete ${f.id}`, undefined, null);
    const end = (what: string, id: string | undefined) =>
      el('li', {
        text: `${what}: ${id ? (findNode(m, id)?.visual.label ?? id) : 'loose'}`,
      });
    this.form.append(
      el(
        'section',
        {},
        el('div', { class: 'kind' }, icon('flow'), el('span', { class: 't', text: f.id })),
        el('p', {
          class: 'warn-text',
          text: `Not connected: drag its loose ${gaps.length > 1 ? 'ends' : 'end'} onto ${gaps.length > 1 ? 'symbols' : 'a symbol'}. Until then the kernel does not see it, and the model cannot run.`,
        }),
        el('ul', { class: 'ends' }, end('From', f.origin), end('To', f.target)),
        this.carrierField(m, f.carrier, (v) => {
          const cur = this._model ?? m;
          const next = cloneModel(cur);
          const x = findLoose(next, f.id);
          if (!x) return;
          if (v) x.carrier = v;
          else delete x.carrier;
          this.emit(next, `Carrier of ${f.id}`, 'carrier');
        }),
        this.moneyField(m, f),
        el('div', { class: 'actions' }, del)
      )
    );
  }

  /**
   * A money flow's currency or coin (issue #72): fiat or crypto, the code, and
   * a Confirm button while it is the palette's default. Null for other flows.
   */
  private moneyField(m: StudioModel, f: ModelEdge | LooseFlow): HTMLElement | null {
    const c = findCarrier(m, f.carrier);
    const kind = moneyOf(c);
    if (!kind) return null;
    const cur = () => this._model ?? m;
    const code = moneyCode(c) ?? '';
    const doubt = moneyDoubt(m, f);
    const type = this.selectField(
      'Money',
      kind,
      [
        { value: 'fiat', label: 'Fiat money (ISO 4217)' },
        { value: 'crypto', label: 'Crypto' },
      ],
      (v) => {
        if (!v || v === kind) return;
        this.emit(
          setFlowType(cur(), f.id, v === 'fiat' ? FIAT_TYPE : CRYPTO_TYPE),
          `Money of ${f.id}`
        );
        this.renderForm(true);
      },
      `money-kind-${f.id}`
    );
    const listId = `money-options-${f.id}`;
    const list = el('datalist', { id: listId });
    if (kind === 'fiat')
      for (const x of currencies()) list.append(el('option', { value: x, text: currencyName(x) }));
    else for (const x of COINS) list.append(el('option', { value: x.code, text: x.name }));
    const input = el('input', {
      type: 'text',
      value: code,
      name: 'money-code',
      list: listId,
      spellcheck: 'false',
      autocomplete: 'off',
      'aria-describedby': `money-hint-${f.id}`,
    });
    input.addEventListener('change', () => {
      const v = input.value.trim().toUpperCase();
      const next = setFlowMoney(cur(), f.id, kind, v);
      if (next === cur()) {
        input.setAttribute('aria-invalid', 'true');
        return;
      }
      this.emit(next, `${kind === 'fiat' ? 'Currency' : 'Coin'} of ${f.id}`);
      this.renderForm(true);
    });
    const confirm =
      f.visual?.money_default && code
        ? (() => {
            const b = el('button', { type: 'button', class: 'primary', text: `Confirm ${code}` });
            b.onclick = () => {
              this.emit(confirmFlowMoney(cur(), f.id), `Confirm ${code} on ${f.id}`);
              this.renderForm(true);
            };
            return b;
          })()
        : null;
    return el(
      'div',
      { class: `money-field${doubt ? ' doubt' : ''}` },
      el(
        'div',
        { class: 'row2' },
        type,
        el('label', { class: 'field' }, kind === 'fiat' ? 'Currency' : 'Coin', input, list)
      ),
      el('p', {
        class: doubt ? 'warn-text' : 'hint',
        id: `money-hint-${f.id}`,
        text: doubt
          ? `${doubt[0]!.toUpperCase()}${doubt.slice(1).replace(/ in the inspector$/, '')}.`
          : `${moneyName(code)}${c?._dti ? `, DTI ${c._dti}` : ''}.`,
      }),
      confirm ? el('div', { class: 'actions' }, confirm) : null
    );
  }

  /**
   * Exchange rates (issue #72, ADR 0021): one row per pair, each with its
   * date and source (NFR-HON-001), typed in or imported from CSV.
   */
  private ratesSection(m: StudioModel): HTMLElement {
    const cur = () => this._model ?? m;
    const rows = rates(m).map((r) => {
      const set = (label: string, field: string, f: (x: typeof r) => void) =>
        this.emit(updateRate(cur(), r.id, f), label, `rate:${r.id}:${field}`);
      const del = iconButton('trash', `Remove rate ${r.base}→${r.quote}`, 'ghost icon danger');
      del.onclick = () => {
        this.emit(removeRate(cur(), r.id), `Remove rate ${r.base}→${r.quote}`);
        this.renderForm(true);
      };
      const problems = rateProblems(r);
      return el(
        'div',
        { class: 'rate', 'data-rate': r.id },
        el(
          'div',
          { class: 'row2' },
          el('span', { class: 'pair', text: `1 ${r.base} =` }),
          r.series
            ? el('span', {
                text: `a series of ${r.series.times.length} points ${r.quote}`,
                title: describeRate(r),
              })
            : this.numberField(
                r.quote,
                r.rate,
                (v) => v !== undefined && set('Rate', 'rate', (x) => (x.rate = v)),
                { name: `rate-value-${r.id}` }
              )
        ),
        el(
          'div',
          { class: 'row2' },
          this.textField(
            'As of',
            r.as_of ?? '',
            (v) => set('Rate date', 'as_of', (x) => (x.as_of = v.trim())),
            `rate-asof-${r.id}`
          ),
          this.textField(
            'Source',
            r.source ?? '',
            (v) => set('Rate source', 'source', (x) => (x.source = v.trim())),
            `rate-source-${r.id}`
          )
        ),
        el(
          'div',
          { class: 'carrier-foot' },
          el('span', {
            class: problems.length ? 'warn-text' : 'hint',
            text: problems.length
              ? problems.join('; ')
              : r.how === 'csv'
                ? 'Imported from CSV'
                : r.how === 'data'
                  ? 'From a data source'
                  : 'Typed in',
          }),
          del
        )
      );
    });
    // Rates start from the model's own currency, when it has one (ADR 0053).
    const base = el('input', {
      type: 'text',
      name: 'rate-base',
      placeholder: modelCurrency(m) ?? 'EUR',
      value: modelCurrency(m) ?? '',
      spellcheck: 'false',
    });
    const quote = el('input', {
      type: 'text',
      name: 'rate-quote',
      placeholder: 'AUD',
      spellcheck: 'false',
    });
    const value = el('input', {
      type: 'number',
      step: 'any',
      name: 'rate-value',
      inputmode: 'decimal',
    });
    const asOf = el('input', { type: 'date', name: 'rate-asof' });
    const source = el('input', {
      type: 'text',
      name: 'rate-source',
      placeholder: 'ECB reference rate',
    });
    const add = el('button', { type: 'submit', text: 'Add rate' });
    const form = el(
      'form',
      { class: 'rate-form' },
      el(
        'div',
        { class: 'row2' },
        el('label', { class: 'field' }, '1 of', base),
        el('label', { class: 'field' }, 'is worth … of', quote)
      ),
      el(
        'div',
        { class: 'row2' },
        el('label', { class: 'field' }, 'Rate', value),
        el('label', { class: 'field' }, 'As of', asOf)
      ),
      el('label', { class: 'field' }, 'Source', source),
      el('div', { class: 'actions' }, add)
    );
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const b = base.value.trim().toUpperCase();
      const q = quote.value.trim().toUpperCase();
      const rate = Number(value.value);
      if (!isMoneyCode(b) || !isMoneyCode(q) || b === q) {
        toast('Give two different currencies or coins, such as EUR and AUD.');
        return;
      }
      if (!(rate > 0)) {
        toast('The rate must be greater than zero.');
        return;
      }
      if (!source.value.trim()) {
        toast('Say where the rate comes from.');
        return;
      }
      const { model } = addRate(cur(), {
        base: b,
        quote: q,
        rate,
        source: source.value.trim(),
        ...(asOf.value ? { as_of: asOf.value } : {}),
      });
      this.emit(model, `Add rate ${b}→${q}`);
      this.renderForm(true);
    });
    // The file input is made on demand, so the inspector keeps one file input (observations').
    const importBtn = el('button', { type: 'button' }, icon('upload'), 'Import rates CSV');
    importBtn.onclick = () => {
      const file = el('input', { type: 'file', accept: '.csv,text/csv,text/plain' });
      file.onchange = () => void readRates(file);
      file.click();
    };
    const readRates = async (file: HTMLInputElement) => {
      const f = file.files?.[0];
      file.value = '';
      if (!f) return;
      const { rates: list, problems } = parseRatesCsv(await f.text(), f.name);
      if (list.length) {
        this.emit(importRates(cur(), list), `Import rates from ${f.name}`);
        this.renderForm(true);
      }
      toast(
        `Imported ${list.length} rate${list.length === 1 ? '' : 's'} from ${f.name}${problems.length ? `; ${problems.join('; ')}` : ''}.`
      );
    };
    return el(
      'section',
      { class: 'rates' },
      el('h3', { text: 'Exchange rates' }),
      ...rows,
      rows.length
        ? null
        : el('p', {
            class: 'hint',
            text: 'Rates between currencies and coins, each with its date and source, so money in different currencies can meet and be reported in one. A CSV needs base, quote and rate columns; date, source and a model time column (for a rate that changes over the run) are optional.',
          }),
      el('details', { class: 'add-rate' }, el('summary', { text: 'Add a rate…' }), form),
      el('div', { class: 'actions' }, importBtn)
    );
  }

  /** What flows carry (FR-TYP-001): picked from the model's carriers, or typed. */
  /**
   * Emergy (issues #35, #76): a source's or constant's transformity, from a
   * cited preset or typed, with where it comes from and whether it is
   * renewable, local or purchased; a unit's branching once emergy is in use.
   */
  private emergySection(
    m: StudioModel,
    n: ModelNode,
    patch: (label: string, field: string, f: (x: ModelNode) => void) => void
  ): HTMLElement | null {
    const source = n.type === 'source' || n.type === 'constant';
    if (!source) {
      if (!emergyInUse(m) || n.type === 'sink') return null;
      return el(
        'section',
        { class: 'emergy' },
        el('h3', { text: 'Emergy' }),
        this.selectField<BranchMode>(
          'Its products are',
          n.output_mode ?? '',
          [
            { value: '', label: '— not said (a split) —' },
            { value: 'partition', label: 'A split: emergy divided by energy' },
            { value: 'replicate', label: 'Co-products: each carries all of it' },
          ],
          (v) =>
            patch('Branching', 'output_mode', (x) =>
              v ? (x.output_mode = v) : delete x.output_mode
            ),
          'output-mode'
        )
      );
    }
    const preset = el('select', { name: 'transformity-preset' });
    preset.append(
      el('option', { value: '', text: '— from a table —' }),
      ...TRANSFORMITY_PRESETS.map((p) =>
        el('option', { value: p.id, text: `${p.label}, ${formatNumber(p.value)} ${p.unit}` })
      )
    );
    preset.onchange = () => {
      const p = TRANSFORMITY_PRESETS.find((x) => x.id === preset.value);
      if (!p) return;
      patch(`Transformity: ${p.label}`, 'quality_input', (x) => {
        x.quality_input = p.value;
        x._quality_source = presetSource(p);
      });
      this.renderForm(true);
    };
    return el(
      'section',
      { class: 'emergy' },
      el('h3', { text: 'Emergy' }),
      this.numberField(
        'Transformity (sej per unit)',
        n.quality_input,
        (v) =>
          patch('Transformity', 'quality_input', (x) => {
            if (v === undefined || v < 0) {
              delete x.quality_input;
              delete x._quality_source;
            } else {
              if (x.quality_input !== v) delete x._quality_source;
              x.quality_input = v;
            }
          }),
        { optional: true, name: 'quality_input' }
      ),
      el('label', {}, 'Preset', preset),
      n._quality_source
        ? el('p', { class: 'hint', 'data-role': 'quality-source', text: n._quality_source })
        : n.quality_input !== undefined
          ? el('p', { class: 'hint warn-text', text: 'Typed: say where it comes from.' })
          : null,
      this.selectField<EmergyClass>(
        'Kind of emergy',
        n._emergy_class ?? '',
        [
          { value: '', label: '— not said —' },
          { value: 'R', label: 'R: renewable' },
          { value: 'N', label: 'N: local non-renewable' },
          { value: 'F', label: 'F: purchased' },
        ],
        (v) =>
          patch('Kind of emergy', '_emergy_class', (x) =>
            v ? (x._emergy_class = v) : delete x._emergy_class
          ),
        'emergy-class'
      )
    );
  }

  private carrierField(
    m: StudioModel,
    value: string | undefined,
    commit: (v: string) => void,
    inherited?: { id: string; from: string }
  ): HTMLLabelElement {
    const listId = 'carrier-options';
    const input = el('input', {
      type: 'text',
      value: value ?? '',
      name: 'carrier',
      list: listId,
      spellcheck: 'false',
    });
    input.addEventListener('input', () => commit(input.value.trim()));
    const list = el('datalist', { id: listId });
    for (const c of m.carriers ?? []) {
      list.append(el('option', { value: c.id, text: `${c._label ?? c.id} · ${unitOf(c) ?? '?'}` }));
    }
    // Fiat money is built in (ADR 0053): the model's currency and the common ones, undeclared.
    const offered = [modelCurrency(m), 'AUD', 'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'NZD', 'CAD'];
    for (const code of new Set(offered)) {
      if (!code || (m.carriers ?? []).some((c) => c.id === code.toLowerCase())) continue;
      list.append(
        el('option', { value: code.toLowerCase(), text: `${currencyName(code)} · ${code}` })
      );
    }
    const c = findCarrier(m, value);
    const kind = c ? kindOf(c) : undefined;
    const builtin = c !== undefined && !(m.carriers ?? []).some((x) => x.id === c.id);
    const from = inherited ? findCarrier(m, inherited.id) : undefined;
    return el(
      'label',
      { class: 'field' },
      'Carrier',
      input,
      list,
      el('span', {
        class: 'hint',
        text: c
          ? builtin
            ? `${c._label ?? c.id}: fiat money, built in (${unitOf(c)}).`
            : `${c._label ?? c.id}: ${kind ?? 'kind unknown'}${unitOf(c) ? `, in ${unitOf(c)}` : ''}`
          : value
            ? 'Not in the model’s carriers: add it under Carriers (select nothing), or type a currency code such as aud.'
            : inherited
              ? `Carries what ${inherited.from} holds: ${from?._label ?? inherited.id}${from && unitOf(from) ? ` (${unitOf(from)})` : ''}. Set one only if this flow carries something else.`
              : 'What flows: pick one of the model’s carriers, or type a currency code such as aud.',
      })
    );
  }

  /** What a flow with no carrier of its own carries, and whose it is (ADR 0053). */
  private inheritedCarrier(m: StudioModel, e: ModelEdge): { id: string; from: string } | undefined {
    if (e.carrier !== undefined) return undefined;
    const id = flowCarrierId(m, e);
    if (id === undefined) return undefined;
    const n = m.nodes.find((x) => x.carrier === id && (x.id === e.origin || x.id === e.target));
    return { id, from: `“${n?.visual.label ?? n?.id ?? id}”` };
  }

  /** The model's carriers (FR-TYP-001, ADR 0015): unit, currency, kind. */
  private carriersSection(m: StudioModel): HTMLElement {
    const cur = () => this._model ?? m;
    const rows = (m.carriers ?? []).map((c) => {
      const kind = kindOf(c);
      const money = c._currency !== undefined ? 'fiat' : c._dti !== undefined ? 'token' : '';
      const set = (label: string, field: string, f: (x: Carrier) => void) =>
        this.emit(updateCarrier(cur(), c.id, f), label, `carrier:${c.id}:${field}`);
      const idInput = el('input', {
        type: 'text',
        value: c.id,
        name: `carrier-id-${c.id}`,
        spellcheck: 'false',
      });
      idInput.addEventListener('change', () => {
        const next = renameCarrier(cur(), c.id, idInput.value.trim());
        if (next === cur()) {
          idInput.setAttribute('aria-invalid', 'true');
          return;
        }
        this.emit(next, `Rename carrier ${c.id}`);
        this.renderForm(true);
      });
      const measure = this.selectField(
        'Measured as',
        money,
        [
          { value: '', label: 'A unit (UCUM)' },
          { value: 'fiat', label: 'Money: a currency (ISO 4217)' },
          { value: 'token', label: 'Money: a digital token (ISO 24165)' },
        ],
        (v) => {
          this.emit(
            updateCarrier(cur(), c.id, (x) => {
              delete x._currency;
              delete x._dti;
              if (v === 'fiat') x._currency = 'AUD';
              if (v === 'token') x._dti = '';
            }),
            'Carrier measure'
          );
          this.renderForm(true);
        },
        `carrier-measure-${c.id}`
      );
      const currencyList = el('datalist', { id: 'currency-options' });
      for (const code of currencies())
        currencyList.append(el('option', { value: code, text: currencyName(code) }));
      const amount =
        money === 'fiat'
          ? (() => {
              const input = el('input', {
                type: 'text',
                value: c._currency ?? '',
                name: `carrier-currency-${c.id}`,
                list: 'currency-options',
                spellcheck: 'false',
              });
              input.addEventListener('input', () =>
                set('Currency', 'currency', (x) => (x._currency = input.value.trim().toUpperCase()))
              );
              return el('label', { class: 'field' }, 'Currency', input, currencyList);
            })()
          : money === 'token'
            ? this.textField(
                'Digital token (DTI)',
                c._dti ?? '',
                (v) => set('Token', 'dti', (x) => (x._dti = v.trim().toUpperCase())),
                `carrier-dti-${c.id}`
              )
            : this.textField(
                'Unit (UCUM)',
                c.unit ?? '',
                (v) => set('Unit', 'unit', (x) => (x.unit = v.trim())),
                `carrier-unit-${c.id}`
              );
      const needKind = !money && kindOfUnit(c.unit) === undefined;
      const del = iconButton('trash', `Remove carrier ${c.id}`, 'ghost icon danger');
      del.onclick = () => {
        this.emit(removeCarrier(cur(), c.id), `Remove carrier ${c.id}`);
        this.renderForm(true);
      };
      return el(
        'div',
        { class: 'carrier', 'data-carrier': c.id },
        el(
          'div',
          { class: 'row2' },
          el('label', { class: 'field' }, 'Id', idInput),
          this.textField(
            'Name',
            c._label ?? '',
            (v) => set('Carrier name', 'label', (x) => (x._label = v)),
            `carrier-label-${c.id}`
          )
        ),
        el('div', { class: 'row2' }, measure, amount),
        needKind
          ? this.selectField<CarrierKind>(
              'Kind (the unit cannot tell)',
              c._kind ?? '',
              [
                { value: '', label: '— choose —' },
                ...CARRIER_KINDS.filter((k) => k !== 'monetary').map((k) => ({
                  value: k,
                  label: k,
                })),
              ],
              (v) => set('Carrier kind', 'kind', (x) => (v ? (x._kind = v) : delete x._kind)),
              `carrier-kind-${c.id}`
            )
          : null,
        el(
          'div',
          { class: 'carrier-foot' },
          el('span', {
            class: 'hint',
            text: `${kind ?? 'kind unknown'}${kind === 'monetary' && c._currency ? ` · ${currencyName(c._currency)}` : ''} · ${conservedOf(c) ? 'conserved' : 'not conserved'}`,
          }),
          del
        )
      );
    });
    const add = this.selectField(
      'Add a carrier',
      '',
      [
        { value: '', label: '— choose —' },
        ...CARRIER_PRESETS.map((p) => ({ value: p.id, label: `${p._label} (${unitOf(p)})` })),
        { value: '*', label: 'Other…' },
      ],
      (v) => {
        if (!v) return;
        const preset = CARRIER_PRESETS.find((p) => p.id === v) ?? { id: 'carrier' };
        const { model } = addCarrier(cur(), preset);
        this.emit(model, `Add carrier ${preset.id}`);
        this.renderForm(true);
      },
      'add-carrier'
    );
    return el(
      'section',
      { class: 'carriers' },
      el('h3', { text: 'Carriers' }),
      el('p', {
        class: 'hint',
        text: 'What flows, in Odum’s sense (his Code): each with a UCUM unit, or an ISO 4217 currency or ISO 24165 token for money. Money draws dashed and information dotted.',
      }),
      ...rows,
      add
    );
  }

  /**
   * Odum's transaction on a flow (FR-TRX-001): money flows against what it
   * buys. Invalid until the counter-flow exists; this section adds it.
   */
  private transactionSection(m: StudioModel, e: ModelEdge): HTMLElement {
    const cur = () => this._model ?? m;
    const trx = transactionOf(m, e);
    const head = el('h3', { text: 'Transaction' });
    if (!trx) {
      const box = el('input', { type: 'checkbox', name: 'transaction' });
      box.onchange = () => {
        this.emit(toggleTransaction(cur(), e.id), `Transaction on ${e.id}`);
        this.renderForm(true);
      };
      return el(
        'section',
        { class: 'transaction' },
        head,
        el(
          'label',
          { class: 'check' },
          box,
          el('span', { text: 'Transaction on this flow: it is paid for by a money counter-flow' })
        )
      );
    }
    const marked = trx.marked;
    const partner = partnerOf(m, marked);
    const link = (x: ModelEdge) => {
      const b = el('button', { type: 'button', text: x.id });
      b.onclick = () => this.selectRef({ kind: 'edge', id: x.id });
      return b;
    };
    const off = el('button', {
      type: 'button',
      text: 'Remove transaction',
      name: 'remove-transaction',
    });
    off.onclick = () => {
      this.emit(toggleTransaction(cur(), marked.id), `Remove transaction on ${marked.id}`);
      this.renderForm(true);
    };
    const section = el('section', { class: 'transaction' }, head);
    if (marked !== e) {
      section.append(
        el(
          'div',
          { class: 'links' },
          el('span', { class: 'hint', text: 'Pays for' }),
          link(marked)
        ),
        el('p', {
          class: 'hint',
          text: 'This flow is the money side of a transaction; its purpose and tags are on the other flow.',
        }),
        el('div', { class: 'actions' }, off)
      );
      return section;
    }
    // Purpose (COICOP 2018) and tags.
    const purpose = marked.visual?.transaction?.purpose ?? '';
    const division = purpose.slice(0, 2);
    const purposeSel = this.selectField(
      'Purpose (COICOP 2018)',
      COICOP_DIVISIONS[division] ? division : '',
      [
        { value: '', label: '— none —' },
        ...Object.entries(COICOP_DIVISIONS).map(([k, v]) => ({ value: k, label: `${k} ${v}` })),
      ],
      (v) => {
        this.emit(
          updateTransaction(cur(), marked.id, (t) => (v ? (t.purpose = v) : delete t.purpose)),
          'Transaction purpose'
        );
        this.renderForm(true);
      },
      'purpose'
    );
    const fine = this.textField(
      'Finer COICOP code (optional)',
      purpose.length > 2 ? purpose : '',
      (v) => {
        const code = v.trim();
        if (code && !isCoicop(code)) return;
        this.emit(
          updateTransaction(cur(), marked.id, (t) =>
            code ? (t.purpose = code) : division ? (t.purpose = division) : delete t.purpose
          ),
          'Transaction purpose',
          'purpose-code'
        );
      },
      'purpose_code'
    );
    const tags = this.textField(
      'Tags (comma-separated)',
      (marked.visual?.transaction?.tags ?? []).join(', '),
      (v) =>
        this.emit(
          updateTransaction(cur(), marked.id, (t) => {
            const list = v
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean);
            if (list.length) t.tags = list;
            else delete t.tags;
          }),
          'Transaction tags',
          'tags'
        ),
      'tags'
    );
    if (partner) {
      const money = trx.money;
      const goods = trx.goods;
      const fixed =
        money &&
        goods &&
        money.logic === 'constant' &&
        goods.logic === 'constant' &&
        !money.forcing &&
        !goods.forcing
          ? impliedPrice(money.params.k, goods.params.k)
          : undefined;
      section.append(
        el(
          'div',
          { class: 'links' },
          el('span', { class: 'hint', text: 'Counter-flow' }),
          link(partner)
        ),
        el('p', {
          class: 'hint',
          text: marked.visual?.transaction?.billing
            ? 'Billed: the price is the tariff’s, and the money flow’s own rate is not used while billed (ADR 0032).'
            : fixed !== undefined && money && goods
              ? `Implied price at these rates: ${formatNumber(fixed)} ${priceUnit(m, money, goods)}. Each flow keeps its own rate until the kernel prices the pair (K-9).`
              : 'Each flow keeps its own rate until the kernel prices the pair (K-9); during a run the diagram shows the implied price.',
        })
      );
    } else {
      section.append(
        el('p', {
          class: 'hint warn-text',
          text: 'Invalid until it has a money counter-flow running the other way.',
        }),
        this.counterFlowForm(m, marked)
      );
    }
    section.append(purposeSel, fine, tags);
    if (partner) section.append(this.billingFields(m, marked));
    section.append(el('div', { class: 'actions' }, off));
    return section;
  }

  /**
   * Pay as you go or billed (issue #79, ADR 0032): a billed transaction builds
   * up an amount owed at its seller's tariff and pays it on billing dates.
   */
  private billingFields(m: StudioModel, marked: ModelEdge): HTMLElement {
    const cur = () => this._model ?? m;
    const billing = marked.visual?.transaction?.billing;
    const wrap = el('div', { class: 'billing' });
    const mode = this.selectField(
      'Payment',
      billing ? 'billed' : 'payg',
      [
        { value: 'payg', label: 'Pay as you go' },
        { value: 'billed', label: 'Billed: an amount owed, paid on billing dates' },
      ],
      (v) => {
        const unit = timeUnitOf(cur());
        // Quarterly by default, in the model's time unit where it has one.
        const period = unit ? (91.3125 * 86400) / unit.factor : 3;
        this.emit(
          setBilling(cur(), marked.id, v === 'billed' ? { period, first: period } : undefined),
          v === 'billed' ? `Bill ${marked.id}` : `Pay as you go for ${marked.id}`
        );
        this.renderForm(true);
      },
      'billing'
    );
    wrap.append(mode);
    if (!billing) return wrap;
    const set = (patch: Partial<Billing>, label: string, field: string) => {
      const b = cur().edges.find((x) => x.id === marked.id)?.visual?.transaction?.billing;
      if (!b) return;
      const next: Billing = { ...b, ...patch };
      if (next.terms === undefined) delete next.terms;
      this.emit(setBilling(cur(), marked.id, next), label, field);
    };
    const unitCode = cur().metadata._time_unit;
    const tu = unitCode ? ` (${unitCode})` : '';
    const billed = billedTransactions(m).find(
      (b) => b.goods.id === marked.id || b.money.id === marked.id
    );
    const tariffSel = this.selectField(
      'Tariff',
      billing.tariff ?? '',
      [
        {
          value: '',
          label:
            billed?.from && billed.from.kind !== 'override'
              ? `From ${billed.from.label}: ${billed.tariff?.label ?? ''}`
              : 'The seller’s (none attached)',
        },
        ...tariffsOf(m).map((t) => ({ value: t.id, label: `Override: ${t.label}` })),
      ],
      (v) => {
        set(v ? { tariff: v } : { tariff: undefined }, 'Bill tariff', 'bill-tariff');
        this.renderForm(true);
      },
      'bill-tariff'
    );
    wrap.append(
      this.numberField(
        `Billing period${tu}`,
        billing.period,
        (v) => v !== undefined && v > 0 && set({ period: v }, 'Billing period', 'bill-period'),
        { name: 'bill-period' }
      ),
      this.numberField(
        `First bill at${tu}`,
        billing.first,
        (v) => v !== undefined && set({ first: v }, 'First bill', 'bill-first'),
        { name: 'bill-first' }
      ),
      this.numberField(
        `Paid after${tu}`,
        billing.terms,
        (v) => set({ terms: v }, 'Payment terms', 'bill-terms'),
        { name: 'bill-terms', optional: true }
      ),
      tariffSel,
      el('p', {
        class: 'hint',
        text: billed?.tariff
          ? `${billed.from?.kind === 'override' ? 'Overridden here' : `Inherited from ${billed.from?.label}`}. Usage × ${blocksText(billed.tariff.usage)} per unit builds up an amount owed; each bill pays it from “${billed.money.origin}” to “${billed.money.target}”. The code view shows how it compiles.`
          : 'Attach a tariff to the seller under Tariffs (select nothing), or choose one here.',
      })
    );
    return wrap;
  }

  /** Sellers' tariffs (issue #79, ADR 0032): usage blocks, a fixed charge, dated changes. */
  private tariffsSection(m: StudioModel): HTMLElement {
    const cur = () => this._model ?? m;
    const sellers = [
      { value: '', label: '— none —' },
      ...m.nodes.map((n) => ({ value: n.id, label: n.visual.label ?? n.id })),
      ...(m._diagram.groups ?? []).map((g) => ({ value: g.id, label: `Group: ${g.label}` })),
    ];
    const rows = tariffsOf(m).map((t) => {
      const set = (label: string, field: string, f: (x: Tariff) => void) =>
        this.emit(updateTariff(cur(), t.id, f), label, `tariff:${t.id}:${field}`);
      const del = el('button', { type: 'button', text: 'Remove tariff', name: 'remove-tariff' });
      del.onclick = () => {
        this.emit(removeTariff(cur(), t.id), `Remove tariff ${t.label}`);
        this.renderForm(true);
      };
      const blocks = this.textField(
        'Usage price per unit (blocks: 2 up to 10; 4)',
        blocksText(t.usage),
        (v) => {
          const b = parseBlocksText(v);
          if (b) set('Tariff usage price', 'usage', (x) => (x.usage = b));
        },
        'tariff-usage'
      );
      const changes = this.textField(
        'Price changes (one per line: 6: 3.5 | fixed 1)',
        changesText(t.changes),
        (v) => {
          const c = parseChangesText(v);
          if (c) set('Tariff price changes', 'changes', (x) => (x.changes = c));
        },
        'tariff-changes',
        true
      );
      const example = el('input', { type: 'checkbox', name: 'tariff-example' });
      example.checked = t.example === true;
      example.onchange = () =>
        set('Tariff example', 'example', (x) =>
          example.checked ? (x.example = true) : delete x.example
        );
      return el(
        'fieldset',
        { class: 'tariff', 'data-tariff': t.id },
        el('legend', { text: t.label }),
        this.textField(
          'Name',
          t.label,
          (v) => set('Tariff name', 'label', (x) => (x.label = v)),
          'tariff-label'
        ),
        this.selectField(
          'Seller',
          t.seller ?? '',
          sellers,
          (v) => {
            set('Tariff seller', 'seller', (x) => (v ? (x.seller = v) : delete x.seller));
            this.renderForm(true);
          },
          'tariff-seller'
        ),
        this.textField(
          'Currency',
          t.currency ?? '',
          (v) =>
            set('Tariff currency', 'currency', (x) =>
              v.trim() ? (x.currency = v.trim().toUpperCase()) : delete x.currency
            ),
          'tariff-currency'
        ),
        blocks,
        this.numberField(
          `Fixed charge per ${t.fixed_per ?? 'd'}`,
          t.fixed,
          (v) =>
            set('Tariff fixed charge', 'fixed', (x) =>
              v === undefined ? delete x.fixed : (x.fixed = v)
            ),
          { name: 'tariff-fixed', optional: true }
        ),
        changes,
        this.textField(
          'Source',
          t.source ?? '',
          (v) =>
            set('Tariff source', 'source', (x) => (v.trim() ? (x.source = v) : delete x.source)),
          'tariff-source'
        ),
        el('label', { class: 'check' }, example, el('span', { text: 'Synthetic example prices' })),
        el('div', { class: 'actions' }, del)
      );
    });
    const add = el('button', { type: 'button', text: 'Add tariff', name: 'add-tariff' });
    add.onclick = () => {
      this.emit(addTariff(cur(), { label: 'Tariff', usage: [{ price: 1 }] }).model, 'Add tariff');
      this.renderForm(true);
    };
    return el(
      'section',
      { class: 'tariffs' },
      el('h3', { text: 'Tariffs' }),
      el('p', {
        class: 'hint',
        text: 'What a seller charges for billed transactions: a usage price per unit, in blocks if it rises with use, a fixed charge, and new prices from later dates. A billed transaction takes its seller’s tariff.',
      }),
      ...rows,
      el('div', { class: 'actions' }, add)
    );
  }

  /** Draw the money flow that pays for a marked flow (FR-TRX-001). */
  private counterFlowForm(m: StudioModel, e: ModelEdge): HTMLElement {
    const cur = () => this._model ?? m;
    const moneyStores = m.nodes.filter(
      (n) => symbolFor(n.type).holdsState && kindOfCarrierId(m, n.carrier) === 'monetary'
    );
    const options = [
      { value: '+', label: 'A new money storage' },
      ...m.nodes
        .filter((n) => n.type !== 'sink')
        .map((n) => ({ value: n.id, label: n.visual.label ?? n.id })),
    ];
    let payer = moneyStores[0]?.id ?? '+';
    let payee = moneyStores.find((n) => n.id !== payer)?.id ?? '+';
    const monetary = (m.carriers ?? []).filter((c) => kindOf(c) === 'monetary');
    let currency = monetary[0]?.id ?? 'AUD';
    let k = 1;
    const go = el(
      'button',
      { type: 'button', class: 'primary', name: 'add-counter-flow' },
      'Add counter-flow'
    );
    go.onclick = () => {
      const o = findNode(cur(), e.origin);
      const t = findNode(cur(), e.target);
      const at = (n: typeof o, dy: number) => ({ x: n?.visual.x ?? 0, y: (n?.visual.y ?? 0) + dy });
      // The payer is on the receiving side; the payee on the supplying side.
      const { model, id } = addCounterFlow(cur(), e.id, {
        payer: payer === '+' ? at(t, 160) : payer,
        payee: payee === '+' ? at(o, 160) : payee,
        carrier: currency,
        k,
      });
      if (!id) {
        toast('Choose two different ends and a currency for the counter-flow.');
        return;
      }
      this.emit(model, `Counter-flow for ${e.id}`, undefined, { kind: 'edge', id: e.id });
      this.renderForm(true);
    };
    return el(
      'div',
      { class: 'counter-form' },
      this.selectField('Paid from', payer, options, (v) => (payer = v || '+'), 'payer'),
      this.selectField('Paid to', payee, options, (v) => (payee = v || '+'), 'payee'),
      el(
        'div',
        { class: 'row2' },
        monetary.length
          ? this.selectField(
              'Money',
              currency,
              monetary.map((c) => ({ value: c.id, label: `${c._label ?? c.id} (${unitOf(c)})` })),
              (v) => v && (currency = v),
              'counter-carrier'
            )
          : this.textField(
              'Currency (ISO 4217)',
              currency,
              (v) => (currency = v.trim().toUpperCase()),
              'counter-currency'
            ),
        this.numberField('Amount per unit time', k, (v) => v !== undefined && (k = v), {
          name: 'counter-k',
        })
      ),
      el('div', { class: 'actions' }, go)
    );
  }

  /**
   * Read a picture file as a data URL the icon view will draw (FR-EDIT-014),
   * or say why not. Nothing leaves the browser.
   */
  private async readIcon(f: File): Promise<string | null> {
    const ext = f.name.toLowerCase().split('.').pop() ?? '';
    const types: Record<string, string> = {
      svg: 'image/svg+xml',
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      gif: 'image/gif',
    };
    const type = Object.values(types).includes(f.type) ? f.type : types[ext];
    if (!type) {
      toast(`${f.name} is not an SVG, PNG, JPEG, WebP or GIF picture.`);
      return null;
    }
    const bytes = new Uint8Array(await f.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000)
      bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const href = `data:${type};base64,${btoa(bin)}`;
    if (!isIconHref(href)) {
      toast(
        `${f.name} is too large for an icon (at most ${Math.floor((MAX_ICON_CHARS * 3) / 4 / 1024)} KB).`
      );
      return null;
    }
    return href;
  }

  /**
   * A switch's state at the playback time: on (passing flow) or off, and the
   * level it reads against its threshold. Its sensor is the origin of its
   * second flow in, or of its only one.
   */
  private switchStateField(): HTMLElement {
    this.switchStateEl = el('p', { class: 'hint switch-state', 'aria-live': 'polite' });
    this.renderSwitchState();
    return this.switchStateEl;
  }

  /**
   * The colour a symbol's level is filled with, or a source's background
   * (#73): picked, one of a few to start from, or back to the default.
   */
  private fillField(m: StudioModel, n: ModelNode): HTMLElement {
    const cur = () => this._model ?? m;
    const bg = n.type === 'source';
    const name = bg ? 'Background colour' : 'Fill colour';
    const theme = getComputedStyle(this).getPropertyValue('--fill-level').trim();
    const picker = el('input', {
      type: 'color',
      name: 'fill',
      value: n.visual.fill ?? (isFillColour(theme) ? theme : '#cfd2d6'),
      'aria-label': name,
    });
    const reset = el('button', {
      type: 'button',
      class: 'ghost',
      text: 'Default colour',
      title: bg ? 'Back to no background' : 'Back to the theme’s light gray',
    });
    const set = (fill: string | undefined) => {
      const next = setNodeFill(cur(), n.id, fill);
      if (fill) picker.value = fill;
      reset.disabled = !fill;
      if (next !== cur()) this.emit(next, `${name} of ${n.visual.label ?? n.id}`, 'fill');
    };
    picker.addEventListener('input', () => set(picker.value));
    reset.disabled = !n.visual.fill;
    reset.onclick = () => set(undefined);
    const swatches = FILL_SWATCHES.map((s) => {
      const b = el('button', { type: 'button', class: 'swatch', title: s.label, text: s.label });
      // A constant colour from the list above, never one read from the model.
      b.style.setProperty('--swatch', s.colour);
      b.onclick = () => set(s.colour);
      return b;
    });
    return el(
      'div',
      { class: 'fill-field' },
      el('label', { class: 'field' }, name, el('span', { class: 'fill-row' }, picker, reset)),
      el('div', { class: 'swatches', role: 'group', 'aria-label': `${name}s` }, ...swatches)
    );
  }

  /** What a symbol is drawn as in the icon view (FR-EDIT-014): a built-in, the model's own, or a new one. */
  private iconField(m: StudioModel, n: ModelNode): HTMLElement {
    const cur = () => this._model ?? m;
    const own = iconsOf(m);
    const file = el('input', {
      type: 'file',
      accept:
        'image/svg+xml,image/png,image/jpeg,image/webp,image/gif,.svg,.png,.jpg,.jpeg,.webp,.gif',
      hidden: '',
      name: 'icon-file',
    });
    file.onchange = async () => {
      const f = file.files?.[0];
      file.value = '';
      if (!f) return;
      const href = await this.readIcon(f);
      if (!href) return;
      const { model, id } = addIcon(cur(), f.name, href, n.id);
      if (id) {
        this.emit(model, `Icon for ${n.id}`);
        this.renderForm(true);
      }
    };
    const field = this.selectField(
      'Icon (in the icon view)',
      n.visual.icon ?? '',
      [
        { value: '', label: defaultIconChoice(n.type) },
        ...own.map((i) => ({ value: i.id, label: `${i.label} (this model’s)` })),
        ...BUILTIN_ICONS.map((i) => ({ value: `builtin:${i.name}`, label: i.label })),
        { value: '+', label: 'Add your own picture…' },
      ],
      (v) => {
        if (v === '+') {
          file.click();
          this.renderForm(true);
          return;
        }
        this.emit(setNodeIcon(cur(), n.id, v || undefined), `Icon for ${n.id}`, 'icon');
      },
      'icon'
    );
    return el('div', {}, field, file);
  }

  /** The model's own pictures for the icon view (FR-EDIT-014). */
  private iconsSection(m: StudioModel): HTMLElement {
    const own = iconsOf(m);
    const cur = () => this._model ?? m;
    const rows = own.map((i) => {
      const used = m.nodes.filter((n) => n.visual.icon === i.id).length;
      const del = iconButton('trash', `Remove ${i.label}`, 'ghost icon danger');
      del.onclick = () => {
        this.emit(removeIcon(cur(), i.id), `Remove icon ${i.label}`);
        this.renderForm(true);
      };
      return el(
        'li',
        { class: 'own-icon', 'data-icon': i.id },
        el('img', { src: i.href, alt: '', width: '28', height: '28' }),
        el('span', { text: `${i.label} · ${used} symbol${used === 1 ? '' : 's'}` }),
        del
      );
    });
    return el(
      'section',
      {},
      el('h3', { text: 'Icons' }),
      el('p', {
        class: 'hint',
        text: 'Pictures this model’s symbols are drawn as in the icon view. They are saved in the model file.',
      }),
      el('ul', { class: 'own-icons' }, ...rows)
    );
  }

  /**
   * Which of a symbol's or flow's inputs the assistant set, and why (ADR
   * 0016). Editing one, or calibrating it, replaces the mark.
   */
  /** A mark of where an input comes from (#73), as an inline picture beside its words. */
  private originMark(o: InputOrigin): HTMLElement {
    const span = el('span', { class: `input-mark ${o.kind}`, 'data-input': o.kind });
    // Static markup from a fixed table, chosen by kind, never built from data.
    span.innerHTML = inputMarkSvg(o.kind);
    return span;
  }

  /** Where a symbol's numbers come from (#73): its mark, which, and from where. */
  private originLine(o: InputOrigin | undefined): HTMLElement | null {
    if (!o) return null;
    return el(
      'p',
      { class: 'input-origin', role: 'note', 'data-input': o.kind },
      this.originMark(o),
      el('span', {}, el('strong', { text: o.label }), ` · ${o.detail}`)
    );
  }

  /**
   * Every input of the model in one table (#73): each source and constant,
   * and anything bound to data, with where its numbers come from.
   */
  private inputsSection(m: StudioModel): HTMLElement | null {
    const rows = m.nodes.flatMap((n) => {
      const o = inputOrigin(m, n);
      if (!o) return [];
      const show = el('button', {
        type: 'button',
        text: n.visual.label ?? n.id,
        title: `Select ${n.id}`,
      });
      show.onclick = () => this.selectRef({ kind: 'node', id: n.id });
      return [
        el(
          'tr',
          { 'data-input-row': n.id },
          el('td', {}, show),
          el('td', { class: 'origin' }, this.originMark(o), el('span', { text: o.label })),
          el('td', { class: 'detail', text: o.detail })
        ),
      ];
    });
    if (rows.length === 0) return null;
    return el(
      'section',
      { class: 'inputs' },
      el('h3', { text: 'Inputs' }),
      el(
        'table',
        { class: 'inputs-table' },
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            el('th', { text: 'Symbol' }),
            el('th', { text: 'From' }),
            el('th', { text: 'Which' })
          )
        ),
        el('tbody', {}, ...rows)
      ),
      el('p', {
        class: 'hint',
        text: 'Where each input’s numbers come from: a fixed value, a forcing function, real data, a calibration or an example.',
      })
    );
  }

  private assumedNote(m: StudioModel, kind: 'node' | 'edge', id: string): HTMLElement | null {
    const marks = marksFor(m, kind, id).filter((x) => x.mark.by === 'assistant');
    if (marks.length === 0) return null;
    return el(
      'div',
      { class: 'assumed-note', role: 'note' },
      el('strong', { text: '≈ Assumed by the assistant, not from data' }),
      el(
        'ul',
        {},
        ...marks.map((x) =>
          el('li', {
            text: `${x.field.replace(/^params\./, '')}${x.mark.why ? `: ${x.mark.why}` : ''}${x.mark.model ? ` (${x.mark.model})` : ''}`,
          })
        )
      ),
      el('p', { class: 'hint', text: 'Edit a value, or calibrate it, to replace the assumption.' })
    );
  }

  /** Repeats of an experiment, each calibrated on its own readings (issue #101). */
  private experimentSection(): HTMLElement {
    const sec = document.createElement('experiment-section') as ExperimentSection;
    sec.current = () => this._model;
    sec.onEdit = (model, label) => {
      this.emit(model, label);
      this.renderForm(true);
    };
    sec.render();
    return sec;
  }

  /** Observed data to fit runs against (FR-OBS-001). */
  private observationsSection(m: StudioModel): HTMLElement {
    const cur = () => this._model ?? m;
    const file = el('input', {
      type: 'file',
      accept: '.csv,text/csv,text/plain,.json,application/json',
      multiple: '',
      hidden: '',
      name: 'observations-file',
    });
    const importBtn = el('button', { type: 'button' }, icon('upload'), 'Import CSV');
    importBtn.title =
      'A CSV of observations; with a placed block, also its .provenance.json sidecar (issue #46)';
    importBtn.onclick = () => file.click();
    // Issues #99 and #100: a worksheet out, raw readings back in through a measurement method.
    const enter = el('button', { type: 'button' }, icon('table'), 'Enter readings…');
    enter.onclick = () => {
      const host = this.closest('studio-page') ?? document.body;
      let dlg = host.querySelector<ReadingsDialog>(':scope > readings-dialog');
      if (!dlg) {
        dlg = document.createElement('readings-dialog') as ReadingsDialog;
        host.append(dlg);
      }
      dlg.onApply = (next, label) => {
        this.emit(next, label);
        this.renderForm(true);
      };
      dlg.open(cur());
    };
    file.onchange = async () => {
      const files = [...(file.files ?? [])];
      file.value = '';
      if (files.length === 0) return;
      const texts = await Promise.all(files.map(async (x) => ({ f: x, text: await x.text() })));
      const side = texts.find((x) => isSidecar(x.f.name, x.text));
      let sidecar: Sidecar | null = null;
      try {
        sidecar = side ? parseSidecar(side.text) : null;
      } catch {
        sidecar = null;
      }
      const csvs = texts.filter((x) => x !== side);
      if (csvs.length === 0) {
        toast('Choose the CSV with its sidecar: the sidecar alone has no data.');
        return;
      }
      for (const { f, text } of csvs) {
        try {
          // Issue #46: a model with placed blocks maps columns by their measures.
          if (placedMeasures(cur()).size > 0 || sidecar) {
            const { model, notes } = importMeasures(cur(), text, f.name, sidecar);
            this.emit(model, `Import ${f.name}`);
            toast(
              `Imported ${f.name}${sidecar ? ` from ${sidecar.source}` : ''}.${notes.length ? ` ${notes.join(' ')}` : ''}`
            );
            continue;
          }
          // Issue #32: an SDMX-CSV download (ABS Data Explorer, Eurostat…) is read by its periods.
          const sdmx = isSdmxCsv(text) ? observationsFromSdmx(text, cur(), f.name) : null;
          const added = sdmx ? sdmx.series : observationsFromCsv(text, cur(), f.name);
          const next = cloneModel(cur());
          next._observations = [...(next._observations ?? []), ...added];
          this.emit(next, `Import ${f.name}`);
          const unmapped = added.filter((o) => !o.target).length;
          const timing = sdmx
            ? ` SDMX periods from ${sdmx.origin} at t = ${formatNumber(cur().config.t_start)}, in ${sdmx.timeUnit}s.`
            : '';
          toast(
            `Imported ${added.length} series from ${f.name}${unmapped ? `; ${unmapped} need a target` : ''}.${timing}`
          );
        } catch (err) {
          toast(`Couldn't read ${f.name}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
      this.renderForm(true);
    };
    const targets = [{ value: '', label: '— not compared —' }, ...observationTargets(m)];
    const rows = (m._observations ?? []).map((o) => {
      const del = iconButton('trash', `Remove ${o.name}`, 'ghost icon danger');
      del.onclick = () => {
        const next = cloneModel(cur());
        next._observations = (next._observations ?? []).filter((x) => x.id !== o.id);
        if (next._observations.length === 0) delete next._observations;
        this.emit(next, `Remove ${o.name}`);
        this.renderForm(true);
      };
      const select = this.selectField(
        `${o.name} · ${o.times.length} points`,
        o.target ?? '',
        targets,
        (v) => {
          const next = cloneModel(cur());
          const x = next._observations?.find((y) => y.id === o.id);
          if (x) x.target = v || null;
          this.emit(next, `Compare ${o.name}`);
        },
        `obs-${o.id}`
      );
      const unit = this.textField(
        'Unit',
        o.unit ?? '',
        (v) => {
          // Issue #62: checked against the target's unit, and converted when compatible.
          const next = cloneModel(cur());
          const x = next._observations?.find((y) => y.id === o.id);
          if (!x) return;
          if (v.trim()) x.unit = v.trim();
          else delete x.unit;
          this.emit(next, `Unit of ${o.name}`, `obs-unit-${o.id}`);
        },
        `obs-unit-${o.id}`
      );
      unit.classList.add('obs-unit');
      const from = o.source
        ? el('p', { class: 'hint obs-source', text: `From ${o.source}` })
        : null;
      return el('div', {}, el('div', { class: 'obs-row' }, select, unit, del), from);
    });
    return el(
      'section',
      {},
      el('h3', { text: 'Observations' }),
      ...rows,
      rows.length
        ? null
        : el('p', {
            class: 'hint',
            text: 'Import a CSV of measured data: model time in the first column, one series per column. Headings that match a symbol are compared with it.',
          }),
      el('div', { class: 'actions' }, importBtn, enter, file)
    );
  }

  private nodeForm(m: StudioModel, n: ModelNode): void {
    const spec = symbolFor(n.type);
    const id = n.id;
    const cur = () => this._model ?? m;
    const patch = (label: string, field: string, f: (x: ModelNode) => void) =>
      this.emit(updateNode(cur(), id, f), label, field);
    const idInput = el('input', { type: 'text', value: n.id, name: 'id', spellcheck: 'false' });
    idInput.addEventListener('change', () => {
      const to = idInput.value.trim();
      const next = renameNode(cur(), id, to);
      if (next === cur()) {
        idInput.setAttribute('aria-invalid', 'true');
        idInput.title = 'That id is empty or already used.';
        return;
      }
      this.emit(next, `Rename ${id} → ${to}`, undefined, { kind: 'node', id: to });
    });
    const params = (NODE_PARAMS[n.type] ?? []).map((p) =>
      this.numberField(
        p.label,
        n.params?.[p.key] as number | undefined,
        (v) =>
          patch(p.label, p.key, (x) => {
            x.params ??= {};
            if (v === undefined) delete x.params[p.key];
            else (x.params as Record<string, number>)[p.key] = v;
            if (Object.keys(x.params).length === 0) delete x.params;
          }),
        { optional: true, name: p.key }
      )
    );
    if (n.type === 'exchange') {
      params.push(
        this.selectField(
          'Price from node',
          n.params?.price_node ?? '',
          [
            { value: '', label: '— constant price —' },
            ...cur()
              .nodes.filter((x) => x.id !== id)
              .map((x) => ({ value: x.id, label: x.visual.label ?? x.id })),
          ],
          (v) =>
            patch('Price node', 'price_node', (x) => {
              x.params ??= {};
              if (v) x.params.price_node = v;
              else delete x.params.price_node;
            }),
          'price_node'
        )
      );
    }
    const inflows = m.edges.filter((e) => e.target === id);
    const outflows = m.edges.filter((e) => e.origin === id);
    const link = (e: ModelEdge, text: string) => {
      const b = el('button', { type: 'button', text });
      b.onclick = () => this.selectRef({ kind: 'edge', id: e.id });
      return b;
    };
    const del = el('button', { type: 'button', class: 'danger' }, icon('trash'), 'Delete');
    del.onclick = () =>
      this.emit(removeSelection(cur(), { kind: 'node', id }), `Delete ${id}`, undefined, null);

    this.form.append(
      el(
        'section',
        {},
        el(
          'div',
          { class: 'kind' },
          symbolIcon(n.type),
          el(
            'div',
            {},
            el('div', { class: 't', text: spec.label }),
            el('div', { class: 's mono', text: n.type })
          )
        ),
        el('p', { class: 'summary', text: spec.summary }),
        this.originLine(inputOrigin(m, n)),
        ...(() => {
          const g = groupOfNode(m, id);
          if (!g) return [];
          const b = el('button', { type: 'button', text: g.label });
          b.onclick = () => this.selectRef({ kind: 'group', id: g.id });
          return [
            el('div', { class: 'links' }, el('span', { class: 'hint', text: 'In group' }), b),
          ];
        })(),
        this.textField(
          'Label',
          n.visual.label ?? '',
          (v) => patch('Label', 'label', (x) => (x.visual.label = v)),
          'label'
        ),
        el('label', { class: 'field' }, 'Id (used by the kernel)', idInput),
        this.selectField<NodeType>(
          'Symbol',
          n.type,
          // The palette's symbols, plus this node's own if the palette no longer offers it.
          NODE_TYPES.filter((t) => symbolFor(t).palette || t === n.type).map((t) => ({
            value: t,
            label: symbolFor(t).label,
          })),
          (v) => {
            if (!v) return;
            this.emit(
              updateNode(cur(), id, (x) => {
                x.type = v;
                delete x.params;
                if (symbolFor(v).holdsState) x.visual.capacity ??= 100;
                else delete x.visual.capacity;
                if (v !== 'storage') {
                  delete x._capacity_kind;
                  delete x.visual.goal;
                }
              }),
              `Change ${id} to ${v}`
            );
            this.renderForm(true);
          },
          'type'
        ),
        // Layout only: the kernel never sees a symbol's size or turn (FR-EDIT-013).
        el(
          'div',
          { class: 'row2' },
          this.numberField(
            'Size (%)',
            Math.round((n.visual.scale ?? 1) * 100),
            (v) => {
              const { min, max } = SYMBOL_SCALE;
              const k = Math.min(max, Math.max(min, (v ?? 100) / 100));
              patch('Size', 'scale', (x) =>
                k === 1 ? delete x.visual.scale : (x.visual.scale = k)
              );
            },
            { optional: true, step: '5', name: 'scale' }
          ),
          this.numberField(
            'Turn (°)',
            n.visual.rotation ?? 0,
            (v) => {
              const deg = (((v ?? 0) % 360) + 360) % 360;
              patch('Turn', 'rotation', (x) =>
                deg === 0 ? delete x.visual.rotation : (x.visual.rotation = deg)
              );
            },
            { optional: true, step: '15', name: 'rotation' }
          )
        ),
        this.iconField(m, n),
        symbolFor(n.type).holdsState || n.type === 'switch' || n.type === 'source'
          ? this.fillField(m, n)
          : null
      ),
      el(
        'section',
        {},
        el('h3', { text: 'Values' }),
        this.assumedNote(m, 'node', n.id),
        el(
          'div',
          { class: 'row2' },
          this.numberField(
            spec.valueLabel,
            n.value,
            (v) => v !== undefined && patch(spec.valueLabel, 'value', (x) => (x.value = v)),
            { name: 'value' }
          ),
          spec.holdsState && n._capacity_kind !== 'unbounded'
            ? this.numberField(
                n._capacity_kind ? 'Capacity' : 'Gauge full at',
                n.visual.capacity,
                (v) =>
                  patch('Capacity', 'capacity', (x) =>
                    v === undefined ? delete x.visual.capacity : (x.visual.capacity = v)
                  ),
                { optional: true, name: 'capacity' }
              )
            : null
        ),
        n.type === 'storage' ? this.capacityFields(m, n, patch) : null,
        ...params,
        n.type === 'switch' ? this.switchStateField() : null,
        this.carrierField(m, n.carrier, (v) =>
          patch('Carrier', 'carrier', (x) => (v ? (x.carrier = v) : delete x.carrier))
        ),
        spec.composite
          ? el('p', {
              class: 'hint',
              text: 'A composite: the kernel expands it into members at load, and its chart shows the body.',
            })
          : null
      ),
      ...(n.type === 'switch'
        ? [
            this.patternSection(
              m,
              n.forcing,
              (label, field, f) => patch(label, field, (x) => f(x)),
              () => findNode(cur(), id)?.forcing
            ),
          ]
        : canForceNode(n.type) || n.forcing
          ? [
              this.forcingSection(
                m,
                n.forcing,
                n.value,
                'Drives this symbol’s value over time, in place of the fixed value above.',
                (label, field, f) => patch(label, field, (x) => f(x)),
                () => findNode(cur(), id)?.forcing
              ),
            ]
          : []),
      ...[this.emergySection(m, n, patch)].filter((x): x is HTMLElement => x !== null),
      el(
        'section',
        {},
        el('h3', { text: 'Flows' }),
        inflows.length || outflows.length
          ? el(
              'div',
              { class: 'links' },
              ...inflows.map((e) => link(e, `← ${e.origin}`)),
              ...outflows.map((e) => link(e, `→ ${e.target}`))
            )
          : el('p', {
              class: 'hint',
              text: 'None. Drag from the blue port to another symbol to add one; drop on a flow to control it.',
            }),
        el('div', { class: 'actions' }, del)
      )
    );
  }

  private edgeForm(m: StudioModel, e: ModelEdge): void {
    const id = e.id;
    const cur = () => this._model ?? m;
    const patch = (label: string, field: string, f: (x: ModelEdge) => void) =>
      this.emit(updateEdge(cur(), id, f), label, field);
    const spec = logicFor(e.logic);
    const nodes = m.nodes.map((n) => ({ value: n.id, label: n.visual.label ?? n.id }));
    const needsControl =
      spec.needs.includes('control_node') || spec.needs.includes('control_or_threshold');
    const needsThreshold =
      spec.needs.includes('threshold') || spec.needs.includes('control_or_threshold');
    const del = el('button', { type: 'button', class: 'danger' }, icon('trash'), 'Delete');
    del.onclick = () =>
      this.emit(removeSelection(cur(), { kind: 'edge', id }), `Delete ${id}`, undefined, null);
    const reset = el('button', { type: 'button', text: 'Straighten curve' });
    reset.disabled = !e.visual?.ctrl1 && !e.visual?.ctrl2;
    reset.onclick = () =>
      this.emit(
        updateEdge(cur(), id, (x) => {
          const { sensor } = x.visual ?? {};
          if (sensor) x.visual = { sensor };
          else delete x.visual;
        }),
        'Straighten curve'
      );
    const sensorBox = el('input', { type: 'checkbox', name: 'sensor' });
    sensorBox.checked = e.visual?.sensor === true;
    sensorBox.onchange = () =>
      this.emit(toggleSensor(cur(), id), sensorBox.checked ? 'Add sensor' : 'Remove sensor');
    const sensorField = el(
      'label',
      { class: 'check' },
      sensorBox,
      el('span', { text: 'Sensor on this flow: show its rate J and chart it' })
    );
    // Issue #84: a spill storage's excess leaves by the flows marked as its overflow.
    const origin = findNode(m, e.origin);
    let overflowField: HTMLElement | null = null;
    if (origin?._capacity_kind === 'spill' || e.visual?.overflow) {
      const box = el('input', { type: 'checkbox', name: 'overflow' });
      box.checked = e.visual?.overflow === true;
      box.onchange = () =>
        this.emit(
          updateEdge(cur(), id, (x) => {
            if (box.checked) {
              x.visual = { ...x.visual, overflow: true };
              x.params.k = defaultSpillK(cur().config.dt);
            } else if (x.visual) {
              delete x.visual.overflow;
              if (Object.keys(x.visual).length === 0) delete x.visual;
            }
          }),
          box.checked ? 'Mark overflow' : 'Unmark overflow'
        );
      overflowField = el(
        'div',
        {},
        el(
          'label',
          { class: 'check' },
          box,
          el('span', {
            text: `Overflow of ${origin?.visual.label ?? e.origin}: carries its excess over capacity`,
          })
        ),
        box.checked
          ? el('p', {
              class: 'hint',
              text: 'k is the spill rate, J = k·(level − capacity) above capacity. About 1/dt keeps the level at capacity.',
            })
          : null
      );
    }
    const end = (nodeId: string) => {
      const b = el('button', { type: 'button', text: findNode(m, nodeId)?.visual.label ?? nodeId });
      b.onclick = () => this.selectRef({ kind: 'node', id: nodeId });
      return b;
    };
    this.form.append(
      el(
        'section',
        {},
        el(
          'div',
          { class: 'kind' },
          el(
            'div',
            {},
            el('div', { class: 't', text: 'Flow' }),
            el('div', { class: 's mono', text: id })
          )
        ),
        el(
          'div',
          { class: 'links' },
          end(e.origin),
          el('span', { class: 'hint', text: '→' }),
          end(e.target)
        ),
        this.assumedNote(m, 'edge', id),
        this.processNote(m, e),
        this.selectField<EdgeLogic>(
          'Logic',
          e.logic,
          EDGE_LOGICS.map((l) => ({ value: l, label: logicFor(l).label })),
          (v) => {
            if (!v) return;
            patch('Logic', 'logic', (x) => (x.logic = v));
            this.renderForm(true);
          },
          'logic'
        ),
        el('p', { class: 'formula', text: spec.formula }),
        this.numberField(
          'Rate k',
          e.params.k,
          (v) => v !== undefined && patch('Rate k', 'k', (x) => (x.params.k = v)),
          { name: 'k' }
        ),
        needsControl || e.params.control_node
          ? this.selectField(
              'Control node',
              e.params.control_node ?? '',
              [{ value: '', label: '— none —' }, ...nodes],
              (v) => {
                patch('Control', 'control', (x) =>
                  v ? (x.params.control_node = v) : delete x.params.control_node
                );
                this.renderForm(true);
              },
              'control_node'
            )
          : null,
        needsThreshold || e.params.threshold !== undefined
          ? this.numberField(
              e.logic === 'limit' ? 'Half-saturation C' : 'Threshold θ',
              e.params.threshold,
              (v) =>
                patch('Threshold', 'threshold', (x) =>
                  v === undefined ? delete x.params.threshold : (x.params.threshold = v)
                ),
              { optional: true, name: 'threshold' }
            )
          : null,
        e.logic === 'ratio'
          ? this.selectField(
              'Numerator node',
              e.params.numerator_node ?? '',
              [{ value: '', label: '— the origin —' }, ...nodes],
              (v) =>
                patch('Numerator', 'numerator', (x) =>
                  v ? (x.params.numerator_node = v) : delete x.params.numerator_node
                ),
              'numerator_node'
            )
          : null,
        this.carrierField(
          m,
          e.carrier,
          (v) => patch('Carrier', 'carrier', (x) => (v ? (x.carrier = v) : delete x.carrier)),
          this.inheritedCarrier(m, e)
        ),
        this.moneyField(m, e),
        needsControl
          ? el('p', {
              class: 'hint',
              text: 'Or drag from a symbol’s port onto this flow to draw its control line.',
            })
          : null,
        sensorField,
        overflowField
      ),
      this.transactionSection(m, e),
      e.forcing
        ? this.flowForcingSection(
            m,
            e,
            (label, field, f) => patch(label, field, (x) => f(x)),
            () => findEdge(cur(), id)
          )
        : el(
            'section',
            { class: 'forcing' },
            el('h3', { text: 'Changing over time' }),
            el('p', {
              class: 'hint',
              text: 'To make this flow change over time, drive it from a source, a switch or an interaction.',
            })
          ),
      el('section', {}, el('div', { class: 'actions' }, reset, del))
    );
  }

  /**
   * A storage's capacity kind and goal (issue #84, ADR 0025): what its
   * capacity means in the run, and a level to draw on the tank.
   */
  private capacityFields(
    m: StudioModel,
    n: ModelNode,
    patch: (label: string, field: string, f: (x: ModelNode) => void) => void
  ): HTMLElement {
    const kind = this.selectField<CapacityKind | ''>(
      'When full',
      n._capacity_kind ?? '',
      (['', ...CAPACITY_KINDS] as const).map((k) => ({ value: k, label: CAPACITY_LABELS[k] })),
      (v) => {
        patch(v ? CAPACITY_LABELS[v] : 'Capacity as a reference level', 'capacity_kind', (x) => {
          if (v) x._capacity_kind = v;
          else delete x._capacity_kind;
          if ((v === 'hard' || v === 'spill') && !(x.visual.capacity! > 0)) x.visual.capacity = 100;
        });
        this.renderForm(true);
      },
      'capacity_kind'
    );
    const hints: Record<CapacityKind | '', string> = {
      '': 'The capacity is only where the fill reads full; the stock can rise past it.',
      hard: 'Inflow is refused once it is full, and the refused amount shows on the tank.',
      spill: 'The excess leaves by the flow you mark as its overflow (in that flow’s inspector).',
      unbounded: 'No ceiling: the fill reads against the run’s highest level so far, or a goal.',
    };
    const goal = this.numberField(
      'Goal',
      n.visual.goal,
      (v) =>
        patch('Goal', 'goal', (x) =>
          v === undefined || !(v > 0) ? delete x.visual.goal : (x.visual.goal = v)
        ),
      { optional: true, name: 'goal' }
    );
    goal.title = 'A level to aim for, drawn as a line on the tank. Display only.';
    const spills = n._capacity_kind === 'spill' ? overflowsOf(m, n.id) : [];
    return el(
      'div',
      { class: 'capacity' },
      el('div', { class: 'row2' }, kind, goal),
      el('p', { class: 'hint', text: hints[n._capacity_kind ?? ''] }),
      n._capacity_kind === 'spill'
        ? el('p', {
            class: 'hint',
            text: spills.length
              ? `Overflow: ${spills.map((e) => e.id).join(', ')}.`
              : 'No overflow yet: select a flow out of it and mark it as the overflow.',
          })
        : null
    );
  }

  /**
   * A flow's own forcing, deprecated (issue #74, ADR 0024): a note, a Convert
   * action that draws the cause as a forced source, and the editor, so a
   * loaded model can still be edited or have its forcing removed.
   */
  private flowForcingSection(
    m: StudioModel,
    e: ModelEdge,
    patch: (label: string, field: string, f: (x: { forcing?: Forcing }) => void) => void,
    current: () => ModelEdge | undefined
  ): HTMLElement {
    const section = this.forcingSection(
      m,
      e.forcing,
      e.params.k,
      'Drives this flow’s rate k over time, in place of the fixed k above.',
      patch,
      () => current()?.forcing
    );
    const blocker = convertBlocker(e);
    const note = el('div', { class: 'deprecated' });
    note.append(
      el('p', {
        class: 'hint',
        text:
          blocker === undefined
            ? 'Forcing on a flow is deprecated: it hides what makes the rate change. Convert draws that as a forced source the flow reads, with the same results.'
            : `Forcing on a flow is deprecated: drive this flow from a source, a switch or an interaction instead. It can't be converted automatically: ${blocker}.`,
      })
    );
    if (blocker === undefined) {
      const convert = el('button', { type: 'button', name: 'convert_forcing', text: 'Convert' });
      convert.onclick = () => this.convertForcing(e.id);
      note.append(convert);
    }
    section.querySelector('h3')!.after(note);
    return section;
  }

  /** Convert a flow's forcing to a forced source that drives it, and select the source. */
  private convertForcing(edgeId: string): void {
    const m = this._model;
    if (!m) return;
    const r = convertFlowForcing(m, edgeId);
    if (r)
      this.emit(r.model, `Convert ${edgeId}'s forcing`, undefined, { kind: 'node', id: r.driver });
  }

  /**
   * The forcing editor (FR-FRC-001), shared by sources, constants and flows:
   * a waveform, its parameters in the kernel's own terms, and a preview of the
   * waveform over the run, drawn from the same formulas the kernel uses.
   */
  private forcingSection(
    m: StudioModel,
    forcing: Forcing | undefined,
    base: number,
    summary: string,
    patch: (label: string, field: string, f: (x: { forcing?: Forcing }) => void) => void,
    current: () => Forcing | undefined
  ): HTMLElement {
    const cfg = m.config;
    const preview = el('div', { class: 'forcing-preview' });
    const redraw = () => this.drawForcing(preview, current(), base, this._model?.config ?? cfg);
    const set = (label: string, field: string, f: (x: Forcing) => void) => {
      patch(label, field, (x) => {
        if (x.forcing) f(x.forcing);
      });
      redraw();
    };
    const waveform = this.selectField<Waveform>(
      'Waveform',
      forcing?.waveform ?? '',
      [
        { value: '', label: '— none: hold the fixed value —' },
        ...WAVEFORMS.map((w) => ({ value: w, label: WAVEFORM_INFO[w].label })),
      ],
      (v) => {
        patch(v ? `Force with ${v}` : 'Remove forcing', 'forcing', (x) => {
          if (v) x.forcing = defaultForcing(v, base, cfg);
          else delete x.forcing;
        });
        this.renderForm(true);
      },
      'waveform'
    );
    const section = el(
      'section',
      { class: 'forcing' },
      el('h3', { text: 'Forcing' }),
      el('p', { class: 'hint', text: summary }),
      waveform
    );
    if (!forcing) return section;
    const info = WAVEFORM_INFO[forcing.waveform];
    const num = (key: keyof Forcing & string, label: string, hint?: string) => {
      const f = this.numberField(
        label,
        forcing[key] as number | undefined,
        (v) =>
          set(label, `forcing.${key}`, (x) => {
            if (v === undefined) delete x[key];
            else (x as unknown as Record<string, number>)[key] = v;
          }),
        { optional: true, name: `forcing_${key}` }
      );
      if (hint) f.title = hint;
      return f;
    };
    section.append(el('p', { class: 'formula', text: info.formula }));
    const fields = info.fields.map((x) => num(x.key, x.label, x.hint));
    for (let i = 0; i < fields.length; i += 2)
      section.append(el('div', { class: 'row2' }, fields[i] ?? null, fields[i + 1] ?? null));
    if (forcing.waveform === 'table') section.append(...this.tableFields(forcing, set));
    section.append(
      el(
        'div',
        { class: 'row2' },
        num('min', 'Clamp below', 'Lower bound, applied after the formula. Blank for none.'),
        num('max', 'Clamp above', 'Upper bound, applied after the formula. Blank for none.')
      ),
      preview
    );
    redraw();
    return section;
  }

  /**
   * A switch's on/off pattern (FR-RES-003, ADR 0023): when it passes flow, in
   * place of a sensor. A step, a square wave (period, duty, phase) or a table
   * of on/off times, or one of the example patterns, each previewed over the
   * run. It is stored as the switch's forcing and read as on above 0.5.
   */
  private patternSection(
    m: StudioModel,
    pattern: Forcing | undefined,
    patch: (label: string, field: string, f: (x: { forcing?: Forcing }) => void) => void,
    current: () => Forcing | undefined
  ): HTMLElement {
    const cfg = m.config;
    const preview = el('div', { class: 'forcing-preview' });
    const redraw = () =>
      this.drawForcing(
        preview,
        current(),
        PATTERN_THRESHOLD,
        this._model?.config ?? cfg,
        'high: on, low: off'
      );
    const formula = el('p', { class: 'formula' });
    const set = (label: string, field: string, f: (x: Forcing) => void) => {
      patch(label, field, (x) => {
        if (x.forcing) f(x.forcing);
      });
      const now = current();
      if (now) formula.textContent = describePattern(now);
      redraw();
    };
    const known = pattern && (PATTERN_WAVEFORMS as readonly string[]).includes(pattern.waveform);
    const shape = this.selectField<string>(
      'On/off pattern',
      pattern?.waveform ?? '',
      [
        { value: '', label: '— none: switch on the sensor —' },
        ...PATTERN_WAVEFORMS.map((w) => ({ value: w, label: PATTERN_LABELS[w] })),
        ...(pattern && !known
          ? [
              {
                value: pattern.waveform,
                label: `${WAVEFORM_INFO[pattern.waveform].label} (on above 0.5)`,
              },
            ]
          : []),
      ],
      (v) => {
        if (pattern && v === pattern.waveform) return;
        patch(v ? `Pattern: ${v}` : 'Remove pattern', 'forcing', (x) => {
          if (v) x.forcing = defaultPattern(v as PatternWaveform, cfg);
          else delete x.forcing;
        });
        this.renderForm(true);
      },
      'pattern'
    );
    const example = this.selectField<string>(
      'Start from an example',
      '',
      [
        { value: '', label: '— choose an example pattern —' },
        ...PATTERN_EXAMPLES.map((x) => ({ value: x.id, label: `Example: ${x.label}` })),
      ],
      (v) => {
        const ex = v ? patternExample(v) : undefined;
        if (!ex) return;
        patch(`Pattern: ${ex.label}`, 'forcing', (x) => {
          x.forcing = structuredClone(ex.forcing);
        });
        this.renderForm(true);
      },
      'pattern_example'
    );
    const section = el(
      'section',
      { class: 'forcing pattern' },
      el('h3', { text: 'On/off pattern' }),
      el('p', {
        class: 'hint',
        text: pattern
          ? `When it passes flow, in place of a sensor: on while the pattern is above ${PATTERN_THRESHOLD}. Its threshold is set aside.`
          : 'Switch on a pattern in time instead of a sensor: a light through the day, a compressor’s duty cycle, a schedule.',
      }),
      shape,
      example
    );
    const about = el(
      'details',
      { class: 'pattern-examples' },
      el('summary', { text: 'About the example patterns' }),
      el(
        'ul',
        {},
        ...PATTERN_EXAMPLES.map((x) =>
          el(
            'li',
            {},
            el('strong', { text: `${x.label}. ` }),
            el('span', { text: `${x.description} Shape after: ` }),
            el('a', {
              href: x.source.url,
              rel: 'noopener noreferrer',
              target: '_blank',
              text: x.source.title,
            })
          )
        )
      )
    );
    if (!pattern) {
      section.append(about);
      return section;
    }
    const num = (key: keyof Forcing & string, label: string, hint: string) => {
      const f = this.numberField(
        label,
        pattern[key] as number | undefined,
        (v) =>
          set(label, `forcing.${key}`, (x) => {
            if (v === undefined) delete x[key];
            else (x as unknown as Record<string, number>)[key] = v;
          }),
        { optional: true, name: `pattern_${key}` }
      );
      f.title = hint;
      return f;
    };
    formula.textContent = describePattern(pattern);
    section.append(formula);
    if (pattern.waveform === 'step') {
      section.append(
        el(
          'div',
          { class: 'row2' },
          num('t_on', 'At t', 'When it switches; blank is the start of the run.'),
          this.selectField(
            'It turns',
            stepTurnsOff(pattern) ? 'off' : 'on',
            [
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ],
            (v) =>
              set('Step direction', 'forcing.v0', (x) => {
                x.v0 = v === 'off' ? 1 : 0;
                x.v1 = v === 'off' ? 0 : 1;
              }),
            'pattern_direction'
          )
        )
      );
    } else if (pattern.waveform === 'square') {
      section.append(
        el(
          'div',
          { class: 'row2' },
          num('period', 'Period', 'One on/off cycle, in time units; required and positive.'),
          num('duty', 'Duty', 'The share of each period it is on, 0–1.')
        ),
        el(
          'div',
          { class: 'row2' },
          num('phase', 'Phase', 'A time offset; positive delays the cycle.'),
          num('t_on', 'From t', 'Where the cycle starts; blank is the start of the run.')
        )
      );
    } else if (pattern.waveform === 'table') {
      section.append(
        el('p', { class: 'hint', text: 'Values: 1 is on and 0 is off.' }),
        ...this.tableFields(pattern, set)
      );
    }
    section.append(preview, about);
    redraw();
    return section;
  }

  private tableFields(
    f: Forcing,
    set: (label: string, field: string, fn: (x: Forcing) => void) => void
  ): HTMLElement[] {
    const area = el('textarea', { rows: '5', name: 'forcing_table', spellcheck: 'false' });
    area.value = (f.times ?? []).map((t, i) => `${t}, ${f.values?.[i] ?? ''}`).join('\n');
    area.addEventListener('input', () => {
      const rows = area.value
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => l.split(/[\s,;]+/).map(Number));
      if (rows.some((r) => r.length !== 2 || !r.every(Number.isFinite))) {
        area.setAttribute('aria-invalid', 'true');
        return;
      }
      area.removeAttribute('aria-invalid');
      set('Table', 'forcing.table', (x) => {
        x.times = rows.map((r) => r[0] ?? 0);
        x.values = rows.map((r) => r[1] ?? 0);
      });
    });
    return [
      el('label', { class: 'field' }, 'Points: one “t, value” per line, in model time', area),
      el(
        'div',
        { class: 'row2' },
        this.selectField(
          'Between points',
          f.interpolation ?? 'linear',
          [
            { value: 'linear', label: 'Linear' },
            { value: 'step', label: 'Step (hold)' },
          ],
          (v) => v && set('Interpolation', 'forcing.interpolation', (x) => (x.interpolation = v)),
          'forcing_interpolation'
        ),
        this.selectField(
          'Past the ends',
          f.extrapolation ?? 'hold',
          [
            { value: 'hold', label: 'Hold the end value' },
            { value: 'cycle', label: 'Repeat the table' },
          ],
          (v) => v && set('Extrapolation', 'forcing.extrapolation', (x) => (x.extrapolation = v)),
          'forcing_extrapolation'
        )
      ),
    ];
  }

  /** A small chart of the waveform over the run. */
  private drawForcing(
    host: HTMLElement,
    f: Forcing | undefined,
    base: number,
    cfg: StudioModel['config'],
    baseLabel = 'dashed: fixed value'
  ): void {
    host.replaceChildren();
    if (!f) return;
    const W = 248;
    const H = 72;
    const pad = 4;
    const N = 240;
    const t0 = cfg.t_start;
    const t1 = cfg.t_end > t0 ? cfg.t_end : t0 + 1;
    const ts = Array.from({ length: N + 1 }, (_, i) => t0 + ((t1 - t0) * i) / N);
    // An impulse lasts one step: sample its onset so the spike is drawn at any width.
    if (f.waveform === 'impulse') ts.push(f.t_on ?? t0, (f.t_on ?? t0) + cfg.dt * 0.5);
    ts.sort((a, b) => a - b);
    const vs = ts.map((t) => evaluateForcing(f, t, cfg));
    const jitter = f.waveform === 'jitter';
    const band = jitter ? Math.abs(f.amplitude ?? 0) : 0;
    const finite = vs.filter(Number.isFinite);
    let lo = Math.min(...finite, base) - band;
    let hi = Math.max(...finite, base) + band;
    if (!(hi > lo)) {
      lo -= 1;
      hi += 1;
    }
    const x = (t: number) => pad + ((t - t0) / (t1 - t0)) * (W - 2 * pad);
    const y = (v: number) => H - pad - ((v - lo) / (hi - lo)) * (H - 2 * pad);
    const root = svg('svg', {
      class: 'wave',
      viewBox: `0 0 ${W} ${H}`,
      role: 'img',
      'aria-label': `Preview: ${describeForcing(f)}, from t ${formatNumber(t0)} to ${formatNumber(t1)}`,
    });
    root.append(svg('line', { class: 'ref', x1: pad, x2: W - pad, y1: y(base), y2: y(base) }));
    if (jitter) {
      root.append(
        svg('rect', {
          class: 'band',
          x: pad,
          width: W - 2 * pad,
          y: y((f.mean ?? 0) + band),
          height: Math.max(1, y((f.mean ?? 0) - band) - y((f.mean ?? 0) + band)),
        })
      );
    }
    let d = '';
    ts.forEach((t, i) => {
      const v = vs[i] ?? NaN;
      if (Number.isFinite(v)) d += `${d ? 'L' : 'M'}${x(t).toFixed(1)},${y(v).toFixed(1)}`;
    });
    root.append(svg('path', { class: 'line', d }));
    host.append(
      root,
      el(
        'div',
        { class: 'wave-scale' },
        el('span', { text: `${formatNumber(lo)} – ${formatNumber(hi)}` }),
        el('span', { text: baseLabel })
      )
    );
  }

  private renderChecks(): void {
    const errors = this._issues.filter((i) => i.severity === 'error');
    const warnings = this._issues.filter((i) => i.severity === 'warning');
    const infos = this._issues.filter((i) => i.severity === 'info');
    const list = el('ul', { class: 'issues' });
    if (errors.length === 0 && warnings.length === 0) {
      list.append(
        el('li', { class: 'ok' }, icon('check'), el('span', { text: 'No problems found.' }))
      );
    }
    for (const i of [...errors, ...warnings, ...infos]) {
      const text: Node =
        i.ref && i.ref.kind !== 'config'
          ? (() => {
              const b = el('button', { type: 'button', class: 'link', text: i.message });
              const ref = i.ref;
              b.onclick = () => this.selectRef({ kind: ref.kind as 'node' | 'edge', id: ref.id });
              return b;
            })()
          : el('span', { text: i.message });
      const li = el(
        'li',
        { class: i.severity },
        icon(i.severity === 'info' ? 'info' : 'alert'),
        text
      );
      if (i.code === 'flow-forcing' && i.ref?.kind === 'edge') {
        const edgeId = i.ref.id;
        const e = this._model && findEdge(this._model, edgeId);
        if (e && convertBlocker(e) === undefined) {
          const b = el('button', { type: 'button', class: 'fix', text: 'Convert' });
          b.onclick = () => this.convertForcing(edgeId);
          li.append(b);
        }
      }
      list.append(li);
    }
    for (const n of this._notes)
      list.append(
        el('li', { class: 'warning' }, icon('alert'), el('span', { text: `Import: ${n}` }))
      );
    this.checks.replaceChildren(
      el('h3', {
        id: 'checks-h',
        text: errors.length ? `Checks · ${errors.length} to fix` : 'Checks',
      }),
      list
    );
  }
}

define('inspector-panel', InspectorPanel);
