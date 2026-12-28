/**
 * Taking photos in (FR-VAL-010, ADR 0054): decode a picked, photographed or
 * dropped image in the browser, shrink it so its long edge is at most
 * MAX_EDGE, and store it as JPEG. Nothing is uploaded.
 */
import {
  JPEG_QUALITY,
  acceptImage,
  fitWithin,
  guessRole,
  type Photo,
  type PhotoRole,
} from '../validate/photos.ts';
import { straightSize, warp, type Quad } from '../validate/straighten.ts';

export async function sha256Hex(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Shrink an image file to a JPEG within MAX_EDGE, honouring the camera's orientation. */
export async function shrinkImage(
  file: Blob
): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d');
    if (!g) throw new Error('This browser cannot draw images.');
    // A transparent PNG becomes white, as on paper, not black.
    g.fillStyle = '#fff';
    g.fillRect(0, 0, width, height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(bitmap, 0, 0, width, height);
    return { blob: await jpeg(canvas), width, height };
  } finally {
    bitmap.close();
  }
}

async function jpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
  );
  if (!blob) throw new Error('Could not store the image.');
  return blob;
}

/** Redraw the part of a stored photo between four corners as a rectangle (FR-VAL-012). */
export async function straightenImage(
  photo: Blob,
  corners: Quad
): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(photo);
  try {
    const { width, height } = straightSize(corners);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    if (!g) throw new Error('This browser cannot draw images.');
    g.drawImage(bitmap, 0, 0);
    const pixels = warp(g.getImageData(0, 0, bitmap.width, bitmap.height), corners, width, height);
    canvas.width = width;
    canvas.height = height;
    g.putImageData(new ImageData(pixels, width, height), 0, 0);
    return { blob: await jpeg(canvas), width, height };
  } finally {
    bitmap.close();
  }
}

/**
 * Read picked or dropped files into photos and their images. Files that are
 * not images, or will not decode, are named in `skipped`, never dropped silently.
 */
export async function takeIn(
  files: readonly File[],
  role?: PhotoRole
): Promise<{ photos: { photo: Photo; blob: Blob }[]; skipped: string[] }> {
  const photos: { photo: Photo; blob: Blob }[] = [];
  const skipped: string[] = [];
  for (const file of files) {
    const ok = acceptImage(file);
    if (!ok.ok) {
      skipped.push(ok.why);
      continue;
    }
    try {
      const { blob, width, height } = await shrinkImage(file);
      photos.push({
        blob,
        photo: {
          id: crypto.randomUUID(),
          name: file.name,
          role: role ?? guessRole(file.name),
          type: blob.type || 'image/jpeg',
          width,
          height,
          bytes: blob.size,
          sha256: await sha256Hex(await blob.arrayBuffer()),
          addedAt: new Date().toISOString(),
        },
      });
    } catch {
      skipped.push(`${file.name} could not be read as an image.`);
    }
  }
  return { photos, skipped };
}

/** An image as base64, without the data: prefix, for a provider request. */
export async function blobBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Files from a drop, folders included (one level of entries at a time, recursively). */
export async function droppedFiles(dt: DataTransfer): Promise<File[]> {
  const entries = [...dt.items]
    .map((i) => (i.kind === 'file' ? i.webkitGetAsEntry?.() : null))
    .filter((e): e is FileSystemEntry => !!e);
  if (!entries.length) return [...dt.files];
  const out: File[] = [];
  const walk = async (e: FileSystemEntry): Promise<void> => {
    if (e.isFile) {
      out.push(
        await new Promise<File>((resolve, reject) =>
          (e as FileSystemFileEntry).file(resolve, reject)
        )
      );
    } else if (e.isDirectory) {
      const reader = (e as FileSystemDirectoryEntry).createReader();
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
          reader.readEntries(resolve, reject)
        );
        if (!batch.length) break;
        for (const c of batch) await walk(c);
      }
    }
  };
  for (const e of entries) await walk(e);
  return out.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}
