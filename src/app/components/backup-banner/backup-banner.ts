/**
 * <backup-banner>: the library's word on backups (issue #68). It offers to
 * restore when the library is empty, warns when backups are paused or
 * failing, and reminds people whose browser cannot write to a folder to
 * download a zip. The library page tells it how many models there are and
 * hears `models-restored` when it should list them again.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { navigate } from '../../core/router.ts';
import {
  backupStatus,
  chooseBackupFolder,
  describeBackup,
  downloadAllModels,
  onBackupChange,
  restoreFromFolder,
  resumeBackup,
  startBackup,
  when,
  zipReminderDue,
} from '../../backup-state.ts';
import { el, toast } from '../../ui.ts';
import template from './backup-banner.html?raw';
import style from './backup-banner.css?raw';

export class BackupBanner extends BaseComponent {
  private stop: (() => void) | null = null;
  private count: number | null = null;

  constructor() {
    super(template, style);
  }

  override init(): void {
    this.stop = onBackupChange(() => this.render());
    void startBackup().then(() => this.render());
  }

  override destroy(): void {
    this.stop?.();
    this.stop = null;
  }

  /** How many models the library holds. */
  setCount(n: number): void {
    this.count = n;
    this.render();
  }

  private button(text: string, fn: () => Promise<unknown>, cls = ''): HTMLButtonElement {
    const b = el('button', { type: 'button', class: cls, text });
    b.onclick = () =>
      void fn().catch((err: unknown) => toast(err instanceof Error ? err.message : String(err)));
    return b;
  }

  private show(text: string, kind: '' | 'bad', ...buttons: HTMLButtonElement[]): void {
    const box = this.$('.banner');
    box.hidden = false;
    box.className = `banner card ${kind}`;
    this.$('.text').textContent = text;
    this.$('.row').replaceChildren(...buttons);
  }

  private render(): void {
    const s = backupStatus();
    const n = this.count;
    const restore = this.button(
      s.folder ? `Restore from “${s.folder}”` : 'Restore from a folder…',
      async () => {
        const r = await restoreFromFolder();
        if (!r) return;
        toast(
          `Restored ${r.restored} model${r.restored === 1 ? '' : 's'}${
            r.failed.length ? `; ${r.failed.length} could not be read` : ''
          }.`
        );
        this.dispatchEvent(new CustomEvent('models-restored', { bubbles: true }));
      },
      'primary'
    );
    this.$('.banner').hidden = true;
    if (n === null) return;
    if (s.state === 'needs-permission' || s.state === 'failing') {
      const d = describeBackup(s);
      this.show(
        d.text,
        'bad',
        s.state === 'needs-permission'
          ? this.button('Allow access again', resumeBackup, 'primary')
          : this.button('Open Settings', async () => navigate('/settings'))
      );
    } else if (n === 0 && s.supported) {
      this.show(
        s.folder
          ? `No models here. Restore them from your backup folder “${s.folder}”?`
          : 'Lost your models? If you backed them up to a folder, restore them from it.',
        '',
        restore
      );
    } else if (n > 0 && s.supported && !s.folder) {
      this.show(
        'Your models are only in this browser, which can clear its storage. Back them up to a folder you choose.',
        '',
        this.button('Back up to a folder…', chooseBackupFolder)
      );
    } else if (n > 0 && !s.supported && zipReminderDue(s)) {
      this.show(
        `Your models are only in this browser, which can clear its storage. Download a copy${
          s.lastZipAt ? ` (last done ${when(s.lastZipAt)})` : ''
        }.`,
        '',
        this.button('Download all models (.zip)', downloadAllModels)
      );
    }
  }
}

define('backup-banner', BackupBanner);
