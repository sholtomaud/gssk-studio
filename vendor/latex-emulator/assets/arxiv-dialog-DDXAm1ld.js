import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{l as n}from"./editor-bridge-rxzWaN8k.js";import{c as r,o as i}from"./language-client-ChJHAJoK.js";import{t as a}from"./packs-CNd8ONn5.js";import{a as o,c as s,i as c,n as l,o as u,r as d,t as f}from"./submission-service-DrW2vCES.js";var p=`<dialog class="arxiv" aria-labelledby="arxiv-title">
  <div class="arxiv-heading">
    <h2 class="arxiv-title" id="arxiv-title">arXiv package</h2>
    <label class="arxiv-venue-label"
      >Submit to
      <select class="arxiv-venue">
        <option value="arxiv">arXiv</option>
      </select></label
    >
  </div>
  <p class="arxiv-summary" role="status"></p>
  <p class="arxiv-counts"></p>
  <p class="arxiv-upload"></p>
  <ul class="arxiv-findings" aria-label="Findings"></ul>
  <h3 class="arxiv-subtitle" id="arxiv-files-title">In the package</h3>
  <ul class="arxiv-files" aria-labelledby="arxiv-files-title"></ul>
  <p class="arxiv-unused"></p>
  <p class="arxiv-note arxiv-note-arxiv">
    Checked against arXiv’s published rules, not by arXiv itself. Look through
    the PDF it makes before you submit.
  </p>
  <p class="arxiv-note arxiv-note-venue" hidden>
    Checked against <a target="_blank" rel="noopener">the venue’s own page</a>,
    read in <span class="arxiv-read"></span>. Rules change: look there before
    you submit.
  </p>
  <div class="arxiv-actions">
    <button type="button" class="arxiv-anonymous" hidden>
      Make an anonymous copy
    </button>
    <button type="button" class="arxiv-letter" hidden>
      Draft a cover letter
    </button>
    <button type="button" class="arxiv-close">Close</button>
    <button type="button" class="arxiv-download"></button>
  </div>
  <template class="arxiv-finding-template">
    <li class="arxiv-finding">
      <span class="arxiv-kind"></span>
      <span class="arxiv-message"></span>
      <span class="arxiv-finding-actions">
        <button type="button" class="arxiv-fix"></button>
        <button type="button" class="arxiv-show">Show</button>
      </span>
    </li>
  </template>
</dialog>
`,m=`/* The pre-flight report for arXiv or another venue (ADR 0037, ADR 0047). */
:host .arxiv {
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

:host .arxiv::backdrop {
  background: rgb(0 0 0 / 0.4);
}

:host .arxiv-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

:host .arxiv-heading {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
  justify-content: space-between;
}

:host .arxiv-venue-label {
  color: var(--boba-text-muted);
}

:host .arxiv-venue {
  margin-left: 0.25rem;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
}

:host .arxiv[aria-busy='true'] .arxiv-findings {
  opacity: 0.5;
}

:host .arxiv-upload {
  margin: 0 0 1rem;
}

:host .arxiv-finding-actions {
  display: flex;
  gap: 0.375rem;
}

:host .arxiv-note a {
  color: inherit;
  text-decoration: underline;
}

:host .arxiv-letter,
:host .arxiv-anonymous {
  margin-right: auto;
}

:host .arxiv-summary {
  margin: 0.25rem 0 0;
  font-weight: 600;
}

:host .arxiv-counts {
  margin: 0 0 1rem;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .arxiv-subtitle {
  margin: 1rem 0 0.25rem;
  font-size: 0.875rem;
  font-weight: 600;
}

:host .arxiv-findings,
:host .arxiv-files {
  margin: 0;
  padding: 0;
  list-style: none;
}

:host .arxiv-finding {
  display: grid;
  grid-template-columns: 3.5rem 1fr auto;
  gap: 0.75rem;
  align-items: start;
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
}

:host .arxiv-kind {
  font-weight: 600;
}

:host .arxiv-finding[data-severity='info'] .arxiv-kind {
  color: var(--boba-text-muted);
}

:host .arxiv-message {
  overflow-wrap: anywhere;
}

:host .arxiv-files {
  color: var(--boba-text-muted);
  overflow-wrap: anywhere;
}

:host .arxiv-unused,
:host .arxiv-note {
  margin: 0.5rem 0 0;
  font-size: 0.75rem;
  color: var(--boba-text-muted);
}

:host .arxiv-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}

:host .arxiv button {
  padding: 0.375rem 0.875rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.375rem;
  background: var(--boba-surface);
  color: var(--boba-text);
  font: inherit;
  cursor: pointer;
}

:host .arxiv .arxiv-fix,
:host .arxiv .arxiv-show {
  white-space: nowrap;
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
}

:host .arxiv .arxiv-download {
  border-color: var(--boba-primary);
  background: var(--boba-primary);
  color: var(--boba-bg);
  font-weight: 600;
}

:host .arxiv :is(button, select, a):focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 2px;
}
`,h=e({ArxivDialogComponent:()=>_}),g={error:`Fix`,warning:`Check`,info:`Note`},_=class extends t{static tagName=`arxiv-dialog`;dialog;venue;report=null;asked=0;constructor(){super(p,m)}init(){this.dialog=this.querySelector(`dialog`),this.venue=this.querySelector(`.arxiv-venue`),this.venue.addEventListener(`change`,()=>{l(this.venue.value),this.check()}),this.querySelector(`.arxiv-close`).addEventListener(`click`,()=>this.dialog.close()),this.querySelector(`.arxiv-download`).addEventListener(`click`,()=>{this.report&&c(this.report.package),this.dialog.close()}),this.querySelector(`.arxiv-letter`).addEventListener(`click`,()=>{let e=this.report?.pack;this.dialog.close(),e&&o(e)}),this.querySelector(`.arxiv-anonymous`).addEventListener(`click`,()=>{this.dialog.close(),u()})}groups(){let e=new Map;for(let t of a()){let n=e.get(t.group);n||(n=document.createElement(`optgroup`),n.label=t.group,e.set(t.group,n));let r=document.createElement(`option`);r.value=t.id,r.textContent=t.name,n.append(r)}return[...e.values()]}async open(){this.venue.querySelectorAll(`optgroup`).forEach(e=>e.remove()),this.venue.append(...this.groups()),this.venue.value=d(),await this.check()&&!this.dialog.open&&this.dialog.showModal()}async check(){let e=++this.asked;this.dialog.setAttribute(`aria-busy`,`true`);let t=performance.now(),n=await s(this.venue.value),r=((performance.now()-t)/1e3).toFixed(1);return e===this.asked&&(this.dialog.removeAttribute(`aria-busy`),this.report=n,n&&(this.show(n),this.querySelector(`.arxiv-counts`).textContent=`${i(n.findings)}. Checked in ${r} s.`),!!n)}show({findings:e,package:t,pack:n}){this.querySelector(`.arxiv-title`).textContent=`${n?.name??`arXiv`} package`,this.querySelector(`.arxiv-summary`).textContent=r(e,n?.name);let i=this.querySelector(`.arxiv-upload`);i.hidden=!n,i.textContent=n?.upload??``,this.querySelector(`.arxiv-findings`).replaceChildren(...e.map(e=>this.item(e))),this.querySelector(`.arxiv-files`).replaceChildren(...t.files.map(({path:e})=>{let t=document.createElement(`li`);return t.textContent=e,t}));let a=this.querySelector(`.arxiv-unused`);a.hidden=t.unusedImages.length===0,a.textContent=`Left out, because the document doesn’t use them: ${t.unusedImages.join(`, `)}.`,this.querySelector(`.arxiv-note-arxiv`).hidden=!!n;let o=this.querySelector(`.arxiv-note-venue`);o.hidden=!n?.url,n?.url&&(o.querySelector(`a`).href=n.url,o.querySelector(`.arxiv-read`).textContent=n.read??``),this.querySelector(`.arxiv-letter`).hidden=!n?.coverLetter,this.querySelector(`.arxiv-anonymous`).hidden=!e.some(e=>/^anonymous\/(authors|ack)/.test(e.code)),this.querySelector(`.arxiv-download`).textContent=e.some(e=>e.severity===`error`)?`Download anyway`:`Download package`}item(e){let t=this.querySelector(`.arxiv-finding-template`).content.cloneNode(!0).firstElementChild;t.dataset.severity=e.severity,t.querySelector(`.arxiv-kind`).textContent=g[e.severity],t.querySelector(`.arxiv-message`).textContent=e.message;let r=t.querySelector(`.arxiv-show`),{range:i,fix:a}=e;i?r.addEventListener(`click`,()=>{this.dialog.close(),n(i)}):r.remove();let o=t.querySelector(`.arxiv-fix`);return a?(o.textContent=a.title,o.addEventListener(`click`,()=>{f(a)&&this.check(),this.venue.focus()})):o.remove(),t}};customElements.get(_.tagName)||customElements.define(_.tagName,_);export{h as t};