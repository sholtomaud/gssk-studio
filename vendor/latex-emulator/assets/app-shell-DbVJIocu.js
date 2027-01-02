const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./hosted-service-BifPffAn.js","./workspace-service-hWdE8W23.js","./language-client-maywqJ4U.js","./main-BKoWjywJ.js","./main-ByMC8xmN.css","./mathml-BfSNsi_N.js","./typeset-text-BZbgWhzJ.js","./diff-Dni6JPYY.js","./roles-DG7xP_YC.js","./analyze-CDV_sTEC.js","./editor-bridge-ZDzlYIvc.js","./workspace-store-BL8TxUtF.js","./escape-D0ZlaCi7.js","./pieces-CEee6Jxe.js","./names-CoosIzBO.js","./cite-index-C6eOBPvw.js","./svg-to-png-CwQSIfI3.js","./paper-B_Ed0esZ.js","./comments-service-B--fsfK3.js","./versions-BojlVCmy.js","./document-store-B7Ain4wm.js","./ui-store-CE4NHXFG.js","./debounce-Cz3zduh_.js","./download-CxKOnGao.js","./cite-check-eXwoSKWi.js","./bib-store-COZoIg74.js","./zotero-plugin-service-DHhMHKyR.js","./cite-context-DUa_5iGY.js","./language-service-CWkyKxAD.js","./style-store-B9IEj1mw.js","./hosted-store-Dt7Zzq6X.js","./version-D6iFo4cC.js"])))=>i.map(i=>d[i]);
import{t as e}from"./base-component-C_QmhJ9v.js";import"./activity-bar-CQGG-G6o.js";import"./assistant-buttons-DjYGNHFF.js";import"./assistant-panel-DQRf7q1u.js";import"./download-menu-DTFtQiFu.js";import"./dictation-button-B7wnLEuV.js";import"./dictation-status-BkDBdE8x.js";import"./document-explorer-BaiZAcHK.js";import"./document-name-zu4VkqGM.js";import"./editor-footer-D1GOlrPl.js";import"./latex-editor-BB4puFT-.js";import"./latex-preview-CtzPPxnW.js";import{n as t}from"./comments-panel-QCVBzcOx.js";import{n}from"./language-service-CWkyKxAD.js";import{c as r,s as i,u as a}from"./main-BKoWjywJ.js";import{c as o,i as s,n as c,r as l,s as u,t as d}from"./ui-store-CE4NHXFG.js";import{Kt as f,c as p,d as m}from"./workspace-service-hWdE8W23.js";import{c as h,d as g,l as _,u as v}from"./palette-service-TwdzA0bF.js";import"./command-list-BjsFBt6g.js";import"./zotero-search-CxqSb_yS.js";import{r as y}from"./editor-bridge-ZDzlYIvc.js";import{n as b}from"./device-panel-BorzVFcY.js";var x=`<div class="shell">
  <header class="toolbar">
    <button
      type="button"
      class="toolbar-icon explorer-toggle"
      aria-label="Toggle documents"
      aria-controls="explorer"
      aria-expanded="false"
      title="Documents"
      data-command="toggle-side-bar"
    >
      <span aria-hidden="true">☰</span>
    </button>
    <h1 class="brand">
      <!-- As public/favicon.svg, which says where the outlines are from. -->
      <svg class="brand-logo" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#0f766e" />
        <path
          fill="#fff"
          d="M16.08 14.52H15.14C14.98 15.9 14.64 19.06 11.06 19.06H9V7.22H11.7V6.28C10.82 6.34 8.64 6.34 7.66 6.34C6.78 6.34 4.76 6.34 4 6.28V7.22H6.16V19.06H4V20H15.46Z"
        />
        <path
          fill="#fff"
          d="M28.66 19.92H27.72C27.28 22.68 26.72 24.46 23.02 24.46H19.98V18.82H21.08C23 18.82 23.2 19.68 23.2 21.16H24.14V15.54H23.2C23.2 17.02 23.02 17.88 21.08 17.88H19.98V12.74H23.02C26.24 12.74 26.76 14.2 27.08 16.62H28.02L27.4 11.8H14.98V12.74H17.14V24.46H14.98V25.4H27.74Z"
        />
      </svg>
      <span class="brand-name">LaTeX Emulator</span>
    </h1>
    <document-name></document-name>
    <div class="toolbar-actions">
      <a
        class="toolbar-icon help-link docs-link"
        href="https://github.com/sholtomaud/latex-emulator#readme"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Documentation"
        title="Documentation: what LaTeX Emulator does"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 11v5.5M12 7.5v.01" />
        </svg>
      </a>
      <a
        class="toolbar-icon help-link issues-link"
        href="https://github.com/sholtomaud/latex-emulator/issues"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Report an issue on GitHub"
        title="Report an issue, or ask for something, on GitHub"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="7" cy="5.5" r="2" />
          <circle cx="7" cy="18.5" r="2" />
          <circle cx="17" cy="8" r="2" />
          <path d="M7 7.5v9M17 10c0 3.5-10 2-10 6" />
        </svg>
      </a>
      <assistant-buttons></assistant-buttons>
      <button
        type="button"
        class="toolbar-icon commands-open"
        aria-label="Commands"
        title="Commands and their shortcuts"
        data-command="command-list"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 7l5 5-5 5M12.5 17H19" />
        </svg>
      </button>
      <dictation-button hidden></dictation-button>
      <button
        type="button"
        class="track-changes"
        aria-pressed="false"
        aria-label="Track changes"
        title="Track changes"
        data-command="track-changes"
      >
        <span aria-hidden="true">✎</span>
        <span class="track-changes-text">Track changes</span>
      </button>
      <button
        type="button"
        class="toolbar-icon preview-toggle"
        aria-label="Toggle preview"
        aria-controls="preview"
        aria-expanded="true"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5h16v14H4zM13 5v14M15.5 9h2M15.5 12h2" />
        </svg>
      </button>
      <download-menu></download-menu>
    </div>
  </header>
  <p class="app-notice" role="alert" hidden></p>
  <p class="app-update" role="status" hidden>
    A new version of LaTeX Emulator is ready.
    <button type="button" class="app-update-button">Reload</button>
  </p>
  <main class="panes">
    <activity-bar></activity-bar>
    <document-explorer id="explorer" hidden></document-explorer>
    <div
      class="side-bar-handle"
      role="separator"
      tabindex="0"
      aria-orientation="vertical"
      aria-label="Resize side bar"
      aria-controls="explorer"
      title="Drag to resize (or use ← →)"
      hidden
    ></div>
    <section class="pane pane-editor" aria-label="LaTeX source">
      <latex-editor></latex-editor>
      <dictation-status class="dictation-strip" hidden></dictation-status>
      <editor-footer></editor-footer>
    </section>
    <section
      class="pane pane-preview"
      id="preview"
      aria-label="Document preview"
    >
      <div
        class="split-handle"
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        aria-label="Resize preview"
        aria-valuemin="20"
        aria-valuemax="80"
        title="Drag to resize (or use ← →; Enter for halves)"
      ></div>
      <latex-preview></latex-preview>
      <div class="preview-tools">
        <button
          type="button"
          class="preview-tool preview-window-open"
          aria-label="Open the preview in its own window"
          title="Open the preview in its own window, for a second screen"
          data-command="preview-window"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 6H4v14h14v-6M13 4h7v7M20 4l-9 9" />
          </svg>
        </button>
        <button
          type="button"
          class="preview-tool preview-only"
          aria-label="Show only the page"
          aria-pressed="false"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
          </svg>
        </button>
        <button
          type="button"
          class="preview-tool preview-pin"
          aria-label="Pin preview"
          aria-pressed="true"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 4h6l-1 5 3 3H7l3-3zM12 12v8" />
          </svg>
        </button>
        <button
          type="button"
          class="preview-tool preview-close"
          aria-label="Close preview"
          title="Close the preview"
          data-command="toggle-preview"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </section>
    <assistant-panel id="assistant" hidden></assistant-panel>
    <review-margin data-place="window" hidden></review-margin>
  </main>
  <command-list></command-list>
  <zotero-search></zotero-search>
</div>
`,S=`:host {
  display: block;
  height: 100vh;
  height: 100dvh;
}

:host .shell {
  display: grid;
  grid-template-rows: auto 1fr;
  height: 100%;
}

:host .toolbar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 1rem 0.5rem 0.5rem;
  border-bottom: 1px solid var(--boba-border);
  background: var(--boba-surface);
  min-width: 0;
}

/* In another app, which has a toolbar of its own (#305). */
:host .hosted .toolbar {
  gap: 0.5rem;
  padding-block: 0.125rem;
}

:host .hosted .toolbar-actions {
  gap: 0.25rem;
}

:host .hosted .help-link,
:host .hosted .track-changes-text {
  display: none;
}

:host .hosted .track-changes {
  padding: 0.25rem 0.5rem;
}

:host .hosted .download-button {
  padding: 0.25rem 0.625rem;
  font-size: 0.8125rem;
}

/* The name is in the window's title bar or the browser's tab (#244): here it
   is for screen readers, beside the logo. */
:host .brand {
  position: relative;
  flex: none;
  margin: 0;
  line-height: 0;
}

:host .brand-logo {
  width: 1.75rem;
  height: 1.75rem;
}

:host .brand-name {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Installed, the title bar has the logo too. */
:host .installed .brand-logo {
  display: none;
}

:host .toolbar-actions {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
}

:host .track-changes {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font: inherit;
  font-size: 0.875rem;
  padding: 0.375rem 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: transparent;
  color: var(--boba-text);
  white-space: nowrap;
  cursor: pointer;
}

:host .track-changes:hover {
  background: var(--boba-border);
}

:host .track-changes[aria-pressed='true'] {
  border-color: rgb(13 148 136);
  background: rgb(13 148 136 / 0.15);
  font-weight: 600;
}

:host .track-changes:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}

:host .toolbar-icon {
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--boba-text);
  font-size: 1.1rem;
  cursor: pointer;
}

:host .toolbar-icon:hover,
:host .toolbar-icon[aria-expanded='true'] {
  background: var(--boba-border);
}

:host .toolbar-icon:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}

/* The columns are worked out in src/util/pane-layout.ts (#217). */
:host .panes {
  display: grid;
  grid-template-columns: 3rem minmax(0, 1fr) minmax(0, 1fr);
  min-height: 0;
  position: relative;
}

/* Panels that float leave the grid and lie over what is beside them. */
:host .explorer-floats document-explorer {
  position: absolute;
  inset: 0 auto 0 3rem;
  z-index: 5;
  width: var(--side-bar-width, 15rem);
  box-shadow: 4px 0 12px rgb(0 0 0 / 0.15);
}

:host .preview-floats .pane-preview {
  position: absolute;
  inset: 0 var(--preview-right, 0) 0 auto;
  z-index: 4;
  width: var(--preview-width, 50%);
  background: var(--boba-bg);
  box-shadow: -4px 0 12px rgb(0 0 0 / 0.15);
}

/* The Assistant (ADR 0022, 0023), as wide as it was dragged: a column, or
   over the editor or an unpinned preview; never over a pinned one. */
:host .assistant-floats assistant-panel {
  position: absolute;
  inset: 0 var(--assistant-right, 0) 0 auto;
  z-index: 6;
  width: var(--assistant-width, 22rem);
  max-width: calc(100% - 3rem - var(--assistant-right, 0px));
  box-shadow: -4px 0 12px rgb(0 0 0 / 0.15);
}

/* A closed pane is still laid out, out of sight: the preview is what prints
   and what is measured, and the editor holds the text. */
:host .view-editor .pane-preview,
:host .view-preview .pane-editor {
  position: absolute;
  inset: 0 0 0 auto;
  width: var(--preview-width, 50%);
  visibility: hidden;
}

:host .pane {
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

:host .pane > * {
  flex: 1;
  min-height: 0;
}

:host .pane > dictation-status,
:host .pane > editor-footer {
  flex: none;
}

:host .pane-preview {
  position: relative;
  border-left: 1px solid var(--boba-border);
  container-type: inline-size;
}

/* Only the page, the pin and Close: over the zoom bar's end. */
:host .preview-tools {
  position: absolute;
  top: 0.125rem;
  right: 0.25rem;
  display: flex;
  flex: none;
}

:host .preview-tool {
  width: 1.75rem;
  height: 1.75rem;
  display: inline-grid;
  place-items: center;
  padding: 0;
  border: none;
  border-radius: 0.375rem;
  background: transparent;
  color: var(--boba-text-muted);
  font-size: 1.1rem;
  cursor: pointer;
}

:host .preview-tool svg,
:host .preview-toggle svg,
:host .commands-open svg,
:host .help-link svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:host .preview-toggle svg,
:host .commands-open svg,
:host .help-link svg {
  width: 1.25rem;
  height: 1.25rem;
}

:host .preview-tool:hover {
  background: var(--boba-border);
  color: var(--boba-text);
}

:host .preview-tool[aria-pressed='true'] {
  color: var(--boba-accent);
}

:host .preview-pin[aria-pressed='true'] svg {
  fill: currentColor;
}

:host .preview-tool:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: -2px;
}

/* The zoom bar makes room for them. */
:host .pane-preview .zoom-bar {
  padding-right: 7.75rem;
}

:host .pane-preview .marks-toggle {
  right: 7.5rem;
}

@container (max-width: 34rem) {
  :host .pane-preview .zoom-bar {
    justify-content: flex-start;
  }

  :host .pane-preview .marks-word {
    display: none;
  }
}

@container (max-width: 22rem) {
  :host .pane-preview .zoom-level {
    width: 7.75rem;
  }
}

/* The divider between the editor and the preview, and the side bar's edge,
   wide enough to grab. */
:host .split-handle,
:host .side-bar-handle {
  position: absolute;
  inset: 0 auto 0 -4px;
  width: 7px;
  z-index: 1;
  cursor: col-resize;
  touch-action: none;
}

/* Over the side bar when that floats. */
:host .side-bar-handle {
  left: calc(3rem + var(--side-bar-width, 15rem) - 4px);
  z-index: 5;
}

:host .split-handle:hover,
:host .split-handle:focus-visible,
:host .side-bar-handle:hover,
:host .side-bar-handle:focus-visible {
  background: var(--boba-accent);
  outline: none;
}

:host .view-preview .split-handle {
  display: none;
}

@media (max-width: 768px) {
  :host .brand-logo,
  :host .help-link,
  :host document-name,
  :host .track-changes-text,
  :host .commands-open {
    display: none;
  }

  :host .toolbar {
    padding-right: 0.5rem;
  }

  :host .toolbar-actions {
    gap: 0.375rem;
  }

  :host .panes {
    grid-template-columns: 2.75rem minmax(0, 1fr);
    grid-template-rows: 1fr 1fr;
  }

  /* The activity bar stays at the left edge, beside both panes. */
  :host activity-bar {
    grid-row: 1 / -1;
  }

  /* The side bar is a drawer over the panes on small screens. */
  :host document-explorer {
    position: absolute;
    inset: 0 auto 0 2.75rem;
    z-index: 10;
    width: min(18rem, 85vw);
    box-shadow: 4px 0 12px rgb(0 0 0 / 0.15);
  }

  /* The Assistant is a drawer from the right, pinned or not. */
  :host assistant-panel {
    position: absolute;
    inset: 0 0 0 auto;
    width: min(var(--assistant-width, 22rem), 85vw);
    z-index: 10;
    box-shadow: -4px 0 12px rgb(0 0 0 / 0.15);
  }

  /* One pane has the whole height. */
  :host .panes.view-editor,
  :host .panes.view-preview {
    grid-template-rows: 1fr;
  }

  :host .view-editor .pane-preview,
  :host .view-preview .pane-editor {
    width: calc(100% - 2.75rem);
  }

  /* Stacked, there is nothing to pin or to drag. */
  :host .split-handle,
  :host .side-bar-handle,
  :host .preview-pin,
  :host .preview-window-open {
    display: none;
  }

  :host .pane-preview {
    border-left: none;
    border-top: 1px solid var(--boba-border);
  }
}

/* App-level notices (e.g. another tab blocking a database upgrade). Fixed,
   so showing one never changes the layout. */
:host .app-notice {
  position: fixed;
  top: 3.75rem; /* below the toolbar */
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  max-width: min(36rem, calc(100vw - 2rem));
  margin: 0;
  padding: 0.5rem 0.75rem;
  border: 1px solid #f59e0b;
  border-radius: 0.375rem;
  background: #fffbeb;
  color: #78350f;
  font-size: 0.875rem;
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.15);
}

:host .app-notice[hidden] {
  display: none;
}

/* A new release is ready (ADR 0021): a quiet bar, never a forced reload. */
:host .app-update {
  position: fixed;
  bottom: 2.25rem; /* above the editor's footer */
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0;
  padding: 0.5rem 0.5rem 0.5rem 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font-size: 0.875rem;
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.15);
}

:host .app-update[hidden] {
  display: none;
}

:host .app-update-button {
  font: inherit;
  font-weight: 600;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}
`;function C(e,t){e.addEventListener(`pointerdown`,n=>{n.preventDefault(),e.setPointerCapture(n.pointerId);let r=new AbortController,{signal:i}=r;e.addEventListener(`pointermove`,e=>t(e.clientX),{signal:i});for(let t of[`pointerup`,`pointercancel`])e.addEventListener(t,()=>r.abort(),{signal:i})})}var w=class extends e{static tagName=`app-shell`;constructor(){super(x,S)}init(){let e=this.querySelector(`document-explorer`),o=this.querySelector(`.explorer-toggle`),s=this.querySelector(`.panes`),c=({explorerOpen:t})=>{e.hidden=!t,o.setAttribute(`aria-expanded`,String(t))},l=this.querySelector(`assistant-panel`),u=({assistantOpen:e,assistantWidth:t})=>{l.hidden=!e,s.style.setProperty(`--assistant-width`,`${t}px`)},g=this.connectPanes(s),y=this.querySelector(`.app-notice`),x=({notice:e})=>{y.textContent=e,y.hidden=!e},S=this.querySelector(`.app-update`),C=({apply:e})=>{S.hidden=!e};this.querySelector(`.app-update-button`).addEventListener(`click`,()=>i.getState().apply?.()),C(i.getState()),i.addEventListener(`change`,(e=>C(e.detail))),c(d.getState()),u(d.getState()),g(),x(d.getState()),d.addEventListener(`change`,(e=>{c(e.detail),u(e.detail),g(),x(e.detail)}));let w=this.querySelector(`.track-changes`);w.addEventListener(`click`,()=>void f.setTracking(!f.store.getState().tracking)),f.store.addEventListener(`change`,(e=>w.setAttribute(`aria-pressed`,String(e.detail.tracking)))),o.addEventListener(`click`,()=>m.toggleExplorer()),this.querySelector(`.commands-open`).addEventListener(`click`,()=>h(`command-list`));let T=window.matchMedia(`(display-mode: standalone), (display-mode: minimal-ui)`),E=()=>this.querySelector(`.shell`).classList.toggle(`installed`,T.matches||a!==null);this.querySelector(`.shell`).classList.toggle(`hosted`,a!==null),E(),T.addEventListener(`change`,E),_(this),v(),a===null?p().then(()=>t()).then(()=>b()):r(()=>import(`./hosted-service-BifPffAn.js`).then(e=>e.startHosted()),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31]),import.meta.url),n()}connectPanes(e){let t=e=>this.querySelector(e),n=t(`.pane-editor`),r=t(`.pane-preview`),i=t(`.split-handle`),a=t(`document-explorer`),f=t(`.side-bar-handle`);f.setAttribute(`aria-valuemin`,`240`),f.setAttribute(`aria-valuemax`,`600`);let p=t(`.preview-toggle`),_=t(`.preview-only`),v=t(`.preview-pin`),b=null,x=()=>{let t=d.getState();b=s(t,window.innerWidth),e.style.gridTemplateColumns=b?.columns??``;for(let[t,n]of[[`--side-bar-width`,b?.sideBarWidth],[`--preview-width`,b?.previewWidth],[`--preview-right`,b?.previewRight],[`--assistant-right`,b?.assistantRight]])n===void 0?e.style.removeProperty(t):e.style.setProperty(t,`${n}px`);for(let t of[`explorer`,`assistant`,`preview`])e.classList.toggle(`${t}-floats`,!!b?.floating[t]);let n=t.previewOut?`editor`:t.view;for(let t of[`editor`,`preview`])e.classList.toggle(`view-${t}`,n===t);let r=t.view!==`editor`&&!t.previewOut;p.setAttribute(`aria-expanded`,String(r)),p.title=g(r?`Close the preview`:`Show the preview`,`toggle-preview`);let a=t.view===`preview`;_.setAttribute(`aria-pressed`,String(a)),_.title=a?`Show the editor too`:`Show only the page`,v.setAttribute(`aria-pressed`,String(t.previewPinned)),v.title=t.previewPinned?`Pinned: nothing covers it. Unpin to lay it over the editor.`:`Lying over the editor; it closes when you go back to the editor. Pin it to keep it beside the editor.`,i.setAttribute(`aria-valuenow`,String(Math.round(t.previewShare*100))),f.hidden=!t.explorerOpen,f.setAttribute(`aria-valuenow`,String(b?.sideBarWidth??t.sideBarWidth))};window.addEventListener(`resize`,x),p.addEventListener(`click`,()=>h(`toggle-preview`)),t(`.preview-window-open`).addEventListener(`click`,()=>h(`preview-window`)),_.addEventListener(`click`,()=>m.togglePageOnly()),v.addEventListener(`click`,()=>m.setPreviewPinned(!d.getState().previewPinned)),t(`.preview-close`).addEventListener(`click`,()=>{m.setPaneView(`editor`),p.focus()}),n.addEventListener(`focusin`,()=>{let e=d.getState();(b?b.floating.assistant:!e.assistantPinned)&&e.assistantOpen&&m.closeAssistant(),b?.floating.preview&&m.setPaneView(`editor`)}),n.addEventListener(`pointerdown`,()=>{b?.floating.explorer&&m.toggleExplorer()});for(let e of[`reveal`,`insert`,`focus`,`action`])y.addEventListener(e,()=>{d.getState().view===`preview`&&m.setPaneView(`both`)},{capture:!0});return C(i,e=>{let t=n.getBoundingClientRect().left,{right:i}=r.getBoundingClientRect();m.setPreviewShare(c((i-e)/(i-t)))}),C(f,e=>m.setSideBarWidth(l(e-a.getBoundingClientRect().left))),f.addEventListener(`keydown`,e=>{let t=o(e.key,b?.sideBarWidth??d.getState().sideBarWidth);t!==null&&(e.preventDefault(),m.setSideBarWidth(t))}),i.addEventListener(`keydown`,e=>{let t=u(e.key,d.getState().previewShare);t!==null&&(e.preventDefault(),m.setPreviewShare(t))}),x}};customElements.get(w.tagName)||customElements.define(w.tagName,w);export{w as AppShellComponent};