import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{n,r,t as i}from"./recall-service-B-SGHrLB.js";var a=`<details class="recall">
  <summary>Ask your papers</summary>
  <p class="recall-note">
    Finds passages in the papers of your library. Indexing reads their text from
    your Zotero (connect the Zotero plugin below), else their abstracts. The
    index stays on this computer. When the assistant searches it, or an agent
    you let read, the passages found go to that model.
  </p>
  <div class="recall-actions">
    <button type="button" class="recall-button recall-build">
      Index my papers
    </button>
    <button type="button" class="recall-button recall-stop" hidden>Stop</button>
  </div>
  <p class="recall-status" role="status"></p>
  <form class="recall-form" aria-label="Ask your papers">
    <input
      class="recall-query"
      type="text"
      aria-label="Question for your papers"
      placeholder="What did I read about…?"
      autocomplete="off"
      required
    />
    <button type="submit" class="recall-button primary">Ask</button>
  </form>
  <p class="recall-none" role="status"></p>
  <ol class="recall-hits" aria-label="Passages"></ol>
  <details class="recall-options">
    <summary>Find by meaning (optional)</summary>
    <form class="recall-server-form">
      <input
        class="recall-server"
        type="url"
        aria-label="Embedding server"
        placeholder="http://localhost:8081/v1"
        autocomplete="off"
        spellcheck="false"
      />
    </form>
    <p class="recall-note recall-server-note">
      With an embedding server on this computer (<code
        >llama-server --embedding --port 8081</code
      >), passages are also found by meaning, not only by their words. Index
      again after setting it.
    </p>
  </details>
  <template class="recall-hit-template">
    <li class="recall-hit">
      <span class="recall-source"></span>
      <blockquote class="recall-text"></blockquote>
      <code class="recall-cite"></code>
    </li>
  </template>
</details>
`,o=`/* Ask your papers, in References (ADR 0057). */
:host {
  display: block;
  padding: 0 0.75rem;
  font-size: 0.8rem;
}

:host .recall > summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-weight: 600;
  padding: 0.25rem 0;
}

:host .recall-note,
:host .recall-status,
:host .recall-none {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .recall-status,
:host .recall-none {
  color: var(--boba-text);
}

:host .recall-actions,
:host .recall-form {
  display: flex;
  gap: 0.375rem;
}

:host .recall-query,
:host .recall-server {
  box-sizing: border-box;
  flex: 1;
  width: 100%;
  min-width: 0;
  font: inherit;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .recall-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .recall-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .recall-button:disabled {
  opacity: 0.6;
  cursor: default;
}

:host .recall-button:focus-visible,
:host .recall-query:focus-visible,
:host .recall-server:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .recall-hits {
  list-style: none;
  margin: 0;
  padding: 0;
}

:host .recall-hit {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
  overflow-wrap: anywhere;
}

:host .recall-source {
  font-weight: 600;
  line-height: 1.35;
}

:host .recall-text {
  margin: 0.25rem 0;
  padding: 0;
  border: none;
  line-height: 1.4;
}

:host .recall-options summary {
  margin-top: 0.375rem;
  cursor: pointer;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .recall-status:empty,
:host .recall-none:empty,
:host .recall-button[hidden] {
  display: none;
}
`,s=e({PaperRecallComponent:()=>c}),c=class extends t{static tagName=`paper-recall`;constructor(){super(a,o)}init(){let e=this.querySelector(`.recall-build`),t=this.querySelector(`.recall-stop`);e.addEventListener(`click`,()=>void n.build()),t.addEventListener(`click`,()=>n.stop());let a=this.querySelector(`details`);a.addEventListener(`toggle`,()=>{a.open&&n.describe()});let o=this.querySelector(`.recall-query`),s=this.querySelector(`.recall-none`),c=0;this.querySelector(`.recall-form`).addEventListener(`submit`,e=>{e.preventDefault();let t=++c;n.recall(o.value).catch(()=>[]).then(e=>{t===c&&(s.textContent=e.length?``:`No passage found. Index your papers first, or try other words.`,this.querySelector(`.recall-hits`).replaceChildren(...e.map(e=>this.renderHit(e))))})});let l=this.querySelector(`.recall-server`);l.value=i(),this.querySelector(`.recall-server-form`).addEventListener(`submit`,e=>e.preventDefault()),l.addEventListener(`change`,()=>{let e=r(l.value);l.setCustomValidity(e?``:`Give an address on this computer: http://localhost:…`),e?l.value=i():l.reportValidity()});let u=({running:n,status:r})=>{e.disabled=n,t.hidden=!n,this.querySelector(`.recall-status`).textContent=r};u(n.store.getState()),n.store.addEventListener(`change`,(e=>u(e.detail)))}renderHit(e){let t=this.querySelector(`.recall-hit-template`).content.cloneNode(!0).firstElementChild,n=e.basis===`abstract`?`abstract`:e.page===null?``:`page ${e.page} of the file`;return t.querySelector(`.recall-source`).textContent=[`${e.authors} ${e.year}`.trim(),e.title,n].filter(Boolean).join(` · `),t.querySelector(`.recall-text`).textContent=e.text,t.querySelector(`.recall-cite`).textContent=`\\citep{${e.key}}`,t}};customElements.get(c.tagName)||customElements.define(c.tagName,c);export{s as t};