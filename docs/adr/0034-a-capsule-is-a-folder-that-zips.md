# ADR 0034 — A model capsule is a folder that zips, indexed by a hashed capsule.json

**Status**: accepted (issue #95). Answers `docs/architecture.md` §11 question 1.

## Context

Articles, worksheets, reports and experiments all need the same thing: a model, the data it was
compared with, the runs that produced the numbers, and the figures and tables made from them,
kept together so that a reader can check and re-run them (the repeatability index's R2 and R3,
architecture §6). Until now the studio exported each piece on its own, and the run results not
at all (only as a CSV of the samples).

The open question was whether a capsule is a file format (a zip of a fixed layout) or a
directory convention in a repository. A directory is easy to review in git; a zip is easy to
deposit with Zenodo and to embed. SM decided: **a directory that zips**.

## Decision

1. **One layout**, the same in a folder and in a zip (inside one top folder named by the
   model's slug):

   ```
   capsule.json              index: id, title, licence, kernel, runs, every file's SHA-256
   model.gssk.json           the model (FR-IO-001)
   model.energese.ts         its code, provenance only (FR-SDK-007)
   data/<series>.csv         each observed series
   runs/<run-id>.json        a run's manifest (FR-SIM-003), diagnostics and sampled results
   figures/<run-id>-levels.svg   a run's levels, drawn by the capsule writer
   figures/diagram.svg       the diagram (FR-IO-004)
   tables/<run-id>-fit.csv   fit statistics against the observations (FR-FIT-001)
   calibrations/<id>.json    reserved for calibration records (ADR 0026)
   ```

2. **`capsule.json` is the index** and the only file not hashed by itself. It lists every other
   file with its role, SHA-256, size and media type, sorted by path, plus the capsule's id (a
   UUID kept across re-exports), title, SPDX licence, creation time, authors (people and
   agents), the generator, the kernel version and SHA-256, the model's kernel hash, and one
   entry per run (id, file, model hash, method, times, dt, seed, its figures and tables). Its
   JSON Schema is published at `public/schemas/capsule-v1.schema.json`, served from the Pages
   site at the `$schema` URL every capsule names, and checked by the unit tests. latex-emulator
   vendors a copy for its own tests.

3. **A run id is its content**: `run-` and twelve hex digits of the SHA-256 of the run's
   canonical manifest. The same run exported twice has the same id; a different run cannot
   reuse one.

4. **Results are kept exactly.** A run file is JSON. JavaScript writes a double as the shortest
   text that reads back as the same double, so the samples survive a round trip bit for bit;
   NaN and ±Infinity are written as strings.

5. **Reading refuses anything that does not match**, and names it: a listed file that is
   missing, a file whose SHA-256 differs, a path that would leave the folder (`..`, absolute),
   a model whose kernel hash is not the one recorded, a run of another model, a capsule
   version the app does not read. Nothing is half-imported.

6. **Only runs of the model as it is** go in. The studio includes the current run if the model
   has not changed since (layout aside) and the runs an opened capsule recorded, filtered by
   model hash; the writer refuses any other.

7. **Export**: Export → Capsule (.zip) everywhere; Capsule (folder)… where the browser has the
   File System Access API, written into `<folder>/<slug>/`. **Import**: the library's Import
   takes a capsule zip (recognised by its first bytes), and Open capsule folder appears where
   folders are supported. An opened capsule shows its latest recorded run as the result,
   without running again, and a re-export keeps its id, licence, authors and runs.

8. **Licence**: a new capsule is `CC-BY-4.0` until the person changes it. Choosing it in the
   app comes with archiving (issue #69), where it matters most.

## Consequences

- A capsule is reviewable in git as a folder and depositable as one zip, with one format.
- The zip reader is in-house (stored and deflated entries, the platform's
  `DecompressionStream`), per ADR 0001.
- Data files are a readable copy of the observations the model also carries; the model file is
  what the studio reads back.
- Figures other than the diagram and a run's levels, a calibration record, and the model card
  (issue #65) have their roles in the schema already; they arrive with their features.
