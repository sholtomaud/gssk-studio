import{t as e}from"./base-component-C_QmhJ9v.js";import{t}from"./workspace-store-BL8TxUtF.js";import{t as n}from"./ui-store-CE4NHXFG.js";import{d as r}from"./workspace-service-hWdE8W23.js";import{l as i,t as a}from"./versions-BojlVCmy.js";import{t as o}from"./document-store-B7Ain4wm.js";import{g as s,p as c,s as l}from"./svg-to-png-CwQSIfI3.js";import{f as u}from"./names-CoosIzBO.js";import{t as d}from"./debounce-Cz3zduh_.js";import{t as f}from"./hosted-store-Dt7Zzq6X.js";import{t as p}from"./bib-store-COZoIg74.js";import"./bib-duplicates-C9XlhCPw.js";import"./bib-editor-CKiBEFnF.js";import"./image-panel-CIed4nlL.js";import"./template-dialog-q4eTEqPm.js";import"./storage-panel-CAVTyK7Q.js";import"./assistant-setup-tYXiGJZB.js";import"./comments-panel-QCVBzcOx.js";import"./cv-dialog-aTfLEKmn.js";import"./outreach-dialog-BwIqew6E.js";import"./alerts-panel-DUWGwjNS.js";import"./direction-panel-DMTyaBbB.js";import"./submissions-panel-7yKTPQOu.js";import"./ai-use-panel-C2y4dIme.js";import"./provenance-dialog-CoG-vvGA.js";import"./cited-links-BVEHQoDs.js";import"./literature-search-C0VyiPdS.js";import"./zotero-plugin-panel-DRqCBGhg.js";import"./plan-panel-B_WG3pFT.js";import"./zettels-panel-BwMFXkIj.js";import"./extensions-panel-C23Pyw6S.js";import"./extension-views-B_tAehK_.js";function m(e,t,n){let r=new Set(s(t).map(e=>e.toLowerCase())),i=[...new Set(c(t))].map(e=>{let t=n[e];if(t===void 0)return{file:`${e}.bib`,cited:0,total:0,inLibrary:!1};let i=u(t).entries.map(e=>e.key.toLowerCase());return{file:`${e}.bib`,cited:r.has(`*`)?i.length:i.filter(e=>r.has(e)).length,total:i.length,inLibrary:!0}});return{tex:l(e),bibs:i}}var h=`<nav class="explorer" aria-label="Documents">
  <!-- One view at a time, chosen in the activity bar (ADR 0022). -->
  <div
    class="side-view"
    id="side-view-explorer"
    role="tabpanel"
    data-view="explorer"
    aria-label="Explorer"
    hidden
  >
    <div class="explorer-header">
      <h2 class="explorer-title">Documents</h2>
      <div class="explorer-actions">
        <button
          type="button"
          class="icon-button new-doc"
          aria-label="New document"
          title="New document"
        >
          <span aria-hidden="true">+</span>
        </button>
        <button
          type="button"
          class="icon-button templates-open"
          aria-label="Templates and formats"
          title="Start from a template, or switch this document to another format"
        >
          <span aria-hidden="true">▤</span>
        </button>
        <button
          type="button"
          class="icon-button import-doc"
          aria-label="Import a .tex file or project zip"
          title="Import a .tex file, or a project .zip downloaded from Overleaf or Prism"
        >
          <span aria-hidden="true">⇪</span>
        </button>
        <input
          class="import-input"
          type="file"
          accept=".tex,text/x-tex,application/x-tex,text/plain,.zip,application/zip,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          hidden
        />
      </div>
    </div>
    <ul class="doc-list"></ul>
    <p class="import-status" role="status"></p>
    <template-dialog></template-dialog>
    <image-panel></image-panel>
  </div>
  <div
    class="side-view"
    id="side-view-versions"
    role="tabpanel"
    data-view="versions"
    aria-label="Versions"
    hidden
  >
    <section class="versions" aria-label="Versions">
      <div class="explorer-header">
        <h2 class="explorer-title">Versions</h2>
      </div>
      <div class="version-controls">
        <select class="version-bump" aria-label="Version bump">
          <option value="patch">Patch</option>
          <option value="minor">Minor</option>
          <option value="major">Major</option>
        </select>
        <button type="button" class="save-version">Save version</button>
      </div>
      <p class="versions-empty">
        No versions yet. Save one, or use Download Preprint.
      </p>
      <p class="version-status" role="status"></p>
      <ul class="version-list"></ul>
      <datalist id="version-status-options"></datalist>
    </section>
    <provenance-dialog></provenance-dialog>
    <ai-use-panel></ai-use-panel>
  </div>
  <div
    class="side-view"
    id="side-view-plan"
    role="tabpanel"
    data-view="plan"
    aria-label="Plan"
    hidden
  >
    <plan-panel></plan-panel>
  </div>
  <div
    class="side-view"
    id="side-view-references"
    role="tabpanel"
    data-view="references"
    aria-label="References"
    hidden
  >
    <section class="bib-files" aria-label="Bibliography">
      <div class="explorer-header">
        <h2 class="explorer-title">Bibliography</h2>
        <div class="explorer-actions">
          <button
            type="button"
            class="icon-button import-bib"
            aria-label="Import .bib file"
            title="Import a .bib file (BibTeX, e.g. exported from Zotero)"
          >
            <span aria-hidden="true">⇪</span>
          </button>
          <input
            class="import-bib-input"
            type="file"
            accept=".bib,application/x-bibtex,text/x-bibtex,text/plain"
            hidden
          />
        </div>
      </div>
      <p class="bib-empty">
        No .bib files. Import one, then cite with <code>\\citep{key}</code> and
        list it with <code>\\bibliography{name}</code>.
      </p>
      <ul class="bib-list"></ul>
      <bib-duplicates></bib-duplicates>
      <form class="add-reference" aria-label="Add reference">
        <input
          class="reference-input"
          type="text"
          aria-label="DOI or URL"
          placeholder="DOI, doi.org, arXiv or web link"
          autocomplete="off"
          spellcheck="false"
          required
        />
        <div class="add-reference-row">
          <label class="reference-target"
            >to
            <select class="reference-file" aria-label="Add to file"></select
          ></label>
          <button type="submit" class="add-reference-button">Add</button>
        </div>
      </form>
      <literature-search></literature-search>
      <cited-links></cited-links>
      <details class="zotero">
        <summary>Zotero</summary>
        <form class="zotero-settings" aria-label="Zotero settings">
          <select
            class="zotero-source"
            aria-label="Zotero library"
            aria-describedby="zotero-local-note"
          >
            <option value="local">Zotero on this computer</option>
            <option value="web">zotero.org web library</option>
          </select>
          <p class="zotero-local-note" id="zotero-local-note">
            Zotero drops requests from web browsers, so this site can’t search
            the Zotero on this computer. Use your zotero.org web library, or
            export a .bib file from Zotero and import it above.
          </p>
          <div class="zotero-web">
            <input
              class="zotero-user"
              type="text"
              inputmode="numeric"
              aria-label="Zotero user ID"
              placeholder="User ID (zotero.org/settings/keys)"
              autocomplete="off"
            />
            <input
              class="zotero-key"
              type="password"
              aria-label="Zotero API key"
              placeholder="API key (kept for this session only)"
              autocomplete="off"
            />
          </div>
        </form>
        <label class="zotero-typeahead">
          <input type="checkbox" class="zotero-typeahead-input" />
          Suggest from Zotero while typing citations
        </label>
        <form class="zotero-search" aria-label="Search Zotero">
          <input
            class="zotero-query"
            type="search"
            aria-label="Search Zotero"
            placeholder="Author, title, year…"
            required
          />
          <button type="submit" class="zotero-search-button">Search</button>
        </form>
        <ul class="zotero-hits" aria-label="Zotero results"></ul>
      </details>
      <details class="zotero-plugin-details">
        <summary>Zotero plugin</summary>
        <zotero-plugin-panel></zotero-plugin-panel>
      </details>
      <p class="bib-status" role="status"></p>
    </section>
  </div>
  <div
    class="side-view"
    id="side-view-zettels"
    role="tabpanel"
    data-view="zettels"
    aria-label="Zettels"
    hidden
  >
    <zettels-panel></zettels-panel>
  </div>
  <div
    class="side-view"
    id="side-view-storage"
    role="tabpanel"
    data-view="storage"
    aria-label="Storage"
    hidden
  >
    <storage-panel></storage-panel>
  </div>
  <div
    class="side-view"
    id="side-view-comments"
    role="tabpanel"
    data-view="comments"
    aria-label="Comments"
    hidden
  >
    <comments-panel></comments-panel>
  </div>
  <div
    class="side-view"
    id="side-view-career"
    role="tabpanel"
    data-view="career"
    aria-label="Career"
    hidden
  >
    <submissions-panel></submissions-panel>
    <cv-dialog></cv-dialog>
    <outreach-dialog></outreach-dialog>
    <alerts-panel></alerts-panel>
    <direction-panel></direction-panel>
  </div>
  <div
    class="side-view"
    id="side-view-assistant"
    role="tabpanel"
    data-view="assistant"
    aria-label="Assistant setup"
    hidden
  >
    <assistant-setup></assistant-setup>
  </div>
  <div
    class="side-view"
    id="side-view-extensions"
    role="tabpanel"
    data-view="extensions"
    aria-label="Extensions"
    hidden
  >
    <extensions-panel></extensions-panel>
  </div>
  <extension-views></extension-views>
  <bib-editor></bib-editor>
  <template class="doc-item-template">
    <li class="doc-item">
      <div class="doc-row">
        <button type="button" class="doc-open"></button>
        <span class="doc-actions">
          <button type="button" class="icon-button doc-rename">
            <span aria-hidden="true">✎</span>
          </button>
          <button type="button" class="icon-button doc-download">
            <span aria-hidden="true">⤓</span>
          </button>
          <button type="button" class="icon-button doc-delete">
            <span aria-hidden="true">✕</span>
          </button>
        </span>
      </div>
      <!-- The open document's project folder (ADR 0022 phase 2). -->
      <ul class="doc-files" hidden></ul>
    </li>
  </template>
  <template class="doc-file-template">
    <li class="doc-file">
      <span class="doc-file-icon" aria-hidden="true">📄</span>
      <span class="doc-file-name"></span>
    </li>
  </template>
  <template class="doc-bib-template">
    <li class="doc-file doc-bib">
      <span class="doc-file-icon" aria-hidden="true">📚</span>
      <span class="doc-file-text">
        <span class="doc-file-name"></span>
        <span class="doc-file-meta"></span>
      </span>
      <button type="button" class="icon-button doc-bib-show">
        <span aria-hidden="true">→</span>
      </button>
    </li>
  </template>
  <template class="version-item-template">
    <li class="version-item">
      <span class="version-text">
        <span class="version-label"></span>
        <span class="version-meta"
          ><time></time> · <code class="version-hash"></code
        ></span>
        <input
          class="version-tag"
          type="text"
          list="version-status-options"
          maxlength="40"
          placeholder="Add a status…"
          autocomplete="off"
          spellcheck="false"
        />
      </span>
      <span class="version-actions">
        <button type="button" class="icon-button version-download">
          <span aria-hidden="true">⤓</span>
        </button>
        <button type="button" class="icon-button version-preprint">
          <span aria-hidden="true">⎙</span>
        </button>
        <button type="button" class="icon-button version-proof">
          <span aria-hidden="true">◷</span>
        </button>
        <button type="button" class="icon-button version-ai-use">
          <span aria-hidden="true">✦</span>
        </button>
      </span>
    </li>
  </template>
  <template class="zotero-hit-template">
    <li class="zotero-hit">
      <span class="hit-text">
        <span class="hit-title"></span>
        <span class="hit-meta"></span>
      </span>
      <button type="button" class="hit-add">Add</button>
    </li>
  </template>
  <template class="bib-item-template">
    <li class="bib-item">
      <span class="bib-text">
        <code class="bib-name"></code>
        <span class="bib-meta"></span>
      </span>
      <span class="bib-actions">
        <button type="button" class="icon-button bib-edit">
          <span aria-hidden="true">✎</span>
        </button>
        <button type="button" class="icon-button bib-clean">
          <span aria-hidden="true">✧</span>
        </button>
        <button type="button" class="icon-button bib-download">
          <span aria-hidden="true">⤓</span>
        </button>
        <button type="button" class="icon-button bib-delete">
          <span aria-hidden="true">✕</span>
        </button>
      </span>
    </li>
  </template>
  <template class="doc-rename-template">
    <input class="doc-name-input" type="text" aria-label="Document name" />
  </template>
</nav>
`,g=`:host {
  display: block;
  min-height: 0;
  overflow-y: auto;
  border-right: 1px solid var(--boba-border);
  background: var(--boba-surface);
}

:host[hidden] {
  display: none;
}

:host .explorer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.5rem 0.5rem 0.75rem;
}

:host .explorer-title {
  margin: 0;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--boba-text-muted);
}

:host .explorer-actions {
  display: flex;
  gap: 0.125rem;
}

:host .icon-button {
  width: 1.75rem;
  height: 1.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 0.25rem;
  background: transparent;
  color: var(--boba-text-muted);
  font: inherit;
  font-size: 0.95rem;
  cursor: pointer;
}

:host .icon-button:hover {
  background: var(--boba-border);
  color: var(--boba-text);
}

:host .icon-button:focus-visible,
:host .doc-open:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: -2px;
}

:host .doc-list {
  list-style: none;
  margin: 0;
  padding: 0 0 0.5rem;
}

:host .doc-row {
  display: flex;
  align-items: center;
  padding-right: 0.25rem;
}

:host .doc-row:hover,
:host .doc-row:focus-within {
  background: var(--boba-border);
}

:host .doc-open {
  flex: 1;
  min-width: 0;
  padding: 0.375rem 0.5rem 0.375rem 0.75rem;
  border: none;
  background: transparent;
  color: var(--boba-text);
  font: inherit;
  font-size: 0.875rem;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

:host .doc-open[aria-current='true'] {
  font-weight: 600;
  box-shadow: inset 2px 0 0 var(--boba-primary);
}

:host .doc-actions {
  display: flex;
  opacity: 0;
}

:host .doc-row:hover .doc-actions,
:host .doc-row:focus-within .doc-actions {
  opacity: 1;
}

:host .doc-name-input {
  flex: 1;
  min-width: 0;
  margin: 0.125rem 0.25rem 0.125rem 0.5rem;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-accent);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-size: 0.875rem;
}

:host .versions {
  border-top: 1px solid var(--boba-border);
}

:host .version-controls {
  display: flex;
  gap: 0.375rem;
  padding: 0 0.5rem 0.5rem 0.75rem;
}

:host .version-bump,
:host .save-version {
  font: inherit;
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .save-version {
  flex: 1;
  font-weight: 600;
  cursor: pointer;
}

:host .save-version:hover {
  background: var(--boba-border);
}

:host .versions-empty {
  margin: 0;
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
}

:host .version-list {
  list-style: none;
  margin: 0;
  padding: 0 0 0.5rem;
}

:host .version-item {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0.25rem 0.25rem 0.25rem 0.75rem;
}

:host .version-item:hover,
:host .version-item:focus-within {
  background: var(--boba-border);
}

:host .version-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

:host .version-label {
  font-size: 0.85rem;
  font-weight: 600;
}

:host .version-meta {
  font-size: 0.7rem;
  color: var(--boba-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:host .version-hash {
  font-size: 0.7rem;
}

/* On the version number's line, so the date and hash keep their width. */
:host .version-actions {
  position: absolute;
  top: 0.125rem;
  right: 0.25rem;
  display: flex;
  opacity: 0;
}

:host .version-item:hover .version-actions,
:host .version-item:focus-within .version-actions {
  opacity: 1;
}

/* Bibliography: the .bib files \\bibliography{…} reads. */
:host .bib-files {
  border-top: 1px solid var(--boba-border);
}

:host .bib-empty,
:host .bib-status {
  margin: 0;
  padding: 0 0.75rem 0.75rem;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

:host .bib-status:empty {
  display: none;
}

:host .bib-list {
  list-style: none;
  margin: 0;
  padding: 0 0 0.5rem;
}

:host .bib-item {
  display: flex;
  align-items: center;
  padding: 0.25rem 0.25rem 0.25rem 0.75rem;
}

:host .bib-item:hover,
:host .bib-item:focus-within {
  background: var(--boba-border);
}

:host .bib-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

:host .bib-name {
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:host .bib-meta {
  font-size: 0.7rem;
  color: var(--boba-text-muted);
}

:host .bib-actions {
  display: flex;
  opacity: 0;
}

:host .bib-item:hover .bib-actions,
:host .bib-item:focus-within .bib-actions {
  opacity: 1;
}

/* Add reference: DOI / URL lookup into a chosen .bib file. */
:host .add-reference {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0 0.5rem 0.75rem 0.75rem;
}

:host .reference-input,
:host .reference-file,
:host .add-reference-button {
  font: inherit;
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  min-width: 0;
}

:host .add-reference-row {
  display: flex;
  gap: 0.375rem;
  align-items: center;
}

:host .reference-target {
  flex: 1;
  display: flex;
  gap: 0.375rem;
  align-items: center;
  min-width: 0;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
}

:host .reference-file {
  flex: 1;
}

:host .add-reference-button {
  font-weight: 600;
  cursor: pointer;
}

:host .add-reference-button:hover {
  background: var(--boba-border);
}

/* Zotero: search this computer's Zotero or the zotero.org web library. */
:host .zotero,
:host .zotero-plugin-details {
  padding: 0 0.5rem 0.75rem 0.75rem;
  font-size: 0.8rem;
}

:host .zotero summary,
:host .zotero-plugin-details summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-weight: 600;
  padding: 0.25rem 0;
}

:host .zotero-settings,
:host .zotero-web,
:host .zotero-search {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host .zotero-web[hidden],
:host .zotero-local-note[hidden] {
  display: none;
}

:host .zotero-local-note {
  margin: 0;
  color: var(--boba-text-muted);
  line-height: 1.35;
}

:host .zotero-search {
  flex-direction: row;
}

:host .zotero select,
:host .zotero input,
:host .zotero-search-button,
:host .hit-add {
  font: inherit;
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  min-width: 0;
}

:host .zotero-query {
  flex: 1;
}

:host .zotero-search-button,
:host .hit-add {
  font-weight: 600;
  cursor: pointer;
}

:host .zotero-hits {
  list-style: none;
  margin: 0.375rem 0 0;
  padding: 0;
}

:host .zotero-hit {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0;
}

:host .hit-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

:host .hit-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:host .hit-meta {
  font-size: 0.7rem;
  color: var(--boba-text-muted);
}

:host .zotero-typeahead {
  display: flex;
  gap: 0.375rem;
  align-items: center;
  margin-top: 0.375rem;
  color: var(--boba-text-muted);
}

:host .version-status,
:host .import-status {
  margin: 0;
  padding: 0 0.75rem 0.5rem;
  font-size: 0.8rem;
  color: var(--boba-text-muted);
}

:host .version-status:empty,
:host .import-status:empty {
  display: none;
}

:host .version-tag {
  margin-top: 0.125rem;
  align-self: flex-start;
  width: 9rem;
  max-width: 11rem;
  /* Chromium: as wide as the text (others keep the width above). */
  field-sizing: content;
  min-width: 6rem;
  font: inherit;
  font-size: 0.75rem;
  padding: 0 0.375rem;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--boba-text);
}

/* A set status reads as a chip; an empty one is a quiet placeholder. */
:host .version-tag:not(:placeholder-shown) {
  border-color: var(--boba-border);
  background: var(--boba-bg);
  font-weight: 600;
}

:host .version-tag::placeholder {
  color: var(--boba-text-muted);
}

:host .version-tag:focus {
  outline: 2px solid var(--boba-accent);
  outline-offset: -1px;
  border-color: transparent;
}

/* The open document's files (ADR 0022 phase 2), one level in. */
:host .doc-files {
  list-style: none;
  margin: 0 0 0.25rem;
  padding: 0 0 0 0.75rem;
  border-left: 1px solid var(--boba-border);
  margin-left: 1rem;
}

:host .doc-files[hidden] {
  display: none;
}

:host .doc-file {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.125rem 0.25rem;
  font-size: 0.8rem;
}

:host .doc-file-icon {
  font-size: 0.75rem;
}

:host .doc-file-name {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  overflow-wrap: anywhere;
}

:host .doc-file-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

:host .doc-file-meta {
  font-size: 0.7rem;
  color: var(--boba-text-muted);
}

:host .doc-bib.missing .doc-file-meta {
  color: #b45309;
}

/* The image panel sits inside the open document's files. */
:host .doc-files image-panel {
  border-top: none;
}
`,_=class extends e{static tagName=`document-explorer`;list;itemTemplate;renameTemplate;versionList;versionTemplate;versionsEmpty;bibList;refFile;bibTemplate;imagePanel;renaming=null;constructor(){super(h,g)}init(){this.list=this.querySelector(`.doc-list`),this.itemTemplate=this.querySelector(`.doc-item-template`),this.imagePanel=this.querySelector(`image-panel`);let e=d(()=>this.keepPanelFocus(()=>this.renderFiles()),300);o.addEventListener(`change`,e),p.addEventListener(`change`,e),this.renameTemplate=this.querySelector(`.doc-rename-template`);let i=this.querySelector(`.import-input`);this.versionList=this.querySelector(`.version-list`),this.versionTemplate=this.querySelector(`.version-item-template`),this.versionsEmpty=this.querySelector(`.versions-empty`);let s=this.querySelector(`.version-bump`);this.querySelector(`#version-status-options`).replaceChildren(...a.map(e=>{let t=document.createElement(`option`);return t.value=e,t})),this.querySelector(`.save-version`).addEventListener(`click`,()=>r.saveVersion(s.value)),this.querySelector(`.new-doc`).addEventListener(`click`,()=>r.create()),this.querySelector(`.templates-open`).addEventListener(`click`,()=>this.querySelector(`template-dialog`).open()),this.querySelector(`.import-doc`).addEventListener(`click`,()=>i.click()),i.addEventListener(`change`,async()=>{for(let e of i.files??[])await r.importFile(e);i.value=``}),this.bibList=this.querySelector(`.bib-list`),this.bibTemplate=this.querySelector(`.bib-item-template`);let c=this.querySelector(`.import-bib-input`);this.querySelector(`.import-bib`).addEventListener(`click`,()=>c.click()),c.addEventListener(`change`,async()=>{for(let e of c.files??[])await r.importBib(e);c.value=``});let l=this.querySelector(`.add-reference`),u=l.querySelector(`.reference-input`);this.refFile=l.querySelector(`.reference-file`),l.addEventListener(`submit`,async e=>{e.preventDefault();let t=l.querySelector(`button`);t.disabled=!0;try{await r.addReference(u.value,this.refFile.value||`references`)&&(u.value=``)}finally{t.disabled=!1}}),this.setUpZotero(),this.renderBib(p.getState()),p.addEventListener(`change`,(e=>this.renderBib(e.detail)));let f=[...this.querySelectorAll(`.side-view`)],m=({sideView:e})=>{for(let t of f)t.hidden=t.dataset.view!==e};m(n.getState()),n.addEventListener(`change`,(e=>m(e.detail))),this.render(t.getState()),t.addEventListener(`change`,(e=>this.render(e.detail)))}render({documents:e,activeId:t,versions:n,versionStatus:r,importStatus:i}){this.querySelector(`.version-status`).textContent=r,this.querySelector(`.import-status`).textContent=i;let a=e.map(e=>this.renderItem(e,e.id===t));this.keepPanelFocus(()=>{this.list.replaceChildren(...a),this.renderFiles()}),this.versionList.contains(document.activeElement)||this.versionList.replaceChildren(...n.map(e=>this.renderVersion(e))),this.versionsEmpty.hidden=n.length>0}setUpZotero(){let e=this.querySelector(`.zotero-source`),t=this.querySelector(`.zotero-user`),n=this.querySelector(`.zotero-key`),{zotero:i}=p.getState();e.value=i.source,t.value=i.userId;let a=i=>r.setZotero(e.value===`web`?`web`:`local`,t.value,i?n.value:void 0);this.querySelector(`.zotero-settings`).addEventListener(`submit`,e=>e.preventDefault());let o=this.querySelector(`.zotero-typeahead-input`);o.addEventListener(`change`,()=>r.setZoteroTypeahead(o.checked)),e.addEventListener(`change`,()=>a(!1)),t.addEventListener(`change`,()=>a(!1)),n.addEventListener(`change`,()=>a(!0));let s=this.querySelector(`.zotero-search`);s.addEventListener(`submit`,e=>{e.preventDefault(),r.searchZotero(s.querySelector(`.zotero-query`).value)})}renderZotero({zotero:e,zoteroHits:t}){let n=this.querySelector(`.zotero-source`);n.value!==e.source&&(n.value=e.source),this.querySelector(`.zotero-typeahead-input`).checked=e.typeahead;let i=this.querySelector(`.zotero-user`);document.activeElement!==i&&i.value!==e.userId&&(i.value=e.userId),this.querySelector(`.zotero-web`).hidden=e.source!==`web`;let a=e.source===`local`;this.querySelector(`.zotero-local-note`).hidden=!a,a?n.setAttribute(`aria-describedby`,`zotero-local-note`):n.removeAttribute(`aria-describedby`);let o=this.querySelector(`.zotero-hit-template`);this.querySelector(`.zotero-hits`).replaceChildren(...t.map((e,t)=>{let n=o.content.cloneNode(!0).firstElementChild;n.querySelector(`.hit-title`).textContent=e.title,n.querySelector(`.hit-meta`).textContent=[e.creators,e.year].filter(Boolean).join(`, `);let i=n.querySelector(`.hit-add`),a=this.refFile.value||`references`;return i.setAttribute(`aria-label`,`Add “${e.title}” to ${a}.bib`),i.addEventListener(`click`,()=>r.addZoteroHit(t,this.refFile.value||`references`)),n}))}renderBib(e){let{files:t,status:n}=e;this.bibList.replaceChildren(...t.map(e=>this.renderBibFile(e)));let r=this.refFile.value,i=t.length?t.map(e=>e.name):[`references`];this.refFile.replaceChildren(...i.map(e=>{let t=document.createElement(`option`);return t.value=e,t.textContent=`${e}.bib`,t})),i.includes(r)&&(this.refFile.value=r),this.renderZotero(e),this.querySelector(`.bib-empty`).hidden=t.length>0,this.querySelector(`.bib-status`).textContent=n}renderBibFile(e){let t=this.bibTemplate.content.cloneNode(!0).firstElementChild,n=`${e.name}.bib`;t.title=`\\bibliography{${e.name}}`,t.querySelector(`.bib-name`).textContent=n,t.querySelector(`.bib-meta`).textContent=`${e.entries} ${e.entries===1?`entry`:`entries`}`;let i=t.querySelector(`.bib-edit`);i.setAttribute(`aria-label`,`Edit ${n}`),i.title=`Edit`,i.addEventListener(`click`,()=>r.editBib(e.name));let a=t.querySelector(`.bib-clean`);a.setAttribute(`aria-label`,`Clean ${n}`),a.title=`Clean: tidy layout, fix DOIs, page ranges and months`,a.addEventListener(`click`,()=>r.cleanBib(e.name));let o=t.querySelector(`.bib-download`);o.setAttribute(`aria-label`,`Download ${n}`),o.title=`Download`,o.addEventListener(`click`,()=>r.downloadBib(e.name));let s=t.querySelector(`.bib-delete`);return s.setAttribute(`aria-label`,`Delete ${n}`),s.title=`Delete`,s.addEventListener(`click`,()=>{confirm(`Delete ${n}? This cannot be undone.`)&&r.deleteBib(e.name)}),t}renderVersion(e){let t=this.versionTemplate.content.cloneNode(!0).firstElementChild;t.title=`v${e.version} — SHA-256 ${e.sha256}`,t.querySelector(`.version-label`).textContent=`v${e.version}`;let n=t.querySelector(`time`);n.dateTime=new Date(e.createdAt).toISOString(),n.textContent=new Date(e.createdAt).toLocaleString(void 0,{dateStyle:`medium`,timeStyle:`short`}),t.querySelector(`.version-hash`).textContent=i(e.sha256);let a=t.querySelector(`.version-tag`);a.value=e.label??``,a.setAttribute(`aria-label`,`Status of v${e.version}`),a.title=`A status such as submitted or published: shown here, in download names and on the preprint stamp`,a.addEventListener(`change`,()=>{a.blur(),r.setVersionLabel(e.id,a.value)}),a.addEventListener(`keydown`,t=>{t.key===`Escape`&&(a.value=e.label??``,a.blur())});let o=t.querySelector(`.version-download`);o.setAttribute(`aria-label`,`Download v${e.version} .tex`),o.title=`Download this version as .tex`,o.addEventListener(`click`,()=>r.downloadVersion(e.id));let s=t.querySelector(`.version-preprint`);s.setAttribute(`aria-label`,`Preprint v${e.version}`);let c=t.querySelector(`.version-proof`);c.setAttribute(`aria-label`,`Timestamp or deposit v${e.version}`),c.title=`Prove when this version existed, or give it a DOI`,c.addEventListener(`click`,()=>this.querySelector(`provenance-dialog`).open(e.id)),s.title=`Download this version as a preprint PDF`,s.addEventListener(`click`,()=>r.preprint(e.id));let l=t.querySelector(`.version-ai-use`);return l.setAttribute(`aria-label`,`AI-use report for v${e.version}`),l.title=`Download this version’s AI-use report as a PDF`,l.addEventListener(`click`,()=>r.aiUseReport(e.id)),t}renderItem(e,t){let n=this.itemTemplate.content.cloneNode(!0).firstElementChild,i=n.querySelector(`.doc-open`);i.textContent=e.name,i.title=e.name,t&&(i.setAttribute(`aria-current`,`true`),n.classList.add(`active`)),i.addEventListener(`click`,()=>r.open(e.id)),i.addEventListener(`dblclick`,()=>this.startRename(n,e));let a=(t,r)=>{let i=n.querySelector(t);return i.setAttribute(`aria-label`,`${r} ${e.name}`),i.title=r,i};a(`.doc-rename`,`Rename`).addEventListener(`click`,()=>this.startRename(n,e)),a(`.doc-download`,`Download`).addEventListener(`click`,()=>r.download(e.id));let o=a(`.doc-delete`,`Delete`);return o.hidden=e.id===f.getState().paperId,o.addEventListener(`click`,()=>{confirm(`Delete “${e.name}”? This cannot be undone.`)&&r.delete(e.id)}),this.renaming===e.id&&this.startRename(n,e),n}renderFiles(){let{documents:e,activeId:n}=t.getState(),i=e.find(e=>e.id===n),a=this.list.querySelector(`.doc-item.active`)?.querySelector(`.doc-files`);if(!i||!a)return;let{tex:s,bibs:c}=m(i.name,o.getState().source,p.getState().sources);a.hidden=!1,a.setAttribute(`aria-label`,`Files in ${i.name}`);let l=e=>this.querySelector(e).content.cloneNode(!0).firstElementChild,u=l(`.doc-file-template`);u.querySelector(`.doc-file-name`).textContent=s;let d=c.map(e=>{let t=l(`.doc-bib-template`);t.classList.toggle(`missing`,!e.inLibrary),t.querySelector(`.doc-file-name`).textContent=e.file,t.querySelector(`.doc-file-meta`).textContent=e.inLibrary?`${e.cited} cited of ${e.total} in the library`:`not in your library`;let n=t.querySelector(`.doc-bib-show`);return n.setAttribute(`aria-label`,`Show ${e.file} in References`),n.title=`Generated from your library: open References`,n.addEventListener(`click`,()=>r.showView(`references`)),t}),f=a.querySelector(`.doc-file-images`);f||(f=document.createElement(`li`),f.className=`doc-file-images`),f.append(this.imagePanel),a.replaceChildren(u,...d,f)}keepPanelFocus(e){let t=document.activeElement,n=t instanceof HTMLElement&&this.imagePanel.contains(t)?t:null,r=n instanceof HTMLInputElement?[n.selectionStart,n.selectionEnd]:null;this.imagePanel.toggleAttribute(`data-moving`,!0);try{e()}finally{this.imagePanel.removeAttribute(`data-moving`)}n?.isConnected&&document.activeElement!==n&&(n.focus(),r&&n instanceof HTMLInputElement&&n.setSelectionRange(r[0],r[1]))}startRename(e,n){this.renaming=n.id;let i=this.renameTemplate.content.cloneNode(!0).firstElementChild;i.value=n.name,e.querySelector(`.doc-open`).replaceWith(i),e.querySelector(`.doc-actions`).hidden=!0,i.focus(),i.select();let a=!1,o=e=>{a||(a=!0,this.renaming=null,e?r.rename(n.id,i.value):this.render(t.getState()))};i.addEventListener(`keydown`,e=>{e.key===`Enter`?o(!0):e.key===`Escape`&&o(!1)}),i.addEventListener(`blur`,()=>o(!0))}};customElements.get(_.tagName)||customElements.define(_.tagName,_);export{_ as DocumentExplorerComponent};