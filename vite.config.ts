import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vitest/config';
import { ALLOWED_ORIGINS } from './src/assistant/egress.ts';
import { DEVICE_ORIGINS } from './src/devices/websocket.ts';

/**
 * The code view (ADR 0013) — Monaco, tsrs and their workers — loads on demand.
 * Its files go under assets/code/, so the first-load budget and the precache
 * leave them out; the service worker caches them when first used.
 */
const CODE_DIR = 'assets/code';
const CODE =
  /monaco-editor|@tsrs|\/src\/code\/|code-view|code-client|\/src\/app\/monaco\.ts|(compiler|script)\.worker/;
const inCode = (ids: readonly string[]) => ids.some((id) => CODE.test(id));
/**
 * The Write pane (ADR 0035, 0055) loads on demand too: latex-emulator's prebuilt
 * app, pinned in vendor/latex-emulator (scripts/emulator-verify.ts),
 * are served as they are from assets/write/latex-emulator/, and the pane's
 * own chunk sits beside them. Neither the first-load budget nor the
 * precache counts them.
 */
const WRITE_DIR = 'assets/write';
const EMULATOR_DIR = 'vendor/latex-emulator';
const EMULATOR_URL = `${WRITE_DIR}/latex-emulator`;
const WRITE = /write-pane/;
const jsName = (ids: readonly string[]) =>
  inCode(ids)
    ? `${CODE_DIR}/[name]-[hash].js`
    : ids.some((id) => WRITE.test(id))
      ? `${WRITE_DIR}/[name]-[hash].js`
      : 'assets/[name]-[hash].js';
const output = {
  entryFileNames: (c: { facadeModuleId: string | null; name: string }) =>
    jsName([c.facadeModuleId ?? c.name]),
  chunkFileNames: (c: { moduleIds: string[] }) => jsName(c.moduleIds),
  assetFileNames: (a: { names: string[]; originalFileNames: string[] }) =>
    inCode(a.originalFileNames) || a.names.some((n) => /^(code-view|tsrs|codicon)\b/.test(n))
      ? `${CODE_DIR}/[name]-[hash][extname]`
      : 'assets/[name]-[hash][extname]',
};

/**
 * NFR-PRIV-003: the built page talks only to its own origin, and to the
 * assistant's providers (ADR 0016), which it calls only once the person has
 * turned the assistant on and agreed to each call. A meta CSP cannot be
 * widened at runtime, so a new origin is added to ALLOWED_ORIGINS, in review.
 * Dev builds skip the policy because Vite's dev client needs a websocket.
 */
const CSP = [
  "default-src 'self'",
  // blob: lets the script worker start from a Blob URL, so that it inherits
  // this policy, and import the script's own modules (ADR 0013).
  "script-src 'self' 'wasm-unsafe-eval' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  // Devices on the local network: ws:// to .local names only (ADR 0033).
  `connect-src 'self' ${[...ALLOWED_ORIGINS, ...DEVICE_ORIGINS].join(' ')}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function csp(): Plugin {
  return {
    name: 'gssk-studio:csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`
      );
    },
  };
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

/**
 * Serve the pinned emulator at EMULATOR_URL: from vendor/ in dev, and as
 * build assets, byte for byte, in a build. It is never re-bundled.
 */
function emulator(): Plugin {
  let base = '/';
  return {
    name: 'gssk-studio:emulator',
    configResolved(config) {
      base = config.base;
    },
    configureServer(server) {
      const prefix = `${base}${EMULATOR_URL}/`;
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0]!;
        if (!path.startsWith(prefix)) return next();
        const file = normalize(join(EMULATOR_DIR, decodeURIComponent(path.slice(prefix.length))));
        if (!file.startsWith(EMULATOR_DIR + sep) || !existsSync(file) || !statSync(file).isFile())
          return next();
        res.setHeader('Content-Type', MIME[extname(file)] ?? 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      if (!existsSync(EMULATOR_DIR)) return;
      for (const f of listFiles(EMULATOR_DIR)) {
        this.emitFile({
          type: 'asset',
          fileName: `${EMULATOR_URL}/${relative(EMULATOR_DIR, f).split(sep).join('/')}`,
          source: readFileSync(f),
        });
      }
    },
  };
}

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listFiles(join(dir, e.name)) : [join(dir, e.name)]
  );
}

/**
 * NFR-STO-005: after the build, write a service worker that precaches every
 * emitted file outside the on-demand code and Write panes (including gssk.wasm), and a 404.html so static hosts serve
 * the app shell for deep links.
 */
function offline(): Plugin {
  let outDir = 'dist';
  return {
    name: 'gssk-studio:offline',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      writeFileSync(join(outDir, '404.html'), readFileSync(join(outDir, 'index.html')));
      const files = listFiles(outDir)
        .map((f) => relative(outDir, f).split(sep).join('/'))
        .filter(
          (f) =>
            f !== 'sw.js' &&
            !f.endsWith('.map') &&
            !f.startsWith(`${CODE_DIR}/`) &&
            !f.startsWith(`${WRITE_DIR}/`)
        )
        .sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)));
      const version = hash.digest('hex').slice(0, 16);
      const template = readFileSync('src/sw/sw.js', 'utf8');
      if (!template.includes('const PRECACHE = __PRECACHE__;')) {
        throw new Error('src/sw/sw.js: precache placeholder missing');
      }
      writeFileSync(
        join(outDir, 'sw.js'),
        template
          .replace('const PRECACHE = __PRECACHE__;', `const PRECACHE = ${JSON.stringify(files)};`)
          .replace('const VERSION = __VERSION__;', `const VERSION = ${JSON.stringify(version)};`)
      );
    },
  };
}

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [csp(), emulator(), offline()],
  worker: { format: 'es', rolldownOptions: { output } },
  build: {
    target: 'es2022',
    sourcemap: true,
    assetsInlineLimit: 0,
    rolldownOptions: { output },
    // Monaco's core is one large chunk, loaded only with the code view.
    chunkSizeWarningLimit: 3500,
  },
  // @tsrs/wasm finds tsrs.wasm relative to its own module URL.
  optimizeDeps: { exclude: ['@tsrs/wasm'] },
  server: { fs: { allow: ['.'] } },
  test: {
    include: ['tests/{unit,kernel}/**/*.test.ts'],
    environment: 'node',
    restoreMocks: true,
  },
});
