# ADR 0031 — Apps on one GitHub Pages origin share storage; no secret is kept until the studio has its own

**Status**: accepted

## Context

The studio is served from `https://sholtomaud.github.io/gssk-studio/`. The latex-emulator is
served from `https://sholtomaud.github.io/latex-emulator/`, and any other repository with Pages
turned on lands under the same host. The browser's security boundary is the **origin** (scheme,
host and port), not the path, so every one of these apps is one origin to it. A page from any of
them can:

- open, read, change and delete any IndexedDB database on the origin, including the studio's
  `gssk-studio` database of models, observations and calibrations;
- read and write every `localStorage` and `sessionStorage` key on the origin;
- list, read and delete every Cache Storage cache;
- ask the password manager for credentials stored for the origin
  (`navigator.credentials.get`), which the emulator's vault uses for remembered API keys;
- register a service worker for its own path, and `fetch` the other apps' files as same-origin.

A bug or a compromised dependency in one app can therefore read or destroy another app's data,
and any secret that one of them remembers. Embedding the emulator in the studio (ADR proposed in
#94) does not change this, because both are already on the origin; each extra app on it widens
the exposure.

Today the studio keeps no secret: an assistant key is held in memory for the page only (ADR 0016,
`src/app/assistant-state.ts`), and `localStorage` holds only preferences (the assistant's
provider, endpoint and model, the theme, panel layout). Its service worker deletes only caches
named `gssk-studio-*`, and the emulator's deletes only its own prefix, so neither clears the
other's offline copy.

## Options considered

1. **Each app on its own origin**: a custom domain or subdomain per app (for example
   `studio.<domain>` and `latex.<domain>`, each a CNAME to GitHub Pages). This is the only real
   isolation. It costs a domain, and moving the studio moves its storage: the browser treats the
   new origin as empty, so models must be carried over by backup and restore (or a one-time
   export page on the old origin).
2. **Keep secrets session-only until then.** Cheap, and already true of the studio. It removes
   the worst case (a stolen API key) but not the reading or deleting of models.
3. **Encrypt stored data.** Without a secret kept outside the origin, the key would sit on the
   same origin as the data, so this adds no protection against a same-origin reader.
4. **Sandboxed iframes or a separate partition.** Pages cannot set the headers that would give an
   app an opaque origin for its own top-level page, so this does not apply.

## Decision

1. **The studio keeps no secret on the shared origin.** API keys (assistant, data sources) stay in
   memory for the page, as ADR 0016 already requires. No "remember this key" option is added, in
   IndexedDB, `localStorage`, Cache Storage or the password manager, while the studio is served
   from `sholtomaud.github.io`. Data-source keys (#51) follow the same rule.
2. **Names are prefixed and cleanup stays in its lane.** Every database, storage key and cache the
   studio creates starts with `gssk-studio`, and it never deletes, clears or iterates over storage
   it did not name (no `localStorage.clear()`, no deleting caches or databases outside its prefix).
   This guards against accidents between apps; it is not a security boundary. Every key and cache
   in use today already follows it.
3. **The risk is stated in SPEC §14** (NFR-SEC-001 to 003). The Backup card already tells a person
   to keep a copy of their models outside the browser; that copy is also the one no other app on
   the origin can reach.
4. **Moving to an own origin is the fix, and is planned, not done.** When a custom domain is set
   up, the studio moves first, with a migration path for models (backup and restore), and only
   then may a remembered secret be considered, in its own ADR.

## Consequences

- A person types their assistant key once per session. That is the price of not exposing it to
  every app on `sholtomaud.github.io`.
- The emulator's AGENTS.md §9 allows a remembered key in its vault (password manager, else
  encrypted in IndexedDB). On the shared origin that secret is readable by the studio's pages and
  any other app there; the emulator should record the same risk, which is raised with it rather
  than changed from here.
- Models in IndexedDB remain readable by any app on the origin. The backup folder is the copy
  that is not.
- No code changes in this decision: it records what the studio already does and forbids the
  shortcuts that would make the exposure worse.
