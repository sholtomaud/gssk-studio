import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{a as n,i as r,r as i,t as a}from"./access-links-C--lXmh5.js";import{a as o}from"./cite-index-C6eOBPvw.js";import{t as s}from"./bib-store-p5D0bmRn.js";var c=`<details class="full">
  <summary>Read the full text</summary>
  <p class="full-note">
    Opens the papers of your library through your university’s subscriptions, or
    finds a free copy.
  </p>
  <details class="full-settings">
    <summary>Your university library</summary>
    <form class="full-form" aria-label="Your university library">
      <label
        >Link resolver address
        <input
          name="resolver"
          type="text"
          inputmode="url"
          placeholder="https://…/openurl?institution=…"
          autocomplete="off"
          spellcheck="false"
      /></label>
      <label
        >EZproxy address
        <input
          name="proxy"
          type="text"
          inputmode="url"
          placeholder="https://login.ezproxy.…/login?url="
          autocomplete="off"
          spellcheck="false"
      /></label>
      <label
        >Email address, for Unpaywall
        <input
          name="email"
          type="text"
          inputmode="email"
          placeholder="Optional"
          autocomplete="email"
          spellcheck="false"
      /></label>
      <button type="submit" class="full-button">Save</button>
      <p class="full-status" role="status"></p>
    </form>
    <p class="full-note">
      Your library’s website lists the first two, or ask a librarian for its
      “OpenURL base URL”. They stay in this browser. Unpaywall asks who is using
      it: with your address, free copies are looked up there; without, at
      OpenAlex.
    </p>
    <p class="full-note">
      Google Scholar shows your library’s copies too, once you choose it under
      Settings → Library links there. To bring references from Scholar, export
      them as BibTeX and use Import .bib above.
    </p>
  </details>
  <input
    class="full-filter"
    type="text"
    aria-label="Filter your library"
    placeholder="Author, title, year or key…"
    autocomplete="off"
  />
  <ul class="full-works" aria-label="Works in your library"></ul>
  <p class="full-note full-rest"></p>
  <template class="full-item-template">
    <li class="full-item">
      <span class="full-title"></span>
      <span class="full-meta"></span>
    </li>
  </template>
</details>
`,l=`/* Read the full text, in References (ADR 0059). */
:host {
  display: block;
  padding: 0 0.75rem;
  font-size: 0.8rem;
}

:host .full > summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-weight: 600;
  padding: 0.25rem 0;
}

:host .full-settings > summary {
  cursor: pointer;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .full-note,
:host .full-status {
  margin: 0.375rem 0;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .full-form {
  display: grid;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

:host .full-form label {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .full input {
  box-sizing: border-box;
  width: 100%;
  font: inherit;
  font-size: 0.8rem;
  padding: 0.25rem 0.375rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
}

:host .full-filter {
  margin-top: 0.375rem;
}

:host .full-button {
  justify-self: start;
  font: inherit;
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--boba-border);
  border-radius: 0.25rem;
  background: var(--boba-bg);
  color: var(--boba-text);
  cursor: pointer;
}

:host .full input:focus-visible,
:host .full-button:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}

:host .full-works {
  list-style: none;
  margin: 0;
  padding: 0;
}

:host .full-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--boba-border);
  overflow-wrap: anywhere;
}

:host .full-title {
  display: block;
  font-weight: 600;
  line-height: 1.35;
}

:host .full-meta {
  color: var(--boba-text-muted);
  font-size: 0.75rem;
}

:host .full-status:empty,
:host .full-rest:empty {
  display: none;
}
`,u=e({FullTextComponent:()=>m}),d=20,f={resolver:`The link resolver needs a web address, starting with https://.`,proxy:`EZproxy needs a web address, starting with https://.`,email:`That is not an email address.`},p=e=>o(e).toLowerCase(),m=class extends t{static tagName=`full-text`;constructor(){super(c,l)}init(){let e=this.querySelector(`.full-form`),t=t=>e.querySelector(`[name=${t}]`),n=Object.keys(f),a=i.getState();for(let e of n)t(e).value=a[e];e.addEventListener(`submit`,e=>{e.preventDefault();let i=r({resolver:t(`resolver`).value,proxy:t(`proxy`).value,email:t(`email`).value});for(let e of n)t(e).setAttribute(`aria-invalid`,String(e===i));this.querySelector(`.full-status`).textContent=i?f[i]:`Saved in this browser.`,i&&t(i).focus()});let o=this.querySelector(`details`),c=()=>{o.open&&this.render()};o.addEventListener(`toggle`,c),this.querySelector(`.full-filter`).addEventListener(`input`,c),s.addEventListener(`change`,c)}render(){let e=p(this.querySelector(`.full-filter`).value).split(/\s+/).filter(Boolean),t=n(s.getState().sources).filter(t=>{let n=p(`${t.key} ${t.authors} ${t.year} ${t.title}`);return e.every(e=>n.includes(e))});this.querySelector(`.full-works`).replaceChildren(...t.slice(0,d).map(e=>this.renderWork(e)));let r=t.length-d;this.querySelector(`.full-rest`).textContent=t.length?r>0?`And ${r} more: filter to find them.`:``:`No works found.`}renderWork(e){let t=this.querySelector(`.full-item-template`).content.cloneNode(!0).firstElementChild;return t.querySelector(`.full-title`).textContent=e.title||e.key,t.querySelector(`.full-meta`).textContent=[e.authors,e.year,e.journal].filter(Boolean).join(` · `),t.append(a(e)),t}};customElements.get(m.tagName)||customElements.define(m.tagName,m);export{u as t};