/**
 * Photo cases in IndexedDB (FR-VAL-010, ADR 0054): each case's record, and
 * each photo's image as a Blob under the photo's id. Photos of published
 * pages stay in this browser: they are never in the repository, and leave
 * only in a request to the assistant the person agreed to.
 */
import { normaliseCase, originalId, type PhotoCase } from '../validate/photos.ts';
import { openDb, request, store } from './db.ts';

export async function listCases(): Promise<PhotoCase[]> {
  const all = (await request((await store('cases', 'readonly')).getAll())) as unknown[];
  return all
    .flatMap((c) => {
      try {
        return [normaliseCase(c)];
      } catch {
        return [];
      }
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getCase(id: string): Promise<PhotoCase | null> {
  const raw = (await request((await store('cases', 'readonly')).get(id))) as unknown;
  if (!raw) return null;
  try {
    return normaliseCase(raw);
  } catch {
    return null;
  }
}

export async function saveCase(c: PhotoCase): Promise<void> {
  await request((await store('cases', 'readwrite')).put(normaliseCase(c)));
}

/** Keep a case and new photos' images, and drop images no longer needed, in one transaction. */
export async function saveCaseWithPhotos(
  c: PhotoCase,
  images: readonly { id: string; blob: Blob }[],
  drop: readonly string[] = []
): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(['cases', 'photos'], 'readwrite');
  tx.objectStore('cases').put(normaliseCase(c));
  for (const i of images) tx.objectStore('photos').put(i.blob, i.id);
  for (const id of drop) tx.objectStore('photos').delete(id);
  await done(tx, 'Could not keep the photos');
}

export async function photoBlob(id: string): Promise<Blob | null> {
  const b = (await request((await store('photos', 'readonly')).get(id))) as unknown;
  return b instanceof Blob ? b : null;
}

/** Remove one photo from its case. */
export async function removePhoto(c: PhotoCase, photoId: string): Promise<PhotoCase> {
  const next = { ...c, photos: c.photos.filter((p) => p.id !== photoId) };
  const db = await openDb();
  const tx = db.transaction(['cases', 'photos'], 'readwrite');
  tx.objectStore('cases').put(normaliseCase(next));
  tx.objectStore('photos').delete(photoId);
  tx.objectStore('photos').delete(originalId(photoId));
  await done(tx, 'Could not remove the photo');
  return next;
}

/** Delete a case and its photos; a model built from it stays. */
export async function deleteCase(c: PhotoCase): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(['cases', 'photos'], 'readwrite');
  tx.objectStore('cases').delete(c.id);
  for (const p of c.photos) {
    tx.objectStore('photos').delete(p.id);
    tx.objectStore('photos').delete(originalId(p.id));
  }
  await done(tx, 'Could not delete the case');
}

function done(tx: IDBTransaction, what: string): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(what));
    tx.onabort = () => reject(tx.error ?? new Error(what));
  });
}
