/**
 * <validate-page>: validating against published figures (FR-VAL-010,
 * FR-VAL-011, ADR 0053). Cases, one per published model, each with its
 * photos: taken with the phone's camera, picked, or dropped as a folder, shrunk
 * and kept in this browser. "Build from photos" opens a model whose assistant
 * is sent the photos, after the person agrees.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import { navigate } from '../../core/router.ts';
import { emptyModel } from '../../../model/types.ts';
import { createModel, getModel } from '../../../store/models.ts';
import {
  deleteCase,
  getCase,
  listCases,
  photoBlob,
  removePhoto,
  saveCase,
  saveCaseWithPhotos,
} from '../../../store/photo-cases.ts';
import {
  ROLES,
  ROLE_LABELS,
  citation,
  groupFiles,
  type PhotoCase,
  type PhotoRole,
} from '../../../validate/photos.ts';
import { droppedFiles, takeIn } from '../../photo-intake.ts';
import { requestPhotoBuild } from '../../photo-build.ts';
import template from './validate-page.html?raw';
import style from './validate-page.css?raw';

export class ValidatePage extends BaseComponent {
  /** blob: URLs of the thumbnails shown, revoked on each render and on leaving. */
  private urls: string[] = [];

  constructor() {
    super(template, style);
  }

  override init(): void {
    const form = this.$<HTMLFormElement>('form.add');
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const s = (k: string) => String(f.get(k) ?? '').trim();
      void this.newCase({
        title: s('title'),
        source: s('source'),
        figure: s('figure'),
        page: s('page'),
      }).then(() => form.reset());
    };
    const bulk = this.$<HTMLInputElement>('.bulk-input');
    this.$<HTMLButtonElement>('.bulk-files').onclick = () => bulk.click();
    bulk.onchange = () => {
      const files = [...(bulk.files ?? [])];
      bulk.value = '';
      void this.bulkAdd(files);
    };
    const folder = this.$<HTMLInputElement>('.folder-input');
    this.$<HTMLButtonElement>('.bulk-folder').onclick = () => folder.click();
    folder.onchange = () => {
      const files = [...(folder.files ?? [])];
      folder.value = '';
      void this.bulkAdd(files);
    };
    this.dropZone(this.$('.bulk'), (files) => this.bulkAdd(files));
    void this.render();
  }

  override destroy(): void {
    for (const u of this.urls) URL.revokeObjectURL(u);
    this.urls = [];
  }

  private say(text: string, kind: 'good' | 'bad' | '' = ''): void {
    const n = this.$('.note');
    n.textContent = text;
    n.className = `note ${kind}`;
  }

  private dropZone(zone: HTMLElement, take: (files: File[]) => Promise<void>): void {
    zone.addEventListener('dragover', (e) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      e.stopPropagation();
      zone.classList.add('over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', (e) => {
      if (!e.dataTransfer) return;
      e.preventDefault();
      e.stopPropagation();
      zone.classList.remove('over');
      void droppedFiles(e.dataTransfer).then(take);
    });
  }

  private async newCase(fields: Pick<PhotoCase, 'title' | 'source' | 'figure' | 'page'>) {
    try {
      const c: PhotoCase = {
        ...fields,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        photos: [],
      };
      await saveCase(c);
      this.say(`Added ${c.title}. Take or add its photos below.`, 'good');
      await this.render();
    } catch (err) {
      this.say(err instanceof Error ? err.message : String(err), 'bad');
    }
  }

  /** Many files at once: one case per figure name (FR-VAL-010). */
  private async bulkAdd(files: File[]): Promise<void> {
    if (!files.length) return;
    this.say(`Reading ${files.length} file${files.length === 1 ? '' : 's'}…`);
    const { photos, skipped } = await takeIn(files);
    const groups = groupFiles(photos.map((p) => p.photo.name));
    let at = Date.now();
    for (const g of groups) {
      const these = g.files.map((i) => photos[i]!);
      const c: PhotoCase = {
        id: crypto.randomUUID(),
        title: g.title,
        source: '',
        figure: '',
        page: '',
        // Distinct times keep the cases in the order of the files.
        createdAt: new Date(at++).toISOString(),
        photos: these.map((p) => p.photo),
      };
      await saveCaseWithPhotos(
        c,
        these.map((p) => ({ id: p.photo.id, blob: p.blob }))
      );
    }
    this.say(
      `Added ${photos.length} photo${photos.length === 1 ? '' : 's'} as ${groups.length} case${groups.length === 1 ? '' : 's'}.` +
        (skipped.length ? ` Skipped: ${skipped.join(' ')}` : ''),
      skipped.length ? 'bad' : 'good'
    );
    await this.render();
  }

  /** Photos into one case. */
  private async addTo(id: string, files: File[], role?: PhotoRole): Promise<void> {
    if (!files.length) return;
    const { photos, skipped } = await takeIn(files, role);
    const c = await getCase(id);
    if (!c) return;
    await saveCaseWithPhotos(
      { ...c, photos: [...c.photos, ...photos.map((p) => p.photo)] },
      photos.map((p) => ({ id: p.photo.id, blob: p.blob }))
    );
    this.say(
      `Added ${photos.length} photo${photos.length === 1 ? '' : 's'} to ${c.title}.` +
        (skipped.length ? ` Skipped: ${skipped.join(' ')}` : ''),
      skipped.length ? 'bad' : 'good'
    );
    await this.render();
  }

  private async render(): Promise<void> {
    const cases = await listCases();
    for (const u of this.urls) URL.revokeObjectURL(u);
    this.urls = [];
    const list = this.$('.list');
    list.replaceChildren();
    this.$('.empty').hidden = cases.length > 0;
    const tpl = this.$<HTMLTemplateElement>('template.case-tpl');
    for (const c of cases) {
      const node = tpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
      node.dataset.case = c.id;
      node.setAttribute('aria-label', c.title);
      list.append(node);
      await this.fill(node, c);
    }
  }

  private async fill(node: HTMLElement, c: PhotoCase): Promise<void> {
    const q = <T extends HTMLElement>(s: string) => node.querySelector<T>(s)!;
    for (const k of ['title', 'source', 'figure', 'page'] as const) {
      const input = q<HTMLInputElement>(`input[name="${k}"]`);
      input.value = c[k];
      input.onchange = () => void this.edit(c.id, k, input.value);
    }
    q('.photos-empty').hidden = c.photos.length > 0;
    const ul = q('.photos');
    const ptpl = this.$<HTMLTemplateElement>('template.photo-tpl');
    for (const p of c.photos) {
      const li = ptpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
      li.dataset.photo = p.id;
      const img = li.querySelector('img')!;
      img.alt = `${ROLE_LABELS[p.role]}: ${p.name}`;
      const blob = await photoBlob(p.id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        this.urls.push(url);
        img.src = url;
      }
      li.querySelector('.name')!.textContent =
        `${p.name} · ${p.width}×${p.height}, ${Math.round(p.bytes / 1024)} KB`;
      const select = li.querySelector('select')!;
      select.setAttribute('aria-label', `What ${p.name} shows`);
      for (const r of ROLES)
        select.append(
          Object.assign(document.createElement('option'), { value: r, text: ROLE_LABELS[r] })
        );
      select.value = p.role;
      select.onchange = () => void this.setRole(c.id, p.id, select.value as PhotoRole);
      const remove = li.querySelector<HTMLButtonElement>('.remove')!;
      remove.setAttribute('aria-label', `Remove ${p.name}`);
      remove.onclick = () =>
        void getCase(c.id)
          .then((now) => now && removePhoto(now, p.id))
          .then(() => this.render());
      ul.append(li);
    }
    const take = q<HTMLInputElement>('.take-input');
    q<HTMLButtonElement>('.take').onclick = () => take.click();
    take.onchange = () => {
      const files = [...(take.files ?? [])];
      take.value = '';
      void this.addTo(c.id, files);
    };
    const add = q<HTMLInputElement>('.add-input');
    q<HTMLButtonElement>('.add-images').onclick = () => add.click();
    add.onchange = () => {
      const files = [...(add.files ?? [])];
      add.value = '';
      void this.addTo(c.id, files);
    };
    this.dropZone(node, (files) => this.addTo(c.id, files));
    const build = q<HTMLButtonElement>('.build');
    build.disabled = c.photos.length === 0;
    build.title = c.photos.length
      ? 'Open a model and send these photos to the assistant to build it (you see and agree to the request first)'
      : 'Add photos first';
    build.onclick = () => void this.build(c.id);
    const open = q<HTMLAnchorElement>('.open-model');
    if (c.modelId && (await getModel(c.modelId))) {
      open.hidden = false;
      open.href = `model/${encodeURIComponent(c.modelId)}`;
      open.dataset.route = `/model/${c.modelId}`;
    }
    q<HTMLButtonElement>('.delete').onclick = () => {
      if (!confirm(`Delete ${c.title} and its photos? A model built from it stays.`)) return;
      void deleteCase(c).then(() => this.render());
    };
  }

  private async edit(id: string, key: 'title' | 'source' | 'figure' | 'page', value: string) {
    const c = await getCase(id);
    if (!c) return;
    try {
      await saveCase({ ...c, [key]: value });
      if (key === 'title')
        this.$(`article.case[data-case="${CSS.escape(id)}"]`).setAttribute(
          'aria-label',
          value.trim()
        );
    } catch (err) {
      this.say(err instanceof Error ? err.message : String(err), 'bad');
    }
  }

  private async setRole(id: string, photoId: string, role: PhotoRole): Promise<void> {
    const c = await getCase(id);
    if (!c) return;
    await saveCase({ ...c, photos: c.photos.map((p) => (p.id === photoId ? { ...p, role } : p)) });
    const img = this.querySelector<HTMLImageElement>(`li[data-photo="${CSS.escape(photoId)}"] img`);
    const p = c.photos.find((x) => x.id === photoId);
    if (img && p) img.alt = `${ROLE_LABELS[role]}: ${p.name}`;
  }

  /** Open the case's model (a new one the first time) and have its assistant build it. */
  private async build(id: string): Promise<void> {
    const c = await getCase(id);
    if (!c || !c.photos.length) return;
    let modelId = c.modelId && (await getModel(c.modelId)) ? c.modelId : undefined;
    if (!modelId) {
      const m = emptyModel(c.title);
      const cite = citation(c);
      m.metadata.description = `Built from photos${cite ? ` of ${cite}` : ''}.`;
      modelId = await createModel(m);
      await saveCase({ ...c, modelId });
    }
    requestPhotoBuild(modelId, c.id);
    navigate(`/model/${modelId}`);
  }
}

define('validate-page', ValidatePage);
