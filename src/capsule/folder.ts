/**
 * A capsule as a folder on disk (issue #95), through the File System Access
 * API where the browser has it. The handles are interfaces, so this is
 * unit-tested with an in-memory folder.
 */
import type { CapsuleFiles } from './capsule.ts';
import { isSafePath } from './capsule.ts';

export interface CapsuleWritable {
  write(data: Uint8Array): Promise<void>;
  close(): Promise<void>;
}

export interface CapsuleFileHandle {
  readonly kind: 'file';
  readonly name: string;
  getFile(): Promise<{ arrayBuffer(): Promise<ArrayBuffer> }>;
  createWritable(): Promise<CapsuleWritable>;
}

export interface CapsuleDir {
  readonly kind: 'directory';
  readonly name: string;
  getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<CapsuleDir>;
  getFileHandle(name: string, options?: { create?: boolean }): Promise<CapsuleFileHandle>;
  entries(): AsyncIterable<[string, CapsuleDir | CapsuleFileHandle]>;
}

/** Write each file at its path, making folders as needed. Other files are left alone. */
export async function writeCapsuleFolder(root: CapsuleDir, files: CapsuleFiles): Promise<void> {
  for (const [path, bytes] of files) {
    if (!isSafePath(path)) throw new Error(`“${path}” would escape the capsule folder.`);
    const parts = path.split('/');
    let dir = root;
    for (const p of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(p, { create: true });
    const w = await (await dir.getFileHandle(parts.at(-1)!, { create: true })).createWritable();
    await w.write(bytes);
    await w.close();
  }
}

/** Every file under a folder, by its path from the folder. */
export async function readCapsuleFolder(root: CapsuleDir, prefix = ''): Promise<CapsuleFiles> {
  const out: CapsuleFiles = new Map();
  for await (const [name, h] of root.entries()) {
    if (h.kind === 'directory') {
      for (const [p, b] of await readCapsuleFolder(h, `${prefix}${name}/`)) out.set(p, b);
    } else {
      out.set(`${prefix}${name}`, new Uint8Array(await (await h.getFile()).arrayBuffer()));
    }
  }
  return out;
}
