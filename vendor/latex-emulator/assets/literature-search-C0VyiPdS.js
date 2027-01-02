import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n,r}from"./assistant-service-DBFV_rAO.js";import{n as i,r as a}from"./ask-model-BXfCeY69.js";import{a as o,i as s,o as c,r as l}from"./literature-service-BLiV8cwD.js";import{i as u,o as d,s as f}from"./paper-B_Ed0esZ.js";import{t as p}from"./bib-store-COZoIg74.js";import{s as m}from"./zotero-plugin-service-DHhMHKyR.js";import{a as h,o as g}from"./main-BKoWjywJ.js";import"./paper-recall-CGi7fmQN.js";import"./full-text-B3-7hCXu.js";import"./related-work-B4kWfr-J.js";import{o as _,t as v}from"./access-links-B5JcWiVK.js";var y=`<details class="lit">
  <summary>Find papers</summary>
  <form class="lit-form" aria-label="Find papers">
    <textarea
      class="lit-question"
      rows="2"
      aria-label="Research question"
      placeholder="Ask in your own words: do scaling laws still hold under sparse attention?"
      required
    ></textarea>
    <label class="lit-model">
      <input type="checkbox" class="lit-model-input" />
      <span class="lit-model-text"></span>
    </label>
    <label class="lit-model">
      <input type="checkbox" class="lit-zotero-input" />
      <span>Add papers to Zotero as well as the .bib library</span>
    </label>
    <div class="lit-actions">
      <button type="submit" class="lit-button primary lit-go">
        Find papers
      </button>
      <button type="button" class="lit-button lit-stop" hidden>Stop</button>
    </div>
  </form>
  <p class="lit-note">
    Your question’s words go to OpenAlex, Crossref and Semantic Scholar when you
    click. Your document is never sent.
  </p>
  <details class="lit-options">
    <summary>OpenAlex key (optional)</summary>
    <form class="lit-key-form">
      <input
        class="lit-key"
        type="password"
        aria-label="OpenAlex API key"
        placeholder="Kept for this session only"
        autocomplete="off"
      />
    </form>
    <p class="lit-note">
      OpenAlex answers a few searches a day without one. A free key from
      openalex.org/settings/api allows many more.
    </p>
  </details>
  <p class="lit-status" role="status"></p>
  <ol class="lit-results" aria-label="Papers found"></ol>
  <button type="button" class="lit-button lit-more" hidden></button>
  <template class="lit-item-template">
    <li class="lit-item">
      <a class="lit-title" target="_blank" rel="noopener noreferrer"></a>
      <span class="lit-meta"></span>
      <span class="lit-retracted" hidden>Retracted</span>
      <meter class="lit-relevance" min="0" max="100"></meter>
      <p class="lit-why"></p>
      <details class="lit-abstract">
        <summary>Abstract</summary>
        <p></p>
      </details>
      <div class="lit-actions">
        <button type="button" class="lit-button lit-add">Add</button>
        <span class="lit-have"></span>
        <button type="button" class="lit-button lit-add-zotero" hidden>
          Add to Zotero
        </button>
      </div>
    </li>
  </template>
</details>
<paper-recall></paper-recall>
<related-work></related-work>
<full-text></full-text>
`,b=`/* Find papers, in References (ADR 0057). */
:host {
  display: block;
}

:host .lit {
  padding: 0 0.75rem;
  font-size: 0.8rem;
}

:host .lit > summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-weight: 600;
  padding: 0.25rem 0;
}

:host .lit-form {
  display: grid;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host .lit-question,
:host .lit-key {
  box-sizing: border-box;
  width: 100%;
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  resize: vertical;
}

:host .lit-model {
  display: flex;
  gap: 0.375rem;
  align-items: flex-start;
  color: var(--boba-text-muted);
  line-height: 1.35;
}

:host .lit-actions {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

:host .lit-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .lit-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .lit-button:disabled {
  opacity: 0.6;
  cursor: default;
}

:host .lit-button:focus-visible,
:host .lit-title:focus-visible,
:host .lit-question:focus-visible,
:host .lit-key:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .lit-note,
:host .lit-status {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .lit-status {
  color: var(--boba-text);
}

:host .lit-options summary,
:host .lit-abstract summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .lit-results {
  list-style: none;
  margin: 0;
  padding: 0;
}

:host .lit-item {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
  overflow-wrap: anywhere;
}

:host .lit-title {
  display: block;
  font-weight: 600;
  line-height: 1.35;
  color: var(--boba-text);
}

:host .lit-title:not([href]) {
  text-decoration: none;
}

:host .lit-meta {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .lit-retracted {
  margin-left: 0.25rem;
  padding: 0 0.375rem;
  border-radius: 999px;
  background: #b91c1c;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 600;
}

:host .lit-relevance {
  display: block;
  width: 100%;
  height: 0.5rem;
  margin: 0.25rem 0;
}

:host .lit-why,
:host .lit-abstract p {
  margin: 0.25rem 0;
  line-height: 1.4;
}

:host .lit-have {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .lit-status:empty,
:host .lit-why:empty,
:host .lit-have:empty,
:host .lit-retracted[hidden],
:host .lit-abstract[hidden],
:host .lit-button[hidden] {
  display: none;
}
`,x=e({LiteratureSearchComponent:()=>w}),S=`literature-use-model`,C=`literature-to-zotero`,w=class extends t{static tagName=`literature-search`;all=!1;results=[];papers=new WeakMap;constructor(){super(y,b)}init(){let e=this.querySelector(`.lit-question`),t=this.querySelector(`.lit-model-input`),c=this.querySelector(`.lit-form`);c.addEventListener(`submit`,n=>{n.preventDefault(),this.all=!1,s.search(e.value,t.checked&&!t.disabled)}),e.addEventListener(`keydown`,e=>{e.key!==`Enter`||e.shiftKey||e.isComposing||(e.preventDefault(),c.requestSubmit())}),t.addEventListener(`change`,()=>g(S,String(t.checked)));let l=this.querySelector(`.lit-zotero-input`),u=()=>{let e=h(C);l.checked=e?e===`true`:m.getState().status.state===`connected`,this.showLibrary()};l.addEventListener(`change`,()=>{g(C,String(l.checked)),this.showLibrary()}),m.addEventListener(`change`,u),u(),this.querySelector(`.lit-stop`).addEventListener(`click`,()=>s.stop());let d=this.querySelector(`.lit-key`);this.querySelector(`.lit-key-form`).addEventListener(`submit`,e=>e.preventDefault()),d.addEventListener(`change`,()=>o(d.value)),this.querySelector(`.lit-more`).addEventListener(`click`,()=>{let{length:e}=this.results.filter(e=>e.short);this.all=!0,this.render(s.store.getState()),this.querySelectorAll(`.lit-title`)[e]?.focus()});let f=()=>{let e=a();t.disabled=!e,t.checked=e&&h(S)!==`false`,this.querySelector(`.lit-model-text`).textContent=e?`Let ${i()} word the search and screen the results. It gets your question and the papers’ abstracts.`:`To have the results screened by ${i()}, add its key in Assistant setup.`};f(),n.store.addEventListener(`change`,f),r.addEventListener(`change`,f);let _=()=>this.render(s.store.getState());_(),s.store.addEventListener(`change`,_),p.addEventListener(`change`,()=>this.showLibrary())}render({running:e,status:t,results:n,adding:r}){this.querySelector(`.lit-stop`).hidden=!e,this.querySelector(`.lit-status`).textContent=t;let i=n.filter(e=>e.short),a=this.all||!i.length?n:i,o=this.querySelector(`.lit-results`);(n!==this.results||o.childElementCount!==a.length)&&(this.results=n,o.replaceChildren(...a.map(e=>this.renderPaper(e))));for(let e of this.querySelectorAll(`.lit-add, .lit-add-zotero`))e.setAttribute(`aria-disabled`,String(!!r));let s=this.querySelector(`.lit-more`),c=n.length-a.length;s.hidden=!c,s.textContent=`Show ${c} more`,this.showLibrary()}renderPaper({paper:e,relevance:t,why:n}){let r=this.querySelector(`.lit-item-template`).content.cloneNode(!0).firstElementChild,i=r.querySelector(`.lit-title`);i.textContent=e.title;let a=u(e);a?i.href=a:i.tabIndex=-1,r.querySelector(`.lit-meta`).textContent=[d(e.authors),e.year,e.venue,e.kind,e.citations===null?``:`cited ${e.citations} time${e.citations===1?``:`s`}`].filter(Boolean).join(` · `),r.querySelector(`.lit-retracted`).hidden=!e.retracted;let o=r.querySelector(`.lit-relevance`);o.value=t,o.setAttribute(`aria-label`,`Relevance`),o.title=`Relevance ${t} of 100`,r.querySelector(`.lit-why`).textContent=n;let c=r.querySelector(`.lit-abstract`);return c.hidden=!e.abstract,c.querySelector(`p`).textContent=e.abstract,this.papers.set(r,e),r.append(v(_(e),f(e.openAccess))),r.querySelector(`.lit-add`).addEventListener(`click`,()=>void s.add(e,this.toZotero)),r.querySelector(`.lit-add-zotero`).addEventListener(`click`,()=>void s.addToZotero(e)),r}get toZotero(){return this.querySelector(`.lit-zotero-input`).checked}showLibrary(){if(!this.results.length)return;let e=c(),{inZotero:t}=s.store.getState();for(let n of this.querySelectorAll(`.lit-item`)){let r=this.papers.get(n),i=l(r),a=n.querySelector(`.lit-add`);a.hidden=!!i,a.setAttribute(`aria-label`,`Add “${r.title}” to ${e}.bib`),n.querySelector(`.lit-have`).textContent=i?`In your library: \\citep{${i}}`:``;let o=n.querySelector(`.lit-add-zotero`);o.hidden=!i||!this.toZotero||t.includes(r),o.setAttribute(`aria-label`,`Add “${r.title}” to Zotero`)}}};customElements.get(w.tagName)||customElements.define(w.tagName,w);export{x as t};