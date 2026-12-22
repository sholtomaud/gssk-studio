/**
 * What an archive upload would publish (issue #69, NFR-PRIV-002): every file,
 * and within the model every field that carries data or names a source, so
 * the person confirms each one before anything is sent.
 */
import type { StudioModel } from '../model/types.ts';

export interface PublishedItem {
  /** The file in the upload. */
  file: string;
  /** What in it would become public, in words. */
  what: string;
  /** Data a person supplied (observations, data marks), as opposed to the model itself. */
  data: boolean;
}

export function publicationList(
  m: StudioModel,
  files: readonly { name: string; bytes: number }[]
): PublishedItem[] {
  const out: PublishedItem[] = files.map((f) => ({
    file: f.name,
    what: `${f.bytes} bytes`,
    data: /(^|\/)data\//.test(f.name),
  }));
  const model = files.find((f) => f.name.endsWith('model.gssk.json'))?.name;
  if (!model) return out;
  for (const o of m._observations ?? []) {
    out.push({
      file: model,
      what: `Observed series “${o.name}”: ${o.values.length} values${o.source ? ` from ${o.source}` : ''}`,
      data: true,
    });
  }
  for (const [key, p] of Object.entries(m._provenance ?? {})) {
    if (p.by === 'data' && (p.source || p.series)) {
      out.push({
        file: model,
        what: `Input ${key} read from ${[p.source, p.series].filter(Boolean).join(', ')}`,
        data: true,
      });
    }
    if (p.by === 'device') {
      out.push({
        file: model,
        what: `Input ${key} measured by the device${p.device ? ` “${p.device.name}”` : ''}`,
        data: true,
      });
    }
    if (p.by === 'assistant' && p.why) {
      out.push({ file: model, what: `The assistant’s reason for ${key}: “${p.why}”`, data: false });
    }
  }
  if (m._energese) {
    out.push({
      file: model,
      what: 'The hand-written Energese script kept as provenance',
      data: false,
    });
  }
  return out;
}
