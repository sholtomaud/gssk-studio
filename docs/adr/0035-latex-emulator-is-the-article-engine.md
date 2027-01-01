# ADR 0035 — latex-emulator is the article engine, embedded as web components

**Status**: accepted (M11). Deviates from ADR 0001 (no third-party runtime code), as ADR 0013 did.
Decisions 2 and 5 are revised by ADR 0055: Write shows the whole app. Replaces the wasm TeX plan in `docs/architecture.md` §7.

## Context

M11 asks for articles written in the studio, with figures and tables bound to runs, that a
journal will take. Journals want LaTeX and their own classes (`elsarticle` for Elsevier).

`docs/architecture.md` §7 planned an `ArticleEngine` that compiled a file tree to PDF with a real
TeX engine built for WebAssembly (SwiftLaTeX or BusyTeX), with a curated package bundle. That was
written before [latex-emulator](https://github.com/sholtomaud/latex-emulator) existed. The
emulator, by the same author:

- parses a documented LaTeX subset into an AST with source ranges, and renders it to semantic
  HTML, MathML and paged-media CSS;
- has a Monaco editor with live syntax, lint and spelling diagnostics, and a preview in an
  isolated iframe that prints to PDF through the browser (`print()`), so the PDF text stays real
  text;
- already lays out `elsarticle` preprints, natbib and BibTeX, `figure`/`table` floats, `tabular`
  with `booktabs`, and `amsmath` displays, each checked line by line against real pdflatex
  fixtures;
- has no backend, works offline, and like the studio uses Boba-style custom elements, erasable
  TypeScript, and Monaco 0.57.0.

What the emulator does not do is compile arbitrary TeX: a document outside its subset gets a
warning, and its text is still shown.

## Decision

1. **latex-emulator is the studio's article engine** (decided by the owner, 2026-12-14). The
   studio does not ship a TeX engine.
2. **It is consumed as reusable web components** published from the emulator's own repository:
   a document element (preview and print) and an editor element (Monaco with diagnostics),
   behind a host interface: the host supplies a document's files (`.tex`, `.bib`, figures) and
   receives saves. The emulator's own app becomes one host of those components and the studio
   another. Neither app reaches into the other's stores.
3. **Pinned like the kernel** (NFR-KER-001). The studio vendors a built release of the
   components, pinned by commit and SHA-256 in a pin file, verified in CI, and never edited by
   hand. It is upgraded with `npm run emulator:update -- <commit>` in its own PR, like
   `gssk:update`.
4. **Loaded on demand** like the code view (ADR 0013): the Write pane and the emulator build into
   their own chunk, fetched the first time someone opens the pane and cached by the service
   worker then. They are not precached and not part of the first-load budget (NFR-PERF-001). Their
   own budget is NFR-PERF-004. The emulator's build bundles its own
   copy of its curated Monaco 0.57.0; sharing the code view's copy is a later optimisation
   (emulator ADR 0032).
5. **The preview keeps the emulator's isolated iframe and its print path**, so the studio's CSS
   never reaches a document, and Download PDF prints the same pages the preview shows.
6. **pdflatex stays the submission check.** A document is saved as a project folder that
   compiles in pdflatex with the named CTAN packages. CI compiles exported project folders with
   real TeX Live, as the emulator's own `check:projects` does. The documents stay standard
   LaTeX: no `\gsskfigure` or other new commands. A figure bound to a run is a plain
   `\includegraphics` in a `figure` float, and its binding lives in the studio, not the `.tex`
   (#97).
7. **The wasm TeX option is retired** for M11. The `ArticleEngine` interface is dropped with it.

### Alternatives considered

- **A real TeX engine in wasm (SwiftLaTeX, BusyTeX).** Compiles anything, but is tens of
  megabytes with a package bundle, slow to recompile on each keystroke, gives no live
  diagnostics or editor intelligence, and some candidates are GPL or AGPL. Live preview would
  still need something like the emulator. pdflatex in CI gives the same guarantee at
  submission time without shipping TeX to every browser.
- **A capsule hand-off between two apps.** The studio exports a capsule (model, runs, figures,
  tables) and the person opens it in the emulator's app. No embedding work, but writing leaves
  the studio, figures go stale silently when the model changes, and two apps keep two copies of
  the same document and library.
- **A monorepo.** Moving both apps into one repository would share code directly, but couples
  two release cycles, two CI suites and two deployments, and the emulator is a product on its
  own. A pinned component keeps the boundary and the review cost small, as the kernel pin does.
- **Typst for drafts.** Smaller and fast, but a second language for authors, and submission
  would still need LaTeX.

## Consequences

- The runtime-dependency exception grows from Monaco and tsrs to Monaco, tsrs and
  latex-emulator's components (AGENTS.md, SPEC §15).
- The emulator has work of its own before the studio can embed it: lift its components off the
  app's stores behind the host interface, and prove them in a bare page with no app CSS (#96).
- What a document can contain is the emulator's supported subset. A paper that needs more than
  it supports is still standard LaTeX and still compiles in pdflatex in CI, but the in-studio
  preview shows a warning for the unsupported parts. New layout (two-column `5p`, SVG figures)
  is emulator work, tracked in its repository.
- The CSP stays as it is: the emulator runs from the studio's own origin and makes no network
  calls of its own beyond what its host allows. Any relaxation it needs is recorded in the
  pane's PR.

## Implementation notes (#96)

- The pinned build lives in `vendor/latex-emulator/` with `EMULATOR_PIN.json` (commit and each
  file's SHA-256). `npm run emulator:update -- <commit>` builds it from the emulator repository
  (`build:embed`; `build:hosted` since ADR 0055) and re-pins; `npm run emulator:verify` and `tests/unit/emulator-pin.test.ts`
  check it, so CI checks it with the unit tests.
- The build is never re-bundled: the `emulator` plugin in `vite.config.ts` serves it byte for byte
  at `assets/write/latex-emulator/` (from `vendor/` in dev, as build assets in a build), and the
  pane imports it from there at run time. The pane's own chunk goes to `assets/write/` too. The
  service worker caches `assets/write/` on first use, like `assets/code/`.
- The pane's chunk carries the pin's commit, so its hashed name, and with it the service worker's
  version, changes when the pin does. Without that, an upgrade that changed only `vendor/` left
  the version, and so the cached emulator, as it was for anyone who had opened the pane.
- The paper is stored with the model as editor-only `_document` (`src/model/document.ts`), not
  in a separate store: that gives it undo, autosave, backup and export with the model for free,
  and the model hash ignores it. A project-folder export compiled by pdflatex in CI is still to
  do.
- The CSP is unchanged. The emulator's library build had inlined Monaco's codicon font as a
  `data:` URL, which `default-src 'self'` blocks; the emulator now writes it to a file
  (sholtomaud/latex-emulator#114).
- Two Monacos can be loaded in one session (the code view's and the emulator's). Both set
  `MonacoEnvironment` to Monaco's generic editor worker, so either serves both.

## Implementation notes (#97)

- A figure or table is bound to a run by a comment in the `.tex` (`% gssk run <run-id>`, the
  capsule's run id), so the text stays standard LaTeX and the binding survives copy and paste.
  The paper keeps each cited run's manifest and each figure's SVG beside the text in
  `_document` (`runs`, `figures`), and drops them when the text stops citing the run.
- The preview first got each figure as a PNG drawn from its SVG. Since the emulator draws SVG
  (sholtomaud/latex-emulator#122) it gets the SVG itself; pdflatex still needs a PNG beside it.
- The paper cites a run by its mark or by its figure's path, since a suggestion chosen in the
  editor writes only the path.
- The model's diagram (`figures/diagram`) is not stored with the paper: it is drawn from the
  canvas each time, so it cannot be stale.
- A paper's project folder (`src/model/paper-folder.ts`) is the submission artefact. The
  browser zips it with each figure's PNG; CI writes the same folders from real runs, draws the
  PNGs with `rsvg-convert`, and compiles them in pdflatex (decision 6).

## Implementation notes (keeping up)

- Upgrades stay deliberate, tested pull requests (decision 3), but nobody has to remember to start
  one. `.github/workflows/emulator-update.yml` builds latex-emulator's `main` every six hours, or
  when run by hand, and `scripts/emulator-pr.ts` keeps one pull request open with the result. It
  opens or changes nothing when the built files are the same, and it never merges.
- A later build is a new commit on the open pull request, never a force-push. If `main` has moved
  to another build since, the two would conflict, so a new pull request replaces it. Closing an
  update skips that build.
- The emulator's install and build run in a job with read-only access; a second job, which runs
  none of its code, pushes the branch.
- GitHub holds the runs of a pull request opened by a workflow until someone approves them, so the
  workflow also starts CI on the branch itself. Opening pull requests needs the repository setting
  "Allow GitHub Actions to create and approve pull requests".
