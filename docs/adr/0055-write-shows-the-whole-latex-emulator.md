# ADR 0055 — Write shows the whole LaTeX Emulator, and the studio keeps the paper

**Status**: accepted (M11, issues #169, #170, #171). Revises decisions 2 and 5 of ADR 0035.

## Context

ADR 0035 embedded two of latex-emulator's components, the editor and the preview. Everything the
emulator has gained since (comments, versions, tracked changes, references, the assistant, Word and
arXiv downloads) was missing from Write, and each feature would have had to be embedded one by one.
The owner asked for all of it.

The emulator can now run whole inside a host (its ADR 0101): in an iframe of the host's origin, it
shows a paper the host gives it, tells the host of every change, and stores nothing.

## Decision

1. **The Write pane is an iframe of the whole app**, from the same pinned copy, built with
   `npm run build:hosted`. A feature the emulator gains arrives with the next
   `npm run emulator:update`. The pane's own bar keeps what only the studio can do: the template,
   the diagram, figures and tables bound to runs, and the project folder that names those runs.
   The PDF comes from the app's own Download menu.
2. **One copy of the paper, in the model.** `_document` gains `workspace`, the emulator's record of
   the comments, versions and tracked changes, in its own versioned format and kept as it is; and
   `images`, the files the author added, as base64 by SHA-256. They are saved, backed up and
   exported with the model, and the model hash ignores them.
3. **Undo changes the text and leaves the record.** Undoing an edit must not lose a version saved
   since, so comments, versions, references and images are carried over, and a comment is not an
   undo step.
4. **A published model leaves the author's notes out.** A capsule and a review card hold the paper's
   text, references and images, but not its comments, versions or other documents. An exported
   model file and a backup hold everything.
5. **One assistant at a time.** The emulator's assistant knows the paper, and the studio's knows the
   model. While Write shows, the studio's panel and its button are hidden; they come back with the
   other views.

## Consequences

- **The app in the iframe has its own Content-Security-Policy**, wider than the studio's: it may
  reach the services its features use (doi.org, Crossref, Zotero, model providers and others). The
  studio's own page keeps its policy. Opening the pane sends nothing (an e2e test checks), and the
  emulator's `docs/outbound/` lists each request and the action that makes it. A new one arrives
  with a pinned copy, so the review of that PR is where it is accepted.
- **Keys are not remembered** (ADR 0031): in a host the emulator keeps them in memory, for as long as
  the page is open. So are its chats (sholtomaud/latex-emulator#290).
- It keeps a few preferences, such as pane sizes, in this origin's storage under
  `gssk-studio-write:` (NFR-SEC-003). What the person lets its assistant do with a paper is kept there
  by the paper's id, so the id is the saved model's: a permission for one model's paper is not one
  for another's.
- The Write budget (NFR-PERF-004) goes from 1,800 to 2,200 kB gzipped. It is still loaded only when
  the pane is first opened.
- The service worker answers for `assets/write/` before it answers a navigation, because the
  iframe's page is a navigation and isn't one of the studio's screens.
- Large images make the model larger, and every save writes them again. If that proves slow, they
  can move to a store of their own.

### Alternatives considered

- **Embed more components.** Each feature needs its own interface and its own host code, and Write
  would always be behind.
- **Let the emulator keep the paper**, and link to it. Two copies, on a shared origin, that disagree
  once the model is exported, backed up or opened elsewhere.
