/**
 * <archive-dialog>: Archive to Zenodo (issue #69, ADR 0051). It checks the
 * model against the archiving rules as the person fills in the creators and
 * licence, lists what an upload would publish, and, once the model qualifies,
 * uploads it to Zenodo as a **draft** (step 2): after the person agrees to the
 * exact calls in the consent dialog, with a token kept only while the dialog
 * is open. The person reviews and publishes the draft on zenodo.org; this app
 * never publishes.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { archiveEligibility, type Eligibility } from '../../../archive/eligibility.ts';
import { consentBody, parseCreators } from '../../../archive/plan.ts';
import type { PublishedItem } from '../../../archive/privacy.ts';
import {
  createDraft,
  fetchTransport,
  zenodoMetadata,
  ZENODO,
  ZENODO_SANDBOX,
  type DraftRequest,
} from '../../../archive/zenodo.ts';
import type { CardAuthor, ModelCard } from '../../../card/card.ts';
import type { Issue } from '../../../model/validate.ts';
import { consentDialog } from '../consent-dialog/consent-dialog.ts';
import { el } from '../../ui.ts';
import style from './archive-dialog.css?raw';

export interface ArchiveContext {
  /** The model card, with these people as its authors and this licence. */
  card(authors: CardAuthor[], licence: string): Promise<ModelCard>;
  issues: readonly Issue[];
  /** The upload's files for a card; observed data only when asked. */
  files(card: ModelCard, includeData: boolean): { name: string; bytes: Uint8Array }[];
  /** What those files would publish. */
  items(files: readonly { name: string; bytes: Uint8Array }[]): PublishedItem[];
  /** Starting values: the people and licence a capsule names. */
  creators: string;
  licence: string;
  studio: { repo: string; version?: string };
}

export class ArchiveDialog extends BaseComponent {
  private dialog!: HTMLDialogElement;
  /** Bumped on each check, so a slow card never overwrites a newer one. */
  private turn = 0;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.dialog) return;
    this.dialog = el('dialog', { class: 'archive', 'aria-label': 'Archive to Zenodo' });
    this.append(this.dialog);
  }

  open(ctx: ArchiveContext): void {
    const d = this.dialog;
    const field = (label: string, input: HTMLElement, hint?: string) =>
      el(
        'label',
        { class: 'field' },
        el('span', { text: label }),
        input,
        hint ? el('small', { text: hint }) : null
      );

    const creators = el('textarea', {
      rows: '2',
      name: 'creators',
      placeholder: 'Family name, Given names 0000-0000-0000-0000',
    });
    creators.value = ctx.creators;
    const licence = el('input', { type: 'text', name: 'licence', placeholder: 'CC-BY-4.0' });
    licence.value = ctx.licence;
    const withData = el('input', { type: 'checkbox', name: 'data' });
    withData.checked = true;
    const where = el(
      'select',
      { name: 'where' },
      el('option', { value: ZENODO, text: 'zenodo.org' }),
      el('option', { value: ZENODO_SANDBOX, text: 'sandbox.zenodo.org (a test server)' })
    );
    const token = el('input', { type: 'password', name: 'token', autocomplete: 'off' });
    const previous = el('input', {
      type: 'text',
      name: 'previous',
      inputmode: 'numeric',
      placeholder: 'optional',
    });

    const verdict = el('div', { class: 'check', 'aria-live': 'polite' });
    const publish = el('ul', { class: 'publish' });
    const status = el('p', { class: 'status', role: 'status' });
    const create = el('button', {
      type: 'button',
      class: 'primary',
      text: 'Create draft on Zenodo',
    });
    const close = el('button', { type: 'button', text: 'Close' });

    let current: {
      card: ModelCard;
      e: Eligibility;
      files: { name: string; bytes: Uint8Array }[];
    } | null = null;
    let busy = false;
    const people = () => parseCreators(creators.value);
    const prevId = () => {
      const t = previous.value.trim();
      return /^\d+$/.test(t) ? Number(t) : undefined;
    };
    const ready = () =>
      !busy &&
      !!current?.e.eligible &&
      !people().errors.length &&
      !!token.value.trim() &&
      (!previous.value.trim() || prevId() !== undefined);
    const refreshButton = () => {
      create.disabled = !ready();
    };

    const check = async () => {
      const turn = ++this.turn;
      const p = people();
      const card = await ctx.card(p.authors, licence.value.trim());
      if (turn !== this.turn) return;
      const e = archiveEligibility(card, ctx.issues);
      const files = ctx.files(card, withData.checked);
      current = { card, e, files };
      const reasons = [...p.errors, ...e.reasons];
      verdict.replaceChildren(
        ...(reasons.length
          ? [
              el('p', {
                class: 'verdict refused',
                text: 'This model can’t be archived yet. A model is archived only when it passes acceptance criteria that cite published standards, and its model card is complete:',
              }),
              el('ul', { class: 'reasons' }, ...reasons.map((r) => el('li', { text: r }))),
            ]
          : [
              el('p', { class: 'verdict ok', text: 'This model meets the archiving rules.' }),
              el(
                'ul',
                { class: 'standards' },
                ...e.standards.map((s) => el('li', { text: `${s.criterion}: ${s.citation}` }))
              ),
            ])
      );
      publish.replaceChildren(
        ...ctx.items(files).map((i) =>
          el('li', {
            class: i.data ? 'data' : '',
            text: `${i.file}: ${i.what}${i.data ? ' (data)' : ''}`,
          })
        )
      );
      refreshButton();
    };

    const upload = async () => {
      if (!current || !ready()) return;
      const p = people();
      const base = where.value === ZENODO_SANDBOX ? ZENODO_SANDBOX : ZENODO;
      const id = prevId();
      const req: Omit<DraftRequest, 'token'> = {
        base,
        metadata: zenodoMetadata(current.card, { creators: p.creators, studio: ctx.studio }),
        files: current.files,
        ...(id !== undefined ? { previousId: id } : {}),
      };
      const answer = await consentDialog().ask(
        {
          provider: 'Zenodo',
          purpose: `Create a draft on ${new URL(base).host} for you to review and publish there`,
          url: base,
          body: consentBody(req),
        },
        true
      );
      if (answer === 'cancel') {
        status.textContent = 'Not sent.';
        return;
      }
      busy = true;
      refreshButton();
      status.textContent = 'Uploading to Zenodo…';
      try {
        const draft = await createDraft(
          fetchTransport((u, i) => fetch(u, i)),
          { ...req, token: token.value.trim() }
        );
        status.replaceChildren(
          'Draft created. Nothing is published yet: ',
          el('a', {
            href: draft.html,
            target: '_blank',
            rel: 'noopener noreferrer',
            text: 'review and publish it on Zenodo',
          }),
          draft.doi ? `. Its DOI will be ${draft.doi} once you publish.` : '.',
          ` Keep its deposition ID, ${draft.id}, to archive a new version later.`
        );
      } catch (err) {
        status.textContent = err instanceof Error ? err.message : String(err);
      } finally {
        busy = false;
        refreshButton();
      }
    };

    for (const i of [creators, licence, withData]) i.addEventListener('input', () => void check());
    withData.addEventListener('change', () => void check());
    for (const i of [token, previous]) i.addEventListener('input', refreshButton);
    create.onclick = () => void upload();
    close.onclick = () => d.close();
    // The token lives only in this input: cleared on close.
    d.onclose = () => {
      token.value = '';
    };

    d.replaceChildren(
      el('h2', { text: 'Archive to Zenodo' }),
      field(
        'Creators, one per line',
        creators,
        'As Zenodo asks: “Family name, Given names”, then an ORCID iD if they have one.'
      ),
      field('Licence', licence, 'An SPDX identifier, such as CC-BY-4.0.'),
      el('label', { class: 'check-row' }, withData, ' Include the observed data'),
      verdict,
      el('h3', { text: 'What an upload would publish' }),
      publish,
      el('h3', { text: 'Upload as a draft' }),
      field('Server', where),
      field(
        'Zenodo token',
        token,
        'A personal access token with the deposit:write scope. Kept only while this dialog is open.'
      ),
      field(
        'New version of deposition',
        previous,
        'The deposition ID of the version archived before, to keep one concept DOI.'
      ),
      el('p', {
        class: 'hint',
        text: 'Checking sends nothing: nothing is sent to Zenodo until you press Create draft and agree to the exact calls. The draft is never published from here.',
      }),
      status,
      el('div', { class: 'actions' }, create, close)
    );
    create.disabled = true;
    d.showModal();
    void check();
    close.focus();
  }
}

define('archive-dialog', ArchiveDialog);

export function archiveDialog(): ArchiveDialog {
  let d = document.querySelector<ArchiveDialog>('archive-dialog');
  if (!d) {
    d = document.createElement('archive-dialog') as ArchiveDialog;
    document.body.append(d);
  }
  return d;
}
