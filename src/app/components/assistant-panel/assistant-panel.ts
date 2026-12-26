/**
 * <assistant-panel>: the assistant's chat (M12, ADR 0016). Its provider is
 * chosen in Settings (src/app/assistant-state.ts); every call asks first,
 * showing the exact request. Each turn's edits arrive as one card listing its
 * steps, to Apply (one undoable `diagram-edit`) or Discard. The panel never
 * owns the model.
 *
 * While a turn runs, its draft is handed on after every edit as an
 * `assistant-preview` event, so the canvas draws the changes as they land;
 * after the turn, the card's Preview button shows or hides its draft. A
 * preview is only drawn: Discard drops every change at once, and Apply makes
 * them one undo step.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { runTurn, type Activity } from '../../../assistant/conversation.ts';
import { dataAccess } from '../../../assistant/data-tools.ts';
import { EgressRefused } from '../../../assistant/egress.ts';
import type { Criterion } from '../../../assistant/bench.ts';
import {
  runLoop,
  type Checkpoint,
  type LoopGoal,
  type LoopOutcome,
} from '../../../assistant/iterate.ts';
import { checkFigures } from '../../../assistant/figures.ts';
import type { Turn, TurnImage } from '../../../assistant/providers.ts';
import type { RunSummary, ToolContext } from '../../../assistant/tools.ts';
import { serialiseModel } from '../../../model/io.ts';
import type { ProposedChanges } from '../../../model/diff.ts';
import type { StudioModel } from '../../../model/types.ts';
import { assistantGate, assistantReady, onAssistantChange } from '../../assistant-state.ts';
import { fetchSeries, isSourceOn, searchSource, sourceVariables } from '../../data-state.ts';
import { renderMarkdown } from '../../markdown.ts';
import { blobBase64 } from '../../photo-intake.ts';
import { getCase, photoBlob } from '../../../store/photo-cases.ts';
import { photoBuildPrompt } from '../../../validate/prompt.ts';
import { el, icon } from '../../ui.ts';
import type { EditDetail } from '../diagram-canvas/diagram-canvas.ts';
import style from './assistant-panel.css?raw';

/**
 * What the canvas should draw instead of the model, or null for the model
 * itself: the draft, what its latest step touched (drawn in motion), and the
 * step picked in the activity log (issue #57).
 */
export type PreviewDetail = {
  base: StudioModel;
  draft: StudioModel;
  recent?: ProposedChanges;
  highlight?: string[];
} | null;

/** A turn's proposal: its steps, and the draft they build on the model it began from. */
interface Card {
  base: StudioModel;
  draft: StudioModel;
  steps: string[];
  state: 'pending' | 'applied' | 'discarded' | 'stale';
  /** Each tool call that changed the draft, in order (issue #57). */
  activity: Activity[];
  /** For each line of `steps`, the activity entry that wrote it. */
  owner: number[];
  /** The activity entry picked in the log, its touches highlighted. */
  picked: number | null;
  /** Replay: the draft shown is the one after this entry; null shows the whole draft. */
  at: number | null;
  /** Draw it again after its state changes. */
  redraw?: () => void;
}

const touchedIds = (t: ProposedChanges): string[] => [...t.added, ...t.changed, ...t.removed];

export class AssistantPanel extends BaseComponent {
  private _model: StudioModel | null = null;
  private busy = false;
  private readonly history: Turn[] = [];
  private cards: Card[] = [];
  private lastRun: RunSummary | undefined;
  private log!: HTMLElement;
  private using!: HTMLElement;
  private input!: HTMLTextAreaElement;
  private sendBtn!: HTMLButtonElement;
  private status!: HTMLElement;
  private stop: (() => void) | null = null;
  /** The card whose draft the canvas shows, if any. */
  private previewed: Card | null = null;
  /** Runs a model on the kernel through the app's worker; set by the studio. */
  runModel: ((m: StudioModel) => Promise<RunSummary>) | null = null;
  /** Calibrates rates on the kernel through the app's worker; set by the studio. */
  calibrate: ToolContext['calibrate'] | null = null;
  forecast: ToolContext['forecast'] | null = null;
  /** Checks and runs an Energese script in the sandbox; set by the studio. */
  runEnergese: ToolContext['runEnergese'] | null = null;
  /** Runs a model and returns its series, for the acceptance criteria (#58); set by the studio. */
  runSeries: ToolContext['runSeries'] | null = null;
  /** Runs a model and gives its NSE against each observation series, by id; set by the studio. */
  fitModel: ((m: StudioModel) => Promise<Map<string, number>>) | null = null;
  /**
   * The person's data sources, for the chat only (issue #53): every request
   * asks through the data gate, and nothing here can turn a source on.
   */
  private readonly data = dataAccess({
    isOn: isSourceOn,
    search: searchSource,
    variables: sourceVariables,
    fetch: fetchSeries,
  });
  private iterateBtn!: HTMLButtonElement;

  constructor() {
    super('', style);
  }

  set model(m: StudioModel | null) {
    this._model = m;
  }

  override init(): void {
    this.stop ??= onAssistantChange(() => this.renderUsing());
    if (this.log) return;
    this.using = el('p', { class: 'using', role: 'status' });
    this.log = el('div', { class: 'log', role: 'log', 'aria-live': 'polite' });
    this.status = el('p', { class: 'status', role: 'status' });
    this.input = el('textarea', {
      name: 'assistant-input',
      rows: '3',
      placeholder: 'Ask, or say what to build: “a house that buys water from a utility”',
      'aria-label': 'Message to the assistant',
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        void this.send();
      }
    });
    this.sendBtn = el('button', { type: 'button', class: 'primary', text: 'Send' });
    this.sendBtn.onclick = () => void this.send();
    this.iterateBtn = el('button', {
      type: 'button',
      class: 'ghost',
      name: 'iterate',
      text: 'Iterate…',
      title: 'Let the assistant work on the model until it meets acceptance criteria you set',
    });
    this.iterateBtn.onclick = () => this.openLoopSetup();
    const settings = el(
      'a',
      {
        class: 'button ghost icon',
        href: 'settings',
        'data-route': '/settings',
        'aria-label': 'Assistant settings',
        title: 'Assistant settings: provider, model and key',
      },
      icon('sliders')
    );
    this.setContent(
      el(
        'header',
        {},
        el('h3', { text: 'Assistant' }),
        el('span', { class: 'spacer' }),
        // The studio adds its pin and close controls here (issue #27).
        settings
      ),
      this.using,
      this.log,
      this.status,
      el(
        'div',
        { class: 'compose' },
        this.input,
        el('div', { class: 'compose-actions' }, this.sendBtn, this.iterateBtn)
      )
    );
    this.renderUsing();
    this.log.append(
      el(
        'div',
        { class: 'intro' },
        el('p', {
          text: 'Ask about energy systems diagrams, or have the assistant build or change this model with you. Its changes come as cards to apply or discard; numbers it sets are marked ≈ as its assumptions; results come only from runs.',
        })
      )
    );
  }

  override destroy(): void {
    this.stop?.();
    this.stop = null;
  }

  /** Which provider the chat uses, or what it needs first, with the way to Settings. */
  private renderUsing(): void {
    if (!this.using) return;
    const ready = assistantReady();
    this.using.className = `using${ready.ok ? '' : ' off'}`;
    this.using.replaceChildren(
      ready.ok ? `Using ${ready.label}. ` : `${ready.why} `,
      el('a', { href: 'settings', 'data-route': '/settings', text: 'Settings' })
    );
  }

  // ---- conversation -----------------------------------------------------------

  /**
   * Build the model from a photo case (FR-VAL-011, ADR 0054): send its photos
   * with a message asking for a faithful transcription. Like any message, it
   * is shown in full, photos included, before anything is sent.
   */
  async buildFromPhotos(caseId: string): Promise<void> {
    const c = await getCase(caseId);
    if (!c?.photos.length) {
      this.addNote('That case has no photos to build from.');
      return;
    }
    const images: TurnImage[] = [];
    for (const p of c.photos) {
      const blob = await photoBlob(p.id);
      if (blob) images.push({ mediaType: p.type, data: await blobBase64(blob), name: p.name });
    }
    await this.send({ text: photoBuildPrompt(c), images });
  }

  private async send(given?: { text: string; images: TurnImage[] }): Promise<void> {
    const text = given ? given.text : this.input.value.trim();
    const m = this._model;
    if (!text || !m || this.busy) return;
    const ready = assistantReady();
    if (!ready.ok) {
      this.status.textContent = ready.why;
      return;
    }
    // Say what became of the last proposal, so the model knows where it stands.
    const prev = this.cards.at(-1);
    let note = '';
    if (prev?.state === 'pending') {
      prev.state = 'discarded';
      prev.redraw?.();
      note = '[The person did not apply your last changes.] ';
    } else if (prev?.state === 'applied') note = '[The person applied your last changes.] ';
    else if (prev?.state === 'discarded') note = '[The person discarded your last changes.] ';
    const card: Card = {
      base: m,
      draft: m,
      steps: [],
      state: 'pending',
      activity: [],
      owner: [],
      picked: null,
      at: null,
    };
    const ctx: ToolContext = {
      draft: m,
      steps: card.steps,
      author: { provider: ready.cfg.kind, model: ready.cfg.model },
      data: this.data,
      ...(this.runModel ? { run: this.runModel } : {}),
      ...(this.calibrate ? { calibrate: this.calibrate } : {}),
      ...(this.forecast ? { forecast: this.forecast } : {}),
      ...(this.runEnergese ? { runEnergese: this.runEnergese } : {}),
      ...(this.runSeries ? { runSeries: this.runSeries } : {}),
      ...(this.lastRun ? { lastRun: this.lastRun } : {}),
    };
    if (!given) this.input.value = '';
    this.busy = true;
    this.sendBtn.disabled = true;
    this.addMessage('user', text, given?.images);
    this.status.textContent = 'Thinking…';
    // The reply streams in as plain text, then is drawn as Markdown with its figures checked.
    const bubble = el('div', { class: 'msg assistant streaming' });
    // While the turn runs, its steps are listed as they land (issue #57); the card takes them over.
    const steps = el('ol', {});
    const activity = el(
      'div',
      { class: 'activity', role: 'log', 'aria-label': 'What the assistant is doing' },
      steps
    );
    let streamed = '';
    try {
      const out = await runTurn({
        cfg: ready.cfg,
        key: ready.key,
        gate: assistantGate(),
        history: this.history,
        userText: note + text,
        ...(given?.images.length ? { images: given.images } : {}),
        ctx,
        onStep: (name) => (this.status.textContent = `Working: ${name.replace(/_/g, ' ')}…`),
        // Each edit is drawn as it lands, on a preview of the draft.
        onDraft: (draft) => {
          card.draft = draft;
        },
        onActivity: (step) => {
          const i = card.activity.push(step) - 1;
          for (const _ of step.lines) card.owner.push(i);
          if (!activity.isConnected) this.log.append(activity);
          steps.replaceChildren(...this.stepItems(card));
          this.showPreview(card);
          this.log.scrollTop = this.log.scrollHeight;
        },
        onText: (piece) => {
          if (!bubble.isConnected) this.log.append(bubble);
          streamed += piece;
          bubble.textContent = streamed;
          this.status.textContent = 'Writing…';
          this.log.scrollTop = this.log.scrollHeight;
        },
      });
      this.lastRun = ctx.lastRun;
      card.draft = ctx.draft;
      activity.remove();
      if (card.steps.length) this.cards.push(card);
      else if (this.previewed === card) this.endPreview();
      this.addReply(
        bubble,
        out.text ||
          (out.stop === 'refusal' ? 'The model declined to answer that.' : '(No answer in words.)'),
        // A reply may quote tool results, the message, and the model's inputs, its own marked ones too.
        [...out.toolText, text, serialiseModel(m), serialiseModel(ctx.draft), ...card.steps],
        card.steps.length ? card : undefined
      );
      if (out.stop === 'max_tokens') this.addNote('The answer was cut off at the length limit.');
      if (out.stop === 'rounds') this.addNote('Stopped after many tool calls in one turn.');
    } catch (err) {
      if (this.previewed === card) this.endPreview();
      bubble.remove();
      activity.remove();
      // Nothing sent, or the provider failed: drop the unanswered message from the history.
      while (this.history.length && this.history.at(-1)?.role !== 'user') this.history.pop();
      this.history.pop();
      this.addNote(
        err instanceof EgressRefused
          ? err.message
          : `Error: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      this.busy = false;
      this.sendBtn.disabled = false;
      this.status.textContent = '';
    }
  }

  /** Draw a card's draft on the canvas instead of the model. */
  private showPreview(card: Card): void {
    const was = this.previewed;
    this.previewed = card;
    if (was && was !== card) was.redraw?.();
    card.redraw?.();
    // Replaying shows the draft as it stood after one step; the latest step is drawn in motion.
    const step = card.at ?? card.activity.length - 1;
    const shown = card.at === null ? card.draft : (card.activity[card.at]?.after ?? card.draft);
    const recent = card.activity[step]?.touched;
    const picked = card.picked === null ? undefined : card.activity[card.picked];
    this.dispatchEvent(
      new CustomEvent<PreviewDetail>('assistant-preview', {
        detail: {
          base: card.base,
          draft: shown,
          ...(recent ? { recent } : {}),
          ...(picked ? { highlight: touchedIds(picked.touched) } : {}),
        },
        bubbles: true,
      })
    );
  }

  /**
   * The activity log's lines (issue #57): one per step line, each a button
   * that highlights on the canvas what its step touched.
   */
  private stepItems(card: Card): HTMLElement[] {
    return card.steps.map((line, n) => {
      const i = card.owner[n];
      if (i === undefined) return el('li', { text: line });
      const b = el('button', {
        type: 'button',
        class: 'step',
        text: line,
        'aria-pressed': String(card.picked === i),
        title: 'Show what this step touched',
      });
      b.onclick = () => {
        card.picked = card.picked === i ? null : i;
        this.showPreview(card);
      };
      return el('li', {}, b);
    });
  }

  /** Back to the model itself; the studio calls this when the model changes another way. */
  endPreview(): void {
    const was = this.previewed;
    if (!was) return;
    this.previewed = null;
    was.picked = null;
    was.at = null;
    was.redraw?.();
    this.dispatchEvent(
      new CustomEvent<PreviewDetail>('assistant-preview', { detail: null, bubbles: true })
    );
  }

  private addMessage(who: 'user', text: string, images?: readonly TurnImage[]): void {
    this.log.querySelector('.intro')?.remove();
    const msg = el('div', { class: `msg ${who}`, text });
    if (images?.length)
      msg.append(
        el(
          'div',
          { class: 'photos', 'aria-label': 'Photos sent' },
          ...images.map((i) =>
            el('img', { src: `data:${i.mediaType};base64,${i.data}`, alt: i.name ?? 'Photo' })
          )
        )
      );
    this.log.append(msg);
    this.log.scrollTop = this.log.scrollHeight;
  }

  private addNote(text: string): void {
    this.log.append(el('p', { class: 'note', text }));
    this.log.scrollTop = this.log.scrollHeight;
  }

  /** The reply, with figures no tool result supports struck through (NFR-HON-002). */
  /** The reply as Markdown, with figures no tool result supports struck through (NFR-HON-002). */
  private addReply(body: HTMLElement, text: string, sources: string[], card?: Card): void {
    let flagged = false;
    const mark = (t: string): Node[] =>
      checkFigures(t, sources).map((p) => {
        if (!p.flagged) return document.createTextNode(p.text);
        flagged = true;
        return el('s', {
          class: 'unsupported',
          text: p.text,
          title:
            'Not from any tool result: the assistant may not state results (NFR-HON-002). Run the model to get the number.',
        });
      });
    body.classList.remove('streaming');
    body.replaceChildren(renderMarkdown(text, mark));
    if (flagged)
      body.append(
        el('p', {
          class: 'hint',
          text: 'Struck-through figures are not from a run or any tool result, so treat them as unchecked.',
        })
      );
    if (!body.isConnected) this.log.append(body);
    if (card) this.log.append(this.renderCard(card));
    this.log.scrollTop = this.log.scrollHeight;
  }

  // ---- iterate until it passes (issue #60, ADR 0044) ------------------------

  /**
   * The loop's setup: the goal (the message box), the acceptance criteria and
   * the budget, approved once. Nothing is sent before Approve.
   */
  private openLoopSetup(): void {
    const m = this._model;
    const request = this.input.value.trim();
    if (!m || this.busy) return;
    const ready = assistantReady();
    if (!ready.ok) {
      this.status.textContent = ready.why;
      return;
    }
    if (!request) {
      this.status.textContent = 'Say what to work towards in the message box first.';
      this.input.focus();
      return;
    }
    this.log.querySelector('.loop-setup')?.remove();
    this.log.querySelector('.intro')?.remove();
    const check = (name: string, label: string, on: boolean) => {
      const box = el('input', { type: 'checkbox', name });
      box.checked = on;
      return { box, row: el('label', { class: 'check' }, box, ` ${label}`) };
    };
    const noErrors = check('no-errors', 'The app’s checks report no errors', true);
    const lose = check('storages-lose', 'Every storage drains to a heat sink', true);
    const paid = check(
      'paid',
      'Every transaction has its money flow',
      m.edges.some((e) => e.visual?.transaction)
    );
    const fits = (m._observations ?? [])
      .filter((o) => o.target)
      .map((o) => {
        const c = check(`fit-${o.id}`, `Fits ${o.name} with NSE ≥`, true);
        const min = el('input', {
          type: 'number',
          name: `nse-${o.id}`,
          value: '0.7',
          step: '0.05',
          min: '-1',
          max: '1',
          'aria-label': `Lowest NSE for ${o.name}`,
        });
        c.row.append(' ', min);
        return { id: o.id, ...c, min };
      });
    const num = (name: string, label: string, value: string, extra = {}) => {
      const input = el('input', { type: 'number', name, value, min: '1', ...extra });
      return { input, row: el('label', { class: 'budget' }, `${label} `, input) };
    };
    const iterations = num('max-iterations', 'At most', '5', { max: '50' });
    const patience = num('patience', 'Stop after', '2', { max: '50' });
    const maxTokens = num('max-tokens', 'Token limit', '', { placeholder: 'none', step: '1000' });
    const origin = new URL(ready.cfg.endpoint).origin;
    const start = el('button', {
      type: 'button',
      class: 'primary',
      name: 'start-loop',
      text: 'Approve and start',
    });
    const cancel = el('button', { type: 'button', name: 'cancel-loop', text: 'Cancel' });
    const box = el(
      'div',
      { class: 'card loop-setup', role: 'group', 'aria-label': 'Iterate until it passes' },
      el('strong', { text: 'Iterate until it passes' }),
      el('p', { class: 'goal', text: request }),
      el('p', { class: 'hint', text: 'Acceptance criteria (only you can change them):' }),
      noErrors.row,
      lose.row,
      paid.row,
      ...fits.map((f) => f.row),
      el(
        'div',
        { class: 'budgets' },
        iterations.row,
        el('span', { text: 'iterations;' }),
        patience.row,
        el('span', { text: 'without improvement;' }),
        maxTokens.row
      ),
      el('p', {
        class: 'hint',
        text: `Approving sends this loop’s requests to ${origin} without asking before each one, until it ends. It uses the assistant’s own tools (edit, run, calibrate), and its changes stay a proposal you apply or discard. You can stop it at any time.`,
      }),
      el('div', { class: 'actions' }, start, cancel)
    );
    cancel.onclick = () => box.remove();
    start.onclick = () => {
      const criteria: Criterion[] = [
        ...(noErrors.box.checked ? [{ kind: 'no-errors' as const }] : []),
        ...(lose.box.checked ? [{ kind: 'storages-lose' as const }] : []),
        ...(paid.box.checked ? [{ kind: 'paid' as const }] : []),
        ...fits
          .filter((f) => f.box.checked)
          .map((f) => ({
            kind: 'fit' as const,
            observation: f.id,
            minNse: Number(f.min.value) || 0,
          })),
      ];
      if (criteria.length === 0) {
        this.status.textContent = 'Choose at least one criterion.';
        return;
      }
      const tokens = Number(maxTokens.input.value);
      const goal: LoopGoal = Object.freeze({
        request,
        criteria: Object.freeze(criteria.map((c) => Object.freeze(c))),
        budget: Object.freeze({
          maxIterations: Math.max(1, Math.min(50, Number(iterations.input.value) || 5)),
          patience: Math.max(1, Number(patience.input.value) || 2),
          ...(tokens > 0 ? { maxTokens: tokens } : {}),
        }),
      });
      box.remove();
      this.input.value = '';
      void this.runLoopNow(goal);
    };
    this.log.append(box);
    this.log.scrollTop = this.log.scrollHeight;
  }

  private async runLoopNow(goal: LoopGoal): Promise<void> {
    const m = this._model;
    const ready = assistantReady();
    if (!m || !ready.ok || this.busy) return;
    const base = assistantGate();
    const origin = new URL(ready.cfg.endpoint).origin;
    const scoped = base.scope?.(origin, 'Iterate until it passes (approved once)');
    if (!scoped) return;
    const prev = this.cards.at(-1);
    if (prev?.state === 'pending') {
      prev.state = 'discarded';
      prev.redraw?.();
    }
    // The canvas follows the loop as one growing proposal (issue #57).
    const live: Card = {
      base: m,
      draft: m,
      steps: [],
      state: 'pending',
      activity: [],
      owner: [],
      picked: null,
      at: null,
    };
    const signal = { stopped: false };
    this.busy = true;
    this.sendBtn.disabled = true;
    this.iterateBtn.disabled = true;
    this.addMessage('user', `Iterate until it passes: ${goal.request}`);
    const meter = el('p', { class: 'meter', role: 'status' });
    const list = el('ol', { class: 'checkpoints' });
    const stop = el('button', { type: 'button', name: 'stop-loop', text: 'Stop' });
    stop.onclick = () => {
      signal.stopped = true;
      stop.disabled = true;
      stop.textContent = 'Stopping after this iteration…';
    };
    const box = el(
      'div',
      { class: 'card loop', role: 'group', 'aria-label': 'Iterating' },
      el('strong', { text: 'Iterating until it passes' }),
      meter,
      list,
      el('div', { class: 'actions' }, stop)
    );
    this.log.append(box);
    const checkpoints: Checkpoint[] = [];
    let tokens = 0;
    const show = (i: number) => {
      meter.textContent = `Iteration ${i} of ${goal.budget.maxIterations}${checkpoints.length ? ` · last: ${checkpoints.at(-1)!.passed}/${checkpoints.at(-1)!.total} criteria pass` : ''}${tokens ? ` · ${tokens} tokens` : ''}`;
    };
    show(1);
    const ctx: ToolContext = {
      draft: m,
      steps: [],
      author: { provider: ready.cfg.kind, model: ready.cfg.model },
      ...(this.runModel ? { run: this.runModel } : {}),
      ...(this.calibrate ? { calibrate: this.calibrate } : {}),
      ...(this.runEnergese ? { runEnergese: this.runEnergese } : {}),
    };
    const fit = this.fitModel;
    let out: LoopOutcome;
    try {
      out = await runLoop({
        cfg: ready.cfg,
        key: ready.key,
        gate: scoped.gate,
        goal,
        ctx,
        history: this.history,
        signal,
        ...(fit
          ? {
              nse: async (d: StudioModel) => {
                const fits = await fit(d).catch(() => new Map<string, number>());
                return (_: StudioModel, id: string) => fits.get(id);
              },
            }
          : {}),
        onStep: (name) => (this.status.textContent = `Working: ${name.replace(/_/g, ' ')}…`),
        onDraft: (d) => (live.draft = d),
        onActivity: (a) => {
          const i = live.activity.push(a) - 1;
          live.steps.push(...a.lines);
          for (const _ of a.lines) live.owner.push(i);
          this.showPreview(live);
        },
        onCheckpoint: (c) => {
          checkpoints.push(c);
          tokens += c.tokens.input + c.tokens.output;
          list.append(this.checkpointItem(c, checkpoints));
          show(c.iteration + 1);
        },
      });
    } finally {
      scoped.end();
      this.busy = false;
      this.sendBtn.disabled = false;
      this.iterateBtn.disabled = false;
      this.status.textContent = '';
    }
    stop.remove();
    meter.textContent = out.summary;
    box.dataset.stop = out.stop;
    box.querySelector('strong')!.textContent =
      out.stop === 'passed' ? 'Passed its criteria' : 'Stopped before passing';
    if (this.previewed === live) this.endPreview();
    if (!checkpoints.some((c) => c.steps.length)) {
      this.addNote(out.summary);
      return;
    }
    // The proposal is the last checkpoint; Roll back picks an earlier one.
    const card = this.cardUpTo(m, checkpoints, checkpoints.length - 1);
    this.cards.push(card);
    this.loopCard = { card, base: m, checkpoints };
    for (const li of list.querySelectorAll<HTMLElement>('li')) li.dataset.ended = 'true';
    for (const b of list.querySelectorAll<HTMLButtonElement>('button[name="roll-back"]'))
      b.disabled = false;
    this.addReply(
      el('div', { class: 'msg assistant' }),
      out.summary,
      [
        out.summary,
        ...checkpoints.map((c) => c.text),
        serialiseModel(m),
        serialiseModel(card.draft),
      ],
      card
    );
  }

  /** The loop that ended last, so Roll back can rebuild its proposal from a checkpoint. */
  private loopCard: { card: Card; base: StudioModel; checkpoints: Checkpoint[] } | null = null;

  /** A proposal of every step up to and including checkpoint `i`. */
  private cardUpTo(base: StudioModel, checkpoints: Checkpoint[], i: number): Card {
    const upTo = checkpoints.slice(0, i + 1);
    const activity = upTo.flatMap((c) => c.activity);
    const owner: number[] = [];
    activity.forEach((a, k) => a.lines.forEach(() => owner.push(k)));
    return {
      base,
      draft: checkpoints[i]!.draft,
      steps: activity.flatMap((a) => a.lines),
      state: 'pending',
      activity,
      owner,
      picked: null,
      at: null,
    };
  }

  /**
   * One iteration in the loop's history: how many criteria pass, what it did,
   * and buttons to show it on the canvas, compare it with the one before, and
   * roll the proposal back to it.
   */
  private checkpointItem(c: Checkpoint, all: Checkpoint[]): HTMLElement {
    const prev = all[c.iteration - 2];
    const showBtn = el('button', {
      type: 'button',
      class: 'ghost',
      name: 'show-checkpoint',
      text: 'Show',
      'aria-label': `Show iteration ${c.iteration}`,
    });
    showBtn.onclick = () => {
      const base = this.loopCard?.base ?? this._model;
      if (!base) return;
      this.showPreview({
        base,
        draft: c.draft,
        steps: [],
        state: 'pending',
        activity: c.activity,
        owner: [],
        picked: null,
        at: null,
      });
    };
    const compare = el('button', {
      type: 'button',
      class: 'ghost',
      name: 'compare-checkpoint',
      text: 'Compare',
      'aria-label': `Compare iteration ${c.iteration} with the one before`,
      'aria-expanded': 'false',
    });
    const detail = el(
      'div',
      { class: 'compare', hidden: '' },
      el(
        'ul',
        {},
        ...c.results.map((r, k) => {
          const was = prev?.results[k];
          const change = !was
            ? ''
            : was.pass === r.pass
              ? ''
              : r.pass
                ? ' (now passes)'
                : ' (now fails)';
          return el('li', {
            class: r.pass ? 'pass' : 'fail',
            text: `${r.pass ? '✓' : '✗'} ${r.detail}${change}`,
          });
        })
      ),
      c.steps.length
        ? el('ol', {}, ...c.steps.map((t) => el('li', { text: t })))
        : el('p', { class: 'hint', text: 'No changes in this iteration.' })
    );
    compare.onclick = () => {
      detail.hidden = !detail.hidden;
      compare.setAttribute('aria-expanded', String(!detail.hidden));
    };
    const rollBack = el('button', {
      type: 'button',
      class: 'ghost',
      name: 'roll-back',
      text: 'Roll back here',
      'aria-label': `Roll the proposal back to iteration ${c.iteration}`,
      title: 'Make this iteration the proposal to apply; the later ones are dropped from it',
    });
    rollBack.disabled = true;
    rollBack.onclick = () => {
      const lc = this.loopCard;
      if (!lc || lc.card.state !== 'pending') return;
      const next = this.cardUpTo(lc.base, lc.checkpoints, c.iteration - 1);
      Object.assign(lc.card, {
        draft: next.draft,
        steps: next.steps,
        activity: next.activity,
        owner: next.owner,
        picked: null,
        at: null,
      });
      lc.card.redraw?.();
      if (this.previewed === lc.card) this.showPreview(lc.card);
      this.status.textContent = `Rolled back to iteration ${c.iteration}.`;
    };
    return el(
      'li',
      { 'data-iteration': String(c.iteration), class: c.passed === c.total ? 'passed' : '' },
      el('span', {
        class: 'what',
        text: `Iteration ${c.iteration}: ${c.passed}/${c.total} criteria pass, ${c.steps.length} change${c.steps.length === 1 ? '' : 's'}`,
      }),
      el('span', { class: 'actions' }, showBtn, compare, rollBack),
      detail
    );
  }

  /**
   * Replay (issue #57): step through the draft as it stood after each step,
   * on the canvas, without changing it. Apply still takes the whole draft.
   */
  private replay(card: Card): HTMLElement {
    const n = card.activity.length;
    const at = card.at ?? n - 1;
    const back = el('button', {
      type: 'button',
      class: 'ghost',
      text: '◀',
      'aria-label': 'Step back',
      title: 'Show the draft one step earlier',
    });
    const forward = el('button', {
      type: 'button',
      class: 'ghost',
      text: '▶',
      'aria-label': 'Step forward',
      title: 'Show the draft one step later',
    });
    back.disabled = at <= 0;
    forward.disabled = at >= n - 1;
    const go = (to: number) => {
      card.at = to >= n - 1 ? null : to;
      card.picked = null;
      this.showPreview(card);
    };
    back.onclick = () => go(at - 1);
    forward.onclick = () => go(at + 1);
    return el(
      'div',
      { class: 'replay', role: 'group', 'aria-label': 'Replay' },
      el('span', { text: 'Replay' }),
      back,
      el('output', { text: `Step ${at + 1} of ${n}` }),
      forward
    );
  }

  private renderCard(card: Card): HTMLElement {
    const box = el('div', { class: 'card', role: 'group', 'aria-label': 'Proposed changes' });
    const draw = () => {
      const apply = el(
        'button',
        { type: 'button', class: 'primary', name: 'apply-card' },
        icon('check'),
        'Apply'
      );
      const discard = el('button', { type: 'button', name: 'discard-card', text: 'Discard' });
      const preview = el('button', {
        type: 'button',
        name: 'preview-card',
        text: 'Preview',
        title: 'Show these changes on the canvas, without applying them',
        'aria-pressed': String(this.previewed === card),
      });
      preview.onclick = () =>
        this.previewed === card ? this.endPreview() : this.showPreview(card);
      apply.onclick = () => {
        if (this.previewed === card) this.endPreview();
        if (this._model !== card.base) {
          card.state = 'stale';
          draw();
          return;
        }
        card.state = 'applied';
        const detail: EditDetail = {
          model: card.draft,
          label: `Assistant: ${card.steps.length} step${card.steps.length === 1 ? '' : 's'}`,
          by: 'assistant',
        };
        this.dispatchEvent(new CustomEvent<EditDetail>('diagram-edit', { detail, bubbles: true }));
        draw();
      };
      discard.onclick = () => {
        if (this.previewed === card) this.endPreview();
        card.state = 'discarded';
        draw();
      };
      const state =
        card.state === 'applied'
          ? el('p', { class: 'done', text: 'Applied. Undo takes it back in one step.' })
          : card.state === 'discarded'
            ? el('p', { class: 'done', text: 'Discarded.' })
            : card.state === 'stale'
              ? el('p', {
                  class: 'done warn-text',
                  text: 'The model changed since this was proposed, so it was not applied. Ask again.',
                })
              : el('div', { class: 'actions' }, apply, preview, discard);
      const live = card.state === 'pending';
      box.replaceChildren(
        el('strong', {
          text: `Proposed: ${card.steps.length} change${card.steps.length === 1 ? '' : 's'}`,
        }),
        el(
          'ol',
          {},
          ...(live ? this.stepItems(card) : card.steps.map((s) => el('li', { text: s })))
        ),
        ...(live && card.activity.length > 1 ? [this.replay(card)] : []),
        state
      );
      box.dataset.state = card.state;
    };
    card.redraw = draw;
    draw();
    return box;
  }
}

define('assistant-panel', AssistantPanel);
