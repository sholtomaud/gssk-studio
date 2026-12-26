/**
 * The model card's downloads (issue #65): Markdown, HTML, and a bundle zip
 * with the model, card, code and (only when asked) its data. Nothing leaves
 * the browser.
 */
import pin from '../../vendor/gssk/GSSK_PIN.json' with { type: 'json' };
import { cardBundle } from '../card/bundle.ts';
import { modelCard, type CardOptions, type ModelCard } from '../card/card.ts';
import { cardHtml, cardMarkdown } from '../card/render.ts';
import type { StudioModel } from '../model/types.ts';
import type { RunResult } from '../sim/run.ts';
import { slugify } from '../store/backup-layout.ts';
import { zipFiles } from '../store/zip.ts';
import { downloadBlob, downloadText } from './ui.ts';

export async function cardFor(
  m: StudioModel,
  runs: readonly RunResult[],
  extra: Pick<CardOptions, 'authors' | 'licence' | 'calibration'> = {}
): Promise<ModelCard> {
  const first = runs[0]?.manifest;
  return modelCard(m, {
    ...extra,
    runs,
    kernel: first
      ? { version: first.kernelVersion, sha256: first.kernelSha256 }
      : { version: pin.version, sha256: pin.sha256['gssk.wasm'] },
    generated: new Date().toISOString(),
  });
}

export async function downloadCard(
  m: StudioModel,
  runs: readonly RunResult[],
  format: 'md' | 'html'
): Promise<void> {
  const card = await cardFor(m, runs);
  const name = `${slugify(m.metadata.name)}.model-card.${format}`;
  if (format === 'md') downloadText(name, cardMarkdown(card), 'text/markdown');
  else downloadText(name, cardHtml(card), 'text/html');
}

export async function downloadCardBundle(
  m: StudioModel,
  runs: readonly RunResult[],
  includeData: boolean,
  energese?: string
): Promise<void> {
  const card = await cardFor(m, runs);
  const zip = zipFiles(
    cardBundle(m, card, { includeData, ...(energese !== undefined ? { energese } : {}) })
  );
  downloadBlob(
    `${slugify(m.metadata.name)}.model-card.zip`,
    new Blob([zip as BlobPart], { type: 'application/zip' })
  );
}
