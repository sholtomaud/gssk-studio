/**
 * The model card bundle (issue #65): the model, its card as Markdown, HTML
 * and JSON, its Energese code, and its observed data only when the person
 * chooses to include it. Laid out under one folder named by the model's slug.
 */
import { publishedModel } from '../model/document.ts';
import { serialiseModel } from '../model/io.ts';
import type { ObservationSeries, StudioModel } from '../model/types.ts';
import { slugify } from '../store/backup-layout.ts';
import type { ZipEntry } from '../store/zip.ts';
import type { ModelCard } from './card.ts';
import { cardHtml, cardJson, cardMarkdown } from './render.ts';

function csvCell(s: string): string {
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function seriesCsv(o: ObservationSeries): string {
  const head = o.unit ? `${o.name} [${o.unit}]` : o.name;
  return `time,${csvCell(head)}\n${o.times.map((t, i) => `${t},${o.values[i] ?? ''}`).join('\n')}\n`;
}

export interface BundleOptions {
  energese?: string;
  /** Include the observed series (and keep them in the model file); off by default. */
  includeData: boolean;
  date?: Date;
}

export function cardBundle(m: StudioModel, card: ModelCard, o: BundleOptions): ZipEntry[] {
  const slug = slugify(m.metadata.name);
  const model = o.includeData ? m : { ...m };
  if (!o.includeData) delete model._observations;
  const at = (name: string, text: string): ZipEntry => ({
    name: `${slug}/${name}`,
    text,
    ...(o.date ? { date: o.date } : {}),
  });
  const out = [
    at('model.gssk.json', serialiseModel(publishedModel(model))),
    at('model-card.md', cardMarkdown(card)),
    at('model-card.html', cardHtml(card)),
    at('model-card.json', cardJson(card)),
  ];
  if (o.energese !== undefined) out.push(at('model.energese.ts', o.energese));
  if (o.includeData) {
    for (const s of m._observations ?? []) {
      out.push(at(`data/${s.id.replace(/[^A-Za-z0-9._-]+/g, '_')}.csv`, seriesCsv(s)));
    }
  }
  return out;
}
