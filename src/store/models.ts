/** The model library (FR-LIB-001): every model lives in this browser until exported. */
import { normaliseModel, parseModel } from '../model/io.ts';
import type { StudioModel } from '../model/types.ts';
import { request, store } from './db.ts';

export interface SavedModel {
  id: string;
  model: StudioModel;
  createdAt: string;
  updatedAt: string;
}

export interface ModelSummary {
  id: string;
  name: string;
  description: string;
  nodes: number;
  edges: number;
  updatedAt: string;
}

export type ModelChange = { kind: 'saved' | 'deleted'; id: string };
const listeners = new Set<(change: ModelChange) => void>();

/** Hear of every change to the library (the background backup does, issue #68). */
export function onModelsChange(fn: (change: ModelChange) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function changed(change: ModelChange): void {
  for (const fn of listeners) fn(change);
}

function summary(s: SavedModel): ModelSummary {
  return {
    id: s.id,
    name: s.model.metadata.name,
    description: s.model.metadata.description ?? '',
    nodes: s.model.nodes.length,
    edges: s.model.edges.length,
    updatedAt: s.updatedAt,
  };
}

export async function listModels(): Promise<ModelSummary[]> {
  const all = await request(
    (await store('models', 'readonly')).getAll() as IDBRequest<SavedModel[]>
  );
  return all.map(summary).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export async function getModel(id: string): Promise<SavedModel | null> {
  const s = await request(
    (await store('models', 'readonly')).get(id) as IDBRequest<SavedModel | undefined>
  );
  // Normalise on read, so a record written by an older version still opens.
  return s ? { ...s, model: normaliseModel(s.model).model } : null;
}

export async function createModel(model: StudioModel): Promise<string> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  await request(
    (await store('models', 'readwrite')).add({ id, model, createdAt: now, updatedAt: now })
  );
  changed({ kind: 'saved', id });
  return id;
}

export async function saveModel(id: string, model: StudioModel): Promise<void> {
  const s = await store('models', 'readwrite');
  const prev = (await request(s.get(id) as IDBRequest<SavedModel | undefined>)) ?? null;
  const now = new Date().toISOString();
  await request(s.put({ id, model, createdAt: prev?.createdAt ?? now, updatedAt: now }));
  changed({ kind: 'saved', id });
}

export async function deleteModel(id: string): Promise<void> {
  await request((await store('models', 'readwrite')).delete(id));
  changed({ kind: 'deleted', id });
}

/** Every saved model as stored, for the backup and the zip of all models. */
export async function allSavedModels(): Promise<SavedModel[]> {
  return request((await store('models', 'readonly')).getAll() as IDBRequest<SavedModel[]>);
}

export interface RestoreResult {
  restored: number;
  /** Already in this browser, so left as they are. */
  skipped: number;
  /** Files that could not be read as models, with why. */
  failed: { id: string; reason: string }[];
}

/**
 * Put backed-up models back under their own ids (issue #68). A model this
 * browser already has is never overwritten.
 */
export async function restoreModels(
  files: readonly { id: string; text: string; lastModified: number }[]
): Promise<RestoreResult> {
  const result: RestoreResult = { restored: 0, skipped: 0, failed: [] };
  for (const f of files) {
    let model: StudioModel;
    try {
      model = parseModel(f.text).model;
    } catch (err) {
      result.failed.push({ id: f.id, reason: err instanceof Error ? err.message : String(err) });
      continue;
    }
    const s = await store('models', 'readwrite');
    if (await request(s.getKey(f.id))) {
      result.skipped++;
      continue;
    }
    const at = new Date(f.lastModified || Date.now()).toISOString();
    await request(s.add({ id: f.id, model, createdAt: at, updatedAt: at }));
    result.restored++;
  }
  return result;
}
