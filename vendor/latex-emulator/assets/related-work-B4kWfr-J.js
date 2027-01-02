import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{o as n,r,t as i}from"./literature-service-BLiV8cwD.js";import{o as a,t as o}from"./access-links-B5JcWiVK.js";import{i as s,o as c,s as l}from"./paper-B_Ed0esZ.js";import{n as u,t as d}from"./radar-service-B5YvtuP3.js";import{t as f}from"./bib-store-COZoIg74.js";import{c as p}from"./editor-bridge-ZDzlYIvc.js";var m=`<details class="radar">
  <summary>Related work</summary>
  <p class="radar-note">
    Finds published work close to this document, and people working on it. Only
    search words made from its title and abstract go to OpenAlex, Crossref and
    Semantic Scholar. The assistant’s model compares the papers with your title,
    abstract and claims, if you let it read this document.
  </p>
  <label class="radar-switch">
    <input type="checkbox" class="radar-on" />
    Keep looking as I write
  </label>
  <label class="radar-stance-label">
    This paper is
    <select class="radar-stance" aria-label="This paper is">
      <option value="new">new work</option>
      <option value="replication">a replication</option>
      <option value="extension">an extension of earlier work</option>
    </select>
  </label>
  <div class="radar-actions">
    <button type="button" class="radar-button primary radar-look">
      Look now
    </button>
    <button type="button" class="radar-button radar-stop" hidden>Stop</button>
  </div>
  <p class="radar-status" role="status"></p>
  <p class="radar-note radar-searched"></p>
  <section class="radar-original" aria-label="The original study" hidden>
    <h3 class="radar-heading">The original study</h3>
    <a
      class="radar-title radar-original-title"
      target="_blank"
      rel="noopener noreferrer"
    ></a>
    <p class="radar-note radar-materials-status"></p>
    <ul class="radar-materials" aria-label="Its data and code"></ul>
    <p class="radar-text">
      Replications are worth publishing. Many journals accept them as a
      <a
        href="https://www.cos.io/initiatives/registered-reports"
        target="_blank"
        rel="noopener noreferrer"
        >Registered Report</a
      >: the introduction, methods and analysis plan are reviewed before the data
      are collected, and publication doesn’t depend on the result. If you have
      no data yet, submit the plan first.
    </p>
    <div class="radar-actions radar-framings"></div>
  </section>
  <ol class="radar-found" aria-label="Related papers"></ol>
  <section class="radar-people" aria-label="People working on this" hidden>
    <h3 class="radar-heading">People working on this</h3>
    <p class="radar-note radar-groups"></p>
    <ul class="radar-people-list"></ul>
  </section>
  <template class="radar-item-template">
    <li class="radar-item">
      <span class="radar-badge"></span>
      <a class="radar-title" target="_blank" rel="noopener noreferrer"></a>
      <span class="radar-meta"></span>
      <p class="radar-why"></p>
      <blockquote class="radar-quote" hidden></blockquote>
      <div class="radar-actions">
        <button type="button" class="radar-button radar-add">Add</button>
        <button type="button" class="radar-button radar-replicate"></button>
        <span class="radar-have"></span>
      </div>
    </li>
  </template>
  <template class="radar-material-template">
    <li>
      <span class="radar-kind"></span>
      <a target="_blank" rel="noopener noreferrer"></a>
    </li>
  </template>
  <template class="radar-person-template">
    <li class="radar-person">
      <span class="radar-name"></span>
      <a class="radar-orcid" target="_blank" rel="noopener noreferrer">ORCID</a>
      <span class="radar-meta"></span>
    </li>
  </template>
</details>
`,h=`/* Related work, in References (ADR 0058). */
:host {
  display: block;
  padding: 0 0.75rem;
  font-size: 0.8rem;
}

:host .radar > summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-weight: 600;
  padding: 0.25rem 0;
}

:host .radar-note,
:host .radar-status {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .radar-status {
  color: var(--boba-text);
}

:host .radar-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
}

:host .radar-button {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .radar-button.primary {
  border-color: var(--boba-accent);
  background: var(--boba-accent);
  color: #fff;
}

:host .radar-button:disabled {
  opacity: 0.6;
  cursor: default;
}

:host .radar-button:focus-visible,
:host .radar-title:focus-visible,
:host .radar-stance:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .radar-switch,
:host .radar-stance-label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin-bottom: 0.375rem;
}

:host .radar-stance {
  min-width: 0;
  font: inherit;
  padding: 0.125rem 0.25rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .radar-heading {
  margin: 0.5rem 0 0.25rem;
  font-size: 0.8rem;
  font-weight: 600;
}

:host .radar-found,
:host .radar-materials,
:host .radar-people-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

:host .radar-item,
:host .radar-original,
:host .radar-people {
  padding: 0.5rem 0;
  border-top: 1px solid var(--boba-border);
  overflow-wrap: anywhere;
}

:host .radar-badge {
  padding: 0 0.375rem;
  border: 1px solid #b45309;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
}

:host .radar-title {
  display: block;
  font-weight: 600;
  line-height: 1.35;
  color: var(--boba-text);
}

:host .radar-meta,
:host .radar-have {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .radar-why,
:host .radar-text,
:host .radar-quote {
  margin: 0.25rem 0;
  line-height: 1.4;
}

:host .radar-quote {
  padding-left: 0.5rem;
  border-left: 2px solid var(--boba-border);
  font-style: italic;
}

:host .radar-person {
  padding: 0.125rem 0;
}

:host .radar-status:empty,
:host .radar-searched:empty,
:host .radar-badge:empty,
:host .radar-why:empty,
:host .radar-have:empty,
:host .radar-quote[hidden],
:host .radar-orcid[hidden],
:host .radar-original[hidden],
:host .radar-people[hidden],
:host .radar-button[hidden] {
  display: none;
}

:host .radar a[href] {
  text-decoration: underline;
  text-underline-offset: 2px;
}
`,g=e({RelatedWorkComponent:()=>v}),_={replication:[[`direct`,`Insert: direct replication`],[`conceptual`,`Insert: conceptual replication`]],extension:[[`extension`,`Insert: extension`]]},v=class extends t{static tagName=`related-work`;papers=new WeakMap;shown=null;constructor(){super(m,h)}init(){let e=this.querySelector(`.radar-on`);e.addEventListener(`change`,()=>d.setOn(e.checked));let t=this.querySelector(`.radar-stance`);t.addEventListener(`change`,()=>d.setStance(t.value)),this.querySelector(`.radar-look`).addEventListener(`click`,()=>void d.look()),this.querySelector(`.radar-stop`).addEventListener(`click`,()=>d.stop()),this.render(d.store.getState()),d.store.addEventListener(`change`,(e=>this.render(e.detail))),f.addEventListener(`change`,()=>this.showLibrary())}clone(e){return this.querySelector(e).content.cloneNode(!0).firstElementChild}render(e){let t=this.shown;this.shown=e,this.querySelector(`.radar-on`).checked=e.on,this.querySelector(`.radar-stance`).value=e.stance,this.querySelector(`.radar-look`).disabled=e.running,this.querySelector(`.radar-stop`).hidden=!e.running,this.querySelector(`.radar-status`).textContent=e.status,this.querySelector(`.radar-searched`).textContent=e.searched.length?`Searched for: ${e.searched.join(`; `)}.`:``,(t?.found!==e.found||t.stance!==e.stance)&&this.querySelector(`.radar-found`).replaceChildren(...e.found.map(t=>this.renderPaper(t,e.stance))),t?.people!==e.people&&this.renderPeople(e),(t?.original!==e.original||t.stance!==e.stance)&&this.renderOriginal(e),this.showLibrary()}renderPaper(e,t){let n=this.clone(`.radar-item-template`),{paper:r}=e;this.papers.set(n,r),n.append(o(a(r),l(r.openAccess))),n.querySelector(`.radar-badge`).textContent=e.relation===`same`?t===`new`?`Much the same has been said`:`Reports what you repeat`:``,this.link(n.querySelector(`.radar-title`),r),n.querySelector(`.radar-meta`).textContent=[c(r.authors),r.year,r.venue,r.kind].filter(Boolean).join(` · `),n.querySelector(`.radar-why`).textContent=e.why;let i=n.querySelector(`.radar-quote`);i.textContent=e.quote,i.hidden=!e.quote;let s=n.querySelector(`.radar-add`);s.addEventListener(`click`,()=>void this.add(r,s));let u=n.querySelector(`.radar-replicate`);return u.textContent=t===`extension`?`I’m extending this`:`I’m replicating this`,u.setAttribute(`aria-label`,`${u.textContent}: “${r.title}”`),u.addEventListener(`click`,()=>void d.replicate(r)),n}link(e,t){e.textContent=t.title;let n=s(t);n?e.href=n:e.removeAttribute(`href`)}async add(e,t){t.disabled=!0;try{let t=await i(e);t&&(this.querySelector(`.radar-status`).textContent=t)}finally{t.disabled=!1}return r(e)}renderOriginal({original:e,stance:t}){let n=this.querySelector(`.radar-original`);if(n.hidden=!e||t===`new`,!e||t===`new`)return;let{paper:i,materials:a,failed:o}=e;this.link(n.querySelector(`.radar-original-title`),i),n.querySelector(`.radar-materials-status`).textContent=a?[a.length?`Its data and code:`:`No data or code found for it. Ask its authors.`,o?`DataCite didn’t answer, so there may be more.`:``].filter(Boolean).join(` `):`Looking for its data and code…`,n.querySelector(`.radar-materials`).replaceChildren(...(a??[]).map(e=>this.renderMaterial(e))),n.querySelector(`.radar-framings`).replaceChildren(..._[t].map(([e,t])=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`radar-button`,n.textContent=t,n.title=u(e,`…`),n.addEventListener(`click`,async()=>{let t=r(i)||await this.add(i,n);t&&p(u(e,t),null)}),n}))}renderMaterial(e){let t=this.clone(`.radar-material-template`);t.querySelector(`.radar-kind`).textContent=`${e.kind}:`;let n=t.querySelector(`a`);return n.textContent=e.title,n.href=e.url,t}renderPeople({people:{people:e,groups:t}}){let n=this.querySelector(`.radar-people`);n.hidden=!e.length,n.querySelector(`.radar-groups`).textContent=`${t?`${t} group${t===1?``:`s`} published on this in the last two years.`:`They published on this in the last two years.`} From the papers’ public records.`,n.querySelector(`.radar-people-list`).replaceChildren(...e.map(e=>this.renderPerson(e)))}renderPerson(e){let t=this.clone(`.radar-person-template`);t.querySelector(`.radar-name`).textContent=e.name;let n=t.querySelector(`.radar-orcid`);n.hidden=!e.orcid,e.orcid&&(n.href=`https://orcid.org/${e.orcid}`,n.setAttribute(`aria-label`,`ORCID profile of ${e.name}`));let r=t.querySelector(`.radar-meta`);return r.textContent=[e.institution,`${e.papers.length} paper${e.papers.length===1?``:`s`} here`].filter(Boolean).join(` · `),r.title=e.papers.join(`
`),t}showLibrary(){let e=this.querySelectorAll(`.radar-item`);if(!e.length)return;let t=n();for(let n of e){let e=this.papers.get(n),i=r(e),a=n.querySelector(`.radar-add`);a.hidden=!!i,a.setAttribute(`aria-label`,`Add “${e.title}” to ${t}.bib`),n.querySelector(`.radar-have`).textContent=i?`In your library: \\citep{${i}}`:``}}};customElements.get(v.tagName)||customElements.define(v.tagName,v);export{g as t};