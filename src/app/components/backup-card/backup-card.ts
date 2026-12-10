/**
 * <backup-card>: Settings' backup section (issue #68): the backup folder and
 * its status, restore, the zip of all models, and the browser's storage.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import {
  backupNow,
  backupStatus,
  chooseBackupFolder,
  describeBackup,
  downloadAllModels,
  forgetBackupFolder,
  onBackupChange,
  requestPersistence,
  restoreFromFolder,
  resumeBackup,
  storageReport,
  when,
} from '../../backup-state.ts';
import template from './backup-card.html?raw';
import style from './backup-card.css?raw';

const MB = 1024 * 1024;
const size = (b: number) =>
  b < 10 * MB ? `${(b / MB).toFixed(1)} MB` : `${Math.round(b / MB)} MB`;

export class BackupCard extends BaseComponent {
  private stop: (() => void) | null = null;

  constructor() {
    super(template, style);
  }

  override init(): void {
    const act = (fn: () => Promise<unknown>) => () =>
      void fn().catch((err: unknown) =>
        this.say(err instanceof Error ? err.message : String(err), 'bad')
      );
    this.$<HTMLButtonElement>('.choose').onclick = act(async () => {
      if (await chooseBackupFolder()) this.say('');
    });
    this.$<HTMLButtonElement>('.resume').onclick = act(resumeBackup);
    this.$<HTMLButtonElement>('.now').onclick = act(backupNow);
    this.$<HTMLButtonElement>('.forget').onclick = act(async () => {
      await forgetBackupFolder();
      this.say('Stopped backing up. The folder and its files are left as they are.');
    });
    this.$<HTMLButtonElement>('.restore').onclick = act(async () => {
      const r = await restoreFromFolder();
      if (!r) return;
      const parts = [`Restored ${r.restored} model${r.restored === 1 ? '' : 's'}`];
      if (r.skipped) parts.push(`${r.skipped} already here`);
      if (r.failed.length) parts.push(`${r.failed.length} could not be read`);
      this.say(`${parts.join(', ')}.`, r.failed.length ? 'bad' : 'good');
    });
    this.$<HTMLButtonElement>('.zip').onclick = act(async () => {
      const n = await downloadAllModels();
      this.say(`Downloaded ${n} model${n === 1 ? '' : 's'}.`, 'good');
    });
    this.$<HTMLButtonElement>('.persist').onclick = act(async () => {
      const ok = await requestPersistence();
      this.say(
        ok
          ? 'The browser will keep this site’s storage unless you clear it.'
          : 'The browser did not agree to keep storage. Back up to a folder or download a zip.',
        ok ? 'good' : 'bad'
      );
      await this.renderStorage();
    });
    this.stop = onBackupChange(() => this.render());
    this.render();
    void this.renderStorage();
  }

  override destroy(): void {
    this.stop?.();
    this.stop = null;
  }

  private say(text: string, kind: 'good' | 'bad' | '' = ''): void {
    const msg = this.$('.note');
    msg.textContent = text;
    msg.className = `note ${kind}`;
  }

  private render(): void {
    const s = backupStatus();
    this.$('.folder').hidden = !s.supported;
    this.$('.unsupported').hidden = s.supported;
    const state = this.$('.state');
    const d = describeBackup(s);
    state.textContent = d.text;
    state.className = `state ${d.kind}`;
    this.$<HTMLButtonElement>('.choose').textContent = s.folder
      ? 'Change folder…'
      : 'Back up to a folder…';
    this.$('.resume').hidden = s.state !== 'needs-permission';
    this.$('.now').hidden = !s.folder || s.state === 'needs-permission';
    this.$<HTMLButtonElement>('.now').disabled = s.state === 'running';
    this.$('.forget').hidden = !s.folder;
    this.$('.zip-when').textContent = s.lastZipAt
      ? `Last downloaded ${when(s.lastZipAt)}.`
      : 'Not downloaded yet.';
  }

  private async renderStorage(): Promise<void> {
    const r = await storageReport();
    const used =
      r.usage !== null && r.quota !== null
        ? ` Using ${size(r.usage)} of the ${size(r.quota)} the browser allows this site.`
        : '';
    const kept =
      r.persisted === null
        ? 'This browser does not say whether it may clear this site’s storage.'
        : r.persisted
          ? 'Persistent: the browser will not clear this site’s storage on its own.'
          : 'Not persistent: the browser may clear this site’s storage when space runs low.';
    this.$('.storage').textContent = `${kept}${used}`;
    this.$('.persist').hidden = r.persisted !== false;
  }
}

define('backup-card', BackupCard);
