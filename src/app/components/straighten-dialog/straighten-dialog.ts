/**
 * <straighten-dialog>: square up a photo taken at an angle by its four
 * corners (FR-VAL-012, ADR 0054). It always works from the photo as taken, so
 * straightening twice loses nothing.
 */
import { BaseComponent, define } from '../../core/base-component.ts';
import type { Photo } from '../../../validate/photos.ts';
import { quadProblem, startCorners, type Pt, type Quad } from '../../../validate/straighten.ts';
import '../photo-stage/photo-stage.ts';
import type { PhotoStage } from '../photo-stage/photo-stage.ts';
import template from './straighten-dialog.html?raw';
import style from './straighten-dialog.css?raw';

const CORNERS = ['Top left', 'Top right', 'Bottom right', 'Bottom left'];

export interface StraightenActions {
  apply: (corners: Quad) => Promise<void>;
  restore: () => Promise<void>;
}

export class StraightenDialog extends BaseComponent {
  constructor() {
    super(template, style);
  }

  override init(): void {
    const dialog = this.$<HTMLDialogElement>('dialog');
    this.$<HTMLButtonElement>('.cancel').onclick = () => dialog.close();
    dialog.onclose = () => this.$<PhotoStage>('photo-stage').clear();
  }

  /** Open on a photo; `taken` is its image before any straightening. */
  async open(photo: Photo, taken: Blob, actions: StraightenActions): Promise<void> {
    const dialog = this.$<HTMLDialogElement>('dialog');
    const stage = this.$<PhotoStage>('photo-stage');
    const status = this.$('.status');
    const apply = this.$<HTMLButtonElement>('.apply');
    const restore = this.$<HTMLButtonElement>('.restore');
    const { width, height } = photo.original ?? photo;
    const corners = structuredClone(photo.original?.corners ?? startCorners(width, height));

    const say = (text: string, bad = false) => {
      status.textContent = text;
      status.classList.toggle('bad', bad);
    };
    const update = () => {
      stage.setLines([{ points: corners, closed: true }]);
      const problem = quadProblem(corners);
      say(problem ?? '', !!problem);
      apply.disabled = !!problem;
    };
    const run = async (what: () => Promise<void>) => {
      apply.disabled = restore.disabled = true;
      say('Working…');
      try {
        await what();
        dialog.close();
      } catch (err) {
        say(err instanceof Error ? err.message : String(err), true);
        apply.disabled = false;
      } finally {
        restore.disabled = false;
      }
    };
    apply.onclick = () => void run(() => actions.apply(corners));
    restore.hidden = !photo.original;
    restore.onclick = () => void run(actions.restore);

    dialog.showModal();
    try {
      await stage.show(taken, width, height, photo.name);
    } catch {
      say('The photo could not be shown.', true);
      return;
    }
    stage.setMarks(
      corners.map((at, i) => ({
        at,
        label: `${CORNERS[i]} corner`,
        big: true,
        onMove: (p: Pt) => {
          corners[i] = p;
          update();
        },
      }))
    );
    update();
  }
}

define('straighten-dialog', StraightenDialog);
