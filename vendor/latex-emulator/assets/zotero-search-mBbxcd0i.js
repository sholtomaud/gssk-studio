import{t as e}from"./base-component-C_QmhJ9v.js";import{i as t,r as n,t as r}from"./palette-service-Dsz7kVdE.js";import{i}from"./zotero-plugin-service-C4m-W3aH.js";import{t as a}from"./menu-keys-CCoQnhWr.js";import{a as o,u as s}from"./workspace-service-DA4U0M3w.js";import{t as c}from"./command-list-D_mE_-1s.js";var l=`<dialog class="commands" aria-label="Search Zotero">
  <input
    class="commands-query"
    type="text"
    role="combobox"
    aria-label="Search Zotero"
    aria-autocomplete="list"
    aria-expanded="false"
    aria-controls="zotero-found"
    placeholder="Search Zotero: author, title, year…"
    autocomplete="off"
    spellcheck="false"
  />
  <ul
    class="commands-list"
    id="zotero-found"
    role="listbox"
    aria-label="Zotero results"
  ></ul>
  <div class="found-actions" hidden>
    <button type="button" class="found-add">
      <span class="found-add-text"></span> <kbd class="command-keys">Enter</kbd>
    </button>
    <a class="found-open"
      >Open in Zotero <kbd class="command-keys found-open-keys"></kbd
    ></a>
  </div>
  <p class="commands-none" role="status"></p>
</dialog>
<template class="found-template">
  <li class="command" role="option" aria-selected="false">
    <span class="command-title">
      <span class="found-title"></span>
      <span class="found-by"></span>
    </span>
    <span class="command-group"></span>
  </li>
</template>
`,u=`/* What the Zotero search adds to the command list's look (#229). */
:host .found-title,
:host .found-by {
  display: block;
}

:host .found-by {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .found-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.5rem;
  border-top: 1px solid var(--boba-border);
}

:host .found-actions[hidden],
:host .found-open[hidden] {
  display: none;
}

:host .found-add,
:host .found-open {
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: inherit;
  font: inherit;
  font-size: 0.8125rem;
  text-decoration: none;
  cursor: pointer;
}

:host .found-add:hover,
:host .found-open:hover {
  background: var(--boba-border);
}

:host .found-actions .command-keys {
  margin-left: 0.25rem;
}
`,d=`Press Enter to search.`,f=class extends e{static tagName=`zotero-search`;hits=[];chosen=0;search=0;constructor(){super(l,c+u)}init(){let e=this.querySelector(`dialog`),i=this.querySelector(`.commands-query`),o=this.querySelector(`.commands-list`),s=this.querySelector(`.found-open`);this.querySelector(`.found-open-keys`).textContent=n([`Mod+Enter`]),t.addEventListener(`change`,()=>{let{zotero:n}=t.getState();n&&!e.open?(i.value=``,this.show([],d),e.showModal(),i.focus()):!n&&e.open&&e.close()}),e.addEventListener(`close`,()=>{this.search++,t.setState({zotero:!1})}),e.addEventListener(`pointerdown`,t=>{t.target===e&&e.close()});let c=()=>{let t=this.hits[this.chosen];e.close(),r(t)};i.addEventListener(`input`,()=>this.show([],d)),i.addEventListener(`keydown`,e=>{e.key===`Enter`&&!e.isComposing?(e.preventDefault(),this.hits.length?!e.ctrlKey&&!e.metaKey?c():s.hidden||s.click():this.find(i.value)):(e.key===`ArrowDown`||e.key===`ArrowUp`)&&(e.preventDefault(),this.hits.length&&this.choose(a(this.chosen,this.hits.length,e.key)))}),o.addEventListener(`pointerdown`,e=>e.preventDefault()),o.addEventListener(`click`,e=>{let t=e.target.closest(`.command`);t&&this.choose([...o.children].indexOf(t))}),this.querySelector(`.found-add`).addEventListener(`click`,c)}async find(e){this.show([],`Searching Zotero…`);let t=this.search,n=await s.findInZotero(e);t===this.search&&(n.ok?this.show(n.hits,o(n.hits.length)):this.show([],n.message))}show(e,t){this.search++,this.hits=e;let n=this.querySelector(`.found-template`);this.querySelector(`.commands-list`).replaceChildren(...e.map((e,t)=>{let r=n.content.firstElementChild.cloneNode(!0);r.id=`zotero-found-${t}`,r.querySelector(`.found-title`).textContent=e.title,r.querySelector(`.found-by`).textContent=[e.creators,e.year].filter(Boolean).join(`, `);let i=s.entryFor(e);return r.querySelector(`.command-group`).textContent=i?`In ${i.file}.bib`:``,r})),this.querySelector(`.commands-none`).textContent=t,this.querySelector(`.found-actions`).hidden=!e.length,this.querySelector(`.found-add-text`).textContent=`Add to ${s.citedFile()}.bib`,this.choose(0)}choose(e){this.chosen=e;let t=[...this.querySelectorAll(`.command`)];for(let[n,r]of t.entries())r.setAttribute(`aria-selected`,String(n===e));let n=this.querySelector(`.commands-query`);n.setAttribute(`aria-expanded`,String(t.length>0)),t[e]?(n.setAttribute(`aria-activedescendant`,t[e].id),t[e].scrollIntoView({block:`nearest`})):n.removeAttribute(`aria-activedescendant`);let r=this.hits[e]?.key,a=this.querySelector(`.found-open`);a.hidden=!r,r?a.href=i(r):a.removeAttribute(`href`)}};customElements.get(f.tagName)||customElements.define(f.tagName,f);export{f as ZoteroSearchComponent};