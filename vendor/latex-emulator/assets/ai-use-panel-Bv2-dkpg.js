import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{Ft as n,It as r,Lt as i,Mt as a,Nt as o,Pt as s,u as c}from"./workspace-service-DA4U0M3w.js";import{l,s as u}from"./editor-bridge-2sVXTSWz.js";import{t as d}from"./ui-store-qd6atJSf.js";import{t as f}from"./debounce-Cz3zduh_.js";var p=`<section class="ai-use" aria-label="AI use">
  <h2 class="ai-title">AI use</h2>
  <p class="ai-summary"></p>
  <details class="ai-blocks">
    <summary>What was recorded</summary>
    <p class="ai-since"></p>
    <ol class="ai-list"></ol>
  </details>
  <div class="ai-actions">
    <button
      type="button"
      class="ai-button ai-write"
      title="A statement for the journal or your university, from this record"
    >
      Disclosure statement
    </button>
    <button
      type="button"
      class="ai-button ai-report"
      title="Each block with its model and what is left of it, as a PDF"
    >
      Report (PDF)
    </button>
  </div>
  <div class="ai-statement" hidden>
    <label class="ai-label"
      >Disclosure statement
      <textarea class="ai-text" rows="12"></textarea>
    </label>
    <p class="ai-note">
      Check and edit it before you use it. It says that you reviewed the text,
      and it knows only about this app’s assistant.
    </p>
    <div class="ai-actions">
      <button type="button" class="ai-button ai-copy">Copy</button>
      <button
        type="button"
        class="ai-button ai-add"
        title="As a section before the references, replacing the one there"
      >
        Add to document
      </button>
    </div>
  </div>
  <p class="ai-status" role="status"></p>
  <template class="ai-block-template">
    <li>
      <button type="button" class="ai-block" title="Select it in the editor">
        <span class="ai-quote"></span>
        <span class="ai-meta"></span>
      </button>
    </li>
  </template>
</section>
`,m=`/* What the assistant wrote in this document (ADR 0040). */
:host {
  display: block;
  border-top: 1px solid var(--boba-border);
  padding: 0.5rem 0.75rem 0.75rem;
  font-size: 0.8rem;
  color: var(--boba-text);
}

:host .ai-title {
  margin: 0 0 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--boba-text-muted);
}

:host .ai-summary,
:host .ai-since,
:host .ai-note {
  margin: 0 0 0.5rem;
}

:host .ai-since,
:host .ai-note,
:host .ai-meta {
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .ai-blocks {
  margin-bottom: 0.5rem;
}

:host .ai-blocks summary {
  cursor: pointer;
}

:host .ai-since {
  margin-top: 0.25rem;
}

:host .ai-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 16rem;
  overflow-y: auto;
}

:host .ai-block {
  display: block;
  width: 100%;
  padding: 0.25rem 0.375rem;
  border: none;
  border-left: 3px solid rgb(124 58 237);
  margin-bottom: 0.375rem;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

:host .ai-block:disabled {
  border-left-color: var(--boba-border);
  cursor: default;
}

:host .ai-block:hover:enabled {
  background: var(--boba-border);
}

:host .ai-quote,
:host .ai-meta {
  display: block;
}

:host .ai-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

:host .ai-button {
  font: inherit;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .ai-button:hover:enabled {
  background: var(--boba-border);
}

:host .ai-button:disabled {
  opacity: 0.5;
  cursor: default;
}

:host .ai-statement {
  margin-top: 0.75rem;
}

:host .ai-statement[hidden] {
  display: none;
}

:host .ai-label {
  display: block;
  font-weight: 600;
}

:host .ai-text {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 0.25rem 0 0.375rem;
  padding: 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font: inherit;
  font-weight: 400;
  resize: vertical;
}

:host .ai-status {
  margin: 0.375rem 0 0;
}

:host .ai-status:empty {
  display: none;
}

:host .ai-button:focus-visible,
:host .ai-block:focus-visible,
:host .ai-text:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,h=e({AiUsePanelComponent:()=>_}),g=e=>{let t=e.replace(/\s+/g,` `).trim();return t.length>90?`${t.slice(0,89)}…`:t},_=class extends t{static tagName=`ai-use-panel`;constructor(){super(p,m)}init(){let e=e=>this.querySelector(e),t=e(`.ai-write`),n=e(`.ai-statement`),a=e(`.ai-text`),p=e(`.ai-status`),m=e(`.ai-block-template`),h=e=>p.textContent=e,g=null,_=()=>{let{documentId:a,source:o,since:s,blocks:c}=i.store.getState();a!==g&&(g=a,n.hidden=!0,h(``));let{explorerOpen:l,sideView:u}=d.getState();l&&u===`versions`&&(e(`.ai-summary`).textContent=r(o,c),e(`.ai-blocks`).hidden=!c.length,t.disabled=!c.length,e(`.ai-since`).textContent=`Recorded since ${new Date(s).toLocaleDateString(void 0,{dateStyle:`medium`})}, in this browser only.`,e(`.ai-list`).replaceChildren(...c.map(e=>{let t=m.content.firstElementChild.cloneNode(!0);return this.fill(t,e,o),t})))},v=f(_,300);_(),i.store.addEventListener(`change`,v),d.addEventListener(`change`,v),t.addEventListener(`click`,()=>{_();let{source:e,blocks:t}=i.store.getState();a.value=o(e,t),n.hidden=!1,h(``),a.focus()}),e(`.ai-copy`).addEventListener(`click`,()=>{navigator.clipboard.writeText(a.value).then(()=>h(`Copied.`),()=>h(`The browser didn’t allow copying: select the text instead.`))}),e(`.ai-add`).addEventListener(`click`,()=>{let e=s(i.store.getState().source,a.value);d.getState().readOnly||!u([e])?h(`The document can’t be edited now.`):(l({start:e.start,end:e.start+e.text.trimEnd().length}),h(`Added to the document. Undo (Ctrl/⌘+Z) takes it out.`))}),e(`.ai-report`).addEventListener(`click`,()=>void c.aiUseReport())}fill(e,t,r){e.querySelector(`.ai-quote`).textContent=g(t.text)||`Deleted “${g(t.replaced)}”`,e.querySelector(`.ai-meta`).textContent=`${n(t.by)}. ${a(t,r)}.`;let i=e.querySelector(`.ai-block`),[o]=t.spans;i.disabled=!o,o&&i.addEventListener(`click`,()=>l({start:o.start,end:t.spans.at(-1).end}))}};customElements.get(_.tagName)||customElements.define(_.tagName,_);export{h as t};