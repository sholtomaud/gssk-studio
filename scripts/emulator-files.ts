/** The vendored emulator's files and their SHA-256, for the pin and its check (ADR 0035). */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const PIN_FILE = 'EMULATOR_PIN.json';

export function hashTree(dir: string): Record<string, string> {
  const walk = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]
    );
  return Object.fromEntries(
    walk(dir)
      .map((f) => relative(dir, f).split(sep).join('/'))
      .filter((f) => f !== PIN_FILE)
      .sort()
      .map((f) => [
        f,
        createHash('sha256')
          .update(readFileSync(join(dir, f)))
          .digest('hex'),
      ])
  );
}
