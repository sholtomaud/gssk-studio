const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./accessible-service-ZkOmr7l-.js","./svg-to-png-CwQSIfI3.js","./mathml-BfSNsi_N.js","./names-CoosIzBO.js","./docx-service-BHIKyr3P.js","./render-document-BWXAP7TL.js","./main-BKoWjywJ.js","./main-ByMC8xmN.css","./typeset-text-BZbgWhzJ.js","./lst-languages-DdNdXWMs.js","./bib-store-COZoIg74.js","./document-store-B7Ain4wm.js","./ui-store-CE4NHXFG.js","./workspace-store-BL8TxUtF.js","./download-CxKOnGao.js","./semantics-S7rYURwU.js"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{l as n}from"./editor-bridge-ZDzlYIvc.js";import{c as r}from"./main-BKoWjywJ.js";var i=`<dialog class="access" aria-labelledby="access-title">
  <h2 class="access-title" id="access-title">Accessible web page</h2>
  <p class="access-summary" role="status"></p>
  <ul class="access-findings" aria-label="Findings"></ul>
  <p class="access-note">
    The web page has real headings, tables and equations a screen reader can
    explore, and fits any screen. A tagged PDF from Chrome or Edge can only
    describe each equation in words. This checks what software can; it doesn’t
    certify either file.
  </p>
  <div class="access-actions">
    <button type="button" class="access-close">Close</button>
    <button type="button" class="access-download">Download web page</button>
  </div>
  <template class="access-finding-template">
    <li class="access-finding">
      <span class="access-kind"></span>
      <span class="access-message"></span>
      <button type="button" class="access-show">Show</button>
    </li>
  </template>
</dialog>
`,a=`/* Accessibility: what to fix, and the accessible web page (ADR 0046). */
:host .access {
  width: min(38rem, calc(100vw - 2rem));
  max-height: calc(100vh - 4rem);
  margin: auto;
  padding: 1.25rem;
  overflow-y: auto;
  border: 1px solid var(--boba-border);
  border-radius: 0.5rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  font-size: 0.875rem;
}

:host .access::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .access-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .access-summary {
  margin: 0.25rem 0 1rem;
}

:host .access-findings {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .access-finding {
  display: grid;
  grid-template-columns: 3.5rem 1fr auto;
  gap: 0.75rem;
  align-items: start;
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .access-kind {
  font-weight: 600;
}

:host .access-finding[data-severity='info'] .access-kind {
  color: var(--boba-text-muted);
}

:host .access-message {
  overflow-wrap: anywhere;
}

:host .access-note {
  margin: 0.5rem 0 0;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .access-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}

:host .access button {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .access .access-show {
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
}

:host .access .access-download {
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .access button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}
`,o=e({AccessDialogComponent:()=>c}),s={warning:`Fix`,info:`Note`},c=class extends t{static tagName=`access-dialog`;dialog;save=null;constructor(){super(i,a)}init(){this.dialog=this.querySelector(`dialog`),this.querySelector(`.access-close`).addEventListener(`click`,()=>this.dialog.close()),this.querySelector(`.access-download`).addEventListener(`click`,()=>{this.save?.(),this.dialog.close()})}async open(){let{accessReport:e}=await r(async()=>{let{accessReport:e}=await import(`./accessible-service-ZkOmr7l-.js`);return{accessReport:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]),import.meta.url),{findings:t,download:n}=await e();this.dialog.open||(this.save=n,this.querySelector(`.access-summary`).textContent=t.length?`${t.length} ${t.length===1?`thing`:`things`} to fix first.`:`Nothing to fix was found.`,this.querySelector(`.access-findings`).replaceChildren(...t.map(e=>this.item(e))),this.dialog.showModal())}item(e){let t=this.querySelector(`.access-finding-template`).content.cloneNode(!0).firstElementChild;t.dataset.severity=e.severity,t.querySelector(`.access-kind`).textContent=s[e.severity],t.querySelector(`.access-message`).textContent=e.message;let r=t.querySelector(`.access-show`),{range:i}=e;return i?r.addEventListener(`click`,()=>{this.dialog.close(),n(i)}):r.remove(),t}};customElements.get(c.tagName)||customElements.define(c.tagName,c);export{o as t};