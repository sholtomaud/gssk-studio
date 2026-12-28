# ADR 0054 — Validate against published figures from photos

**Status**: accepted (phases 1 and 2, and phase 3's manual part). Amends ADR 0016 (what the assistant may send).

## Context

The owner wants to check the studio against the models in Odum's books and articles, and those
models against the kernel: photograph a figure (its energy diagram, its program listing or table
of coefficients, its plot of simulated results) with a phone, or upload scans in bulk from a
laptop, have the assistant build the GSSK model from the photos, run it, and compare our curves
with the published ones. Until now nothing in the studio read an image, and the assistant sent
text only. The plan was agreed in the project thread on 2026-12-22, phases 1 and 2 first.

## Decision

- **Cases on a Validate page.** A case is one published model: its citation and its photos,
  each tagged by what it shows. Photos and case records live in IndexedDB (stores `cases` and
  `photos`, database version 4). The page is offline like the rest of the app.
- **Camera and bulk upload with plain file inputs.** `capture="environment"` for the camera,
  `multiple` and `webkitdirectory` for many files, and drag and drop of files and folders. Not
  `getUserMedia`: it needs a permission prompt and a viewfinder of our own, and adds nothing a
  file input does not give on a phone. No dependency.
- **Shrink in the browser.** `createImageBitmap` (upright by EXIF) and a canvas, to 1,600 px on
  the long edge as JPEG at 0.85: legible for a printed listing, about what vision models read
  at full detail, and a few hundred KB per photo, so a request with several stays small.
- **Images in the person's message.** A user turn may carry images, sent once per message in
  each provider's own form (Anthropic image blocks, OpenAI-compatible `image_url` data URLs). This
  widens ADR 0016's "Sent": images go only when the person asks to build from a case's photos,
  only to the provider they chose, and only after consent. Replayed history keeps them, so later
  rounds of the same conversation send them again, each round consented as before.
- **Consent shows pictures, not base64.** The dialog shows each image with its type, size and
  SHA-256 (of the bytes sent), and the body with a placeholder in place of each image's data. A
  person can check a picture; nobody can check 300 KB of base64. The gate still sends exactly
  the body it was given, and logs its SHA-256 as before.
- **Transcription, not results** (NFR-HON-002). The build message asks for every symbol and
  flow the diagram shows, numbers from the listing with where each was read, assumptions said
  as such, the plot used only for the run's span, and no results. What it builds is a card the
  person applies, with every number it set marked as its assumption (§5.7).
- **Straighten by four corners, in house** (phase 3, 2026-12-26). The person marks the corners
  and the projective map is computed and resampled in the browser: about a hundred lines, no
  dependency. Corners are not detected automatically. The photo as taken is kept in the `photos`
  store beside the straightened one, so it can be redone or undone without loss; that costs a
  second image per straightened photo. Lens distortion and curled pages are not corrected.
- **Digitise by hand first.** Points are stored in the case as image coordinates, not values, so
  the axes can be corrected afterwards. They become ordinary observations of the model, with a
  source saying they were digitised by hand and from where (NFR-HON-001); a series is replaced on
  adding again only if it is one of ours. No uncertainty is recorded: how well a hand places a
  mark is not known, and a made-up sigma would weight a fit. The scales are linear or log.
- **Copyright and real data stay out of the repository** (NFR-PRIV-002). Photos of published
  pages, and anything digitised from them, stay in the person's browser. Tests draw synthetic
  figures.

## Consequences

- A model can be sketched from a book in minutes; how faithfully depends on the vision model.
  A local model keeps photos on the machine but reads plots and listings less well today.
- The next phases build on cases: the assistant proposing digitised points the person corrects,
  marked until confirmed, and **Validate all**, a batch run reporting each case's fit (FR-FIT-001) with its
  run id. A self-validation benchmark (rebuild the built-in examples from their own exported
  diagrams and plots) can measure transcription without any copyrighted figure.
- Photos are not yet in backups (issue #68's folder backup holds models).
