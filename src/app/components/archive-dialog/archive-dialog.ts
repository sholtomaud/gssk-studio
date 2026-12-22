/**
 * <archive-dialog>: Archive to Zenodo (issue #69, ADR 0051). It checks the
 * model against the archiving rules and lists the reasons it is refused, and
 * lists what an upload would publish. Uploading itself waits for Zenodo's
 * origins to join the Content Security Policy (ADR 0051, step 2): until then
 * nothing here can leave the app, and the dialog says so.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import type { Eligibility } from '../../../archive/eligibility.ts';
import type { PublishedItem } from '../../../archive/privacy.ts';
import { el } from '../../ui.ts';
import style from './archive-dialog.css?raw';

export class ArchiveDialog extends BaseComponent {
  private dialog!: HTMLDialogElement;

  constructor() {
    super('', style);
  }

  override init(): void {
    if (this.dialog) return;
    this.dialog = el('dialog', { class: 'archive', 'aria-label': 'Archive to Zenodo' });
    this.append(this.dialog);
  }

  open(e: Eligibility, items: readonly PublishedItem[]): void {
    const d = this.dialog;
    const close = el('button', { type: 'button', text: 'Close' });
    close.onclick = () => d.close();
    const body: HTMLElement[] = [el('h2', { text: 'Archive to Zenodo' })];
    if (!e.eligible) {
      body.push(
        el('p', {
          class: 'verdict refused',
          text: 'This model can’t be archived yet. A model is archived only when it passes acceptance criteria that cite published standards, and its model card is complete:',
        }),
        el('ul', { class: 'reasons' }, ...e.reasons.map((r) => el('li', { text: r })))
      );
    } else {
      body.push(
        el('p', { class: 'verdict ok', text: 'This model meets the archiving rules.' }),
        el(
          'ul',
          { class: 'standards' },
          ...e.standards.map((s) => el('li', { text: `${s.criterion}: ${s.citation}` }))
        )
      );
    }
    body.push(
      el('h3', { text: 'What an upload would publish' }),
      el(
        'ul',
        { class: 'publish' },
        ...items.map((i) =>
          el('li', {
            class: i.data ? 'data' : '',
            text: `${i.file}: ${i.what}${i.data ? ' (data)' : ''}`,
          })
        )
      ),
      el('p', {
        class: 'hint',
        text: 'Uploading isn’t switched on in this version: nothing is sent to Zenodo. Download the model card bundle to deposit it by hand on zenodo.org.',
      }),
      el('div', { class: 'actions' }, close)
    );
    d.replaceChildren(...body);
    d.showModal();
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
