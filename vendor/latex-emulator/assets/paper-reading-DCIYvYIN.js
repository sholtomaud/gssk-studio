import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{t}from"./base-component-C_QmhJ9v.js";import{a as n,d as r,f as i,m as a,p as o,u as s}from"./quality-service-Cr7Pd5ji.js";import{t as c}from"./document-store-B1JuWNpv.js";import{l}from"./editor-bridge-rxzWaN8k.js";import{t as u}from"./debounce-Cz3zduh_.js";var d=`<section class="reading" aria-label="As the model reads it" hidden>
  <h3 class="reading-title">As the model reads it</h3>
  <details class="reading-part claims" hidden>
    <summary></summary>
    <label class="reading-filter">
      <input type="checkbox" class="unsupported-only" />
      Only claims with no support
    </label>
    <ol class="reading-list"></ol>
  </details>
  <details class="reading-part outline" hidden>
    <summary>Reverse outline</summary>
    <p class="reading-note">
      Each paragraph in one line, as the model understood it. A line that
      isn’t what you meant is a paragraph to look at again.
    </p>
    <div class="outline-parts"></div>
  </details>
  <details class="reading-part argument" hidden>
    <summary></summary>
    <p class="reading-note">
      What each section concludes, from what, and what it takes for granted.
    </p>
    <ol class="reading-list"></ol>
  </details>
  <template class="outline-template">
    <section>
      <h4 class="outline-title"></h4>
      <ol class="reading-list"></ol>
    </section>
  </template>
  <template class="item-template">
    <li class="reading-item">
      <button type="button" class="reading-reveal">
        <span class="reading-text"></span>
        <span class="reading-about"></span>
      </button>
    </li>
  </template>
</section>
`,f=`/* What the model checks read in the document (ADR 0063). */
:host {
  display: block;
}

:host .reading {
  margin-bottom: 0.75rem;
}

:host .reading[hidden],
:host .reading-part[hidden],
:host .reading-item[hidden] {
  display: none;
}

:host .reading-title {
  margin: 0 0 0.25rem;
  font-size: 0.8rem;
  font-weight: 600;
}

:host .reading-part {
  border-top: 1px solid var(--boba-border);
}

:host .reading-part summary {
  padding: 0.375rem 0;
  cursor: pointer;
}

:host .reading-note {
  margin: 0 0 0.375rem;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

:host .outline-title {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 600;
}

:host .reading-filter {
  display: block;
  margin: 0 0 0.25rem;
  font-size: 0.75rem;
}

:host .reading-list {
  margin: 0 0 0.375rem;
  padding: 0;
  list-style: none;
}

:host .reading-item {
  padding: 0.25rem 0 0.25rem 1rem;
}

:host .reading-reveal {
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  overflow-wrap: anywhere;
}

:host .reading-about:empty {
  display: none;
}

:host .reading-about {
  display: block;
  color: var(--boba-text-muted);
  font-size: 0.75rem;
  white-space: pre-line;
}

:host .unsupported .reading-about {
  color: var(--boba-text);
  font-weight: 600;
}

:host .reading-reveal:focus-visible,
:host summary:focus-visible {
  outline: 2px solid var(--boba-accent);
  outline-offset: 1px;
}
`,p=e({PaperReadingComponent:()=>m}),m=class extends t{static tagName=`paper-reading`;constructor(){super(d,f)}init(){let e=e=>this.querySelector(e),t=e(`.reading`),d=e(`.claims`),f=e(`.outline`),p=e(`.outline-template`),m=e(`.item-template`),h=e(`.unsupported-only`),g=(e,t,n)=>{let r=m.content.firstElementChild.cloneNode(!0);return r.querySelector(`.reading-text`).textContent=e.replace(/\s+/g,` `),r.querySelector(`.reading-about`).textContent=t,r.querySelector(`.reading-reveal`).addEventListener(`click`,()=>l(n)),r},_=()=>{let{readings:e}=n.store.getState(),t=a(c.getState().source,e),r=t.filter(e=>e.support===`none`);d.hidden=!t.length,d.querySelector(`summary`).textContent=`Claims: ${t.length}, ${r.length} with no support`,d.querySelector(`.reading-list`).replaceChildren(...(h.checked?r:t).map(e=>{let t=g(e.quote,`${i[e.kind]}, ${o[e.support]}`,{start:e.start,end:e.end});return t.classList.toggle(`unsupported`,e.support===`none`),t}))},v=()=>{let{readings:t}=n.store.getState(),i=r(c.getState().source,t);f.hidden=!i.length,e(`.outline-parts`).replaceChildren(...i.map(({title:e,lines:t})=>{let n=p.content.firstElementChild.cloneNode(!0);return n.querySelector(`.outline-title`).textContent=e,n.querySelector(`.reading-list`).replaceChildren(...t.map(e=>g(e.point,e.defines.length?`Defines ${e.defines.join(`, `)}`:``,{start:e.start,end:e.end}))),n}))},y=e(`.argument`),b=()=>{let{readings:e}=n.store.getState(),t=s(c.getState().source,e),r=t.filter(e=>e.circular).length;y.hidden=!t.length,y.querySelector(`summary`).textContent=`Argument: ${t.length} ${t.length===1?`conclusion`:`conclusions`}${r?`, ${r} circular`:``}`;let i=e=>e.map(e=>e.replace(/\s+/g,` `)).join(` · `);y.querySelector(`.reading-list`).replaceChildren(...t.map(e=>{let t=[e.circular&&`Circular: its reasons rest on itself.`,e.premises.length&&`Because: ${i(e.premises)}`,e.assumes.length&&`Takes for granted: ${i(e.assumes)}`],n=g(e.conclusion,t.filter(Boolean).join(`
`),e);return n.classList.toggle(`unsupported`,e.circular),n}))},x=()=>{_(),v(),b(),t.hidden=d.hidden&&f.hidden&&y.hidden};x(),h.addEventListener(`change`,x),n.store.addEventListener(`change`,x),c.addEventListener(`change`,u(x,300))}};customElements.get(m.tagName)||customElements.define(m.tagName,m);export{p as t};